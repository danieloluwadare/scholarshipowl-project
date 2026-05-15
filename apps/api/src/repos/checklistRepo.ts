import { getDb } from '../db/index.js';
import { newId } from '../util/id.js';
import type { ChecklistStatus } from '@app/shared';

export interface ChecklistRow {
  id: string;
  profile_id: string;
  program_id: string;
  requirement_id: string;
  status: ChecklistStatus;
  notes: string | null;
}

export const checklistRepo = {
  listFor(profileId: string, programId: string): ChecklistRow[] {
    const db = getDb();
    return db
      .prepare(
        `SELECT id, profile_id, program_id, requirement_id, status, notes
         FROM checklist_item
         WHERE profile_id = ? AND program_id = ?`,
      )
      .all(profileId, programId) as ChecklistRow[];
  },

  exists(profileId: string, programId: string): boolean {
    const db = getDb();
    const row = db
      .prepare(
        `SELECT 1 AS x FROM checklist_item
         WHERE profile_id = ? AND program_id = ? LIMIT 1`,
      )
      .get(profileId, programId);
    return Boolean(row);
  },

  /**
   * Create a checklist item for every requirement on a program.
   * Caller is responsible for ensuring it doesn't already exist
   * (or for accepting idempotent behavior). We use INSERT OR IGNORE
   * so re-invocation is safe.
   */
  createForProgram(profileId: string, programId: string): void {
    const db = getDb();
    const reqs = db
      .prepare('SELECT id FROM requirement WHERE program_id = ?')
      .all(programId) as Array<{ id: string }>;

    const insert = db.prepare(
      `INSERT OR IGNORE INTO checklist_item
        (id, profile_id, program_id, requirement_id, status, notes)
       VALUES (?, ?, ?, ?, 'PENDING', NULL)`,
    );

    const tx = db.transaction(() => {
      for (const r of reqs) {
        insert.run(newId('ci'), profileId, programId, r.id);
      }
    });
    tx();
  },

  /**
   * Update an existing checklist item by (profileId, requirementId).
   * Returns the updated row or null if not found.
   */
  update(
    profileId: string,
    requirementId: string,
    patch: { status?: ChecklistStatus; notes?: string | null },
  ): ChecklistRow | null {
    const db = getDb();
    const existing = db
      .prepare(
        `SELECT id, profile_id, program_id, requirement_id, status, notes
         FROM checklist_item
         WHERE profile_id = ? AND requirement_id = ?`,
      )
      .get(profileId, requirementId) as ChecklistRow | undefined;

    if (!existing) return null;

    const fields: string[] = [];
    const params: Record<string, unknown> = { id: existing.id };
    if (patch.status !== undefined) {
      fields.push('status = @status');
      params.status = patch.status;
    }
    if (patch.notes !== undefined) {
      fields.push('notes = @notes');
      params.notes = patch.notes;
    }
    fields.push("updated_at = datetime('now')");

    db.prepare(`UPDATE checklist_item SET ${fields.join(', ')} WHERE id = @id`).run(params);

    return db
      .prepare(
        `SELECT id, profile_id, program_id, requirement_id, status, notes
         FROM checklist_item WHERE id = ?`,
      )
      .get(existing.id) as ChecklistRow;
  },
};
