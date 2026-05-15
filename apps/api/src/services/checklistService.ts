import { checklistRepo } from '../repos/checklistRepo.js';
import { programRepo } from '../repos/programRepo.js';
import { profileRepo } from '../repos/profileRepo.js';
import { NotFoundError } from '../errors.js';
import { subtractDays } from '../util/date.js';
import type {
  ChecklistItem,
  ChecklistStatus,
  Requirement,
} from '@app/shared';

function toChecklistItem(
  row: { id: string; profileId: string; programId: string; requirementId: string; status: ChecklistStatus; notes: string | null },
  requirement: Requirement,
  applicationDeadline: string,
): ChecklistItem {
  return {
    id: row.id,
    profileId: row.profileId,
    programId: row.programId,
    requirementId: row.requirementId,
    status: row.status,
    notes: row.notes,
    dueDate: subtractDays(applicationDeadline, requirement.dueOffsetDays),
    requirement,
  };
}

export const checklistService = {
  /**
   * Get or create the checklist for a (profile, program) pair.
   * Idempotent: returns the existing checklist if one exists.
   */
  getOrCreate(profileId: string, programId: string): ChecklistItem[] {
    if (!profileRepo.getById(profileId)) {
      throw new NotFoundError('Profile not found');
    }
    const program = programRepo.getById(programId);
    if (!program) throw new NotFoundError('Program not found');

    if (!checklistRepo.exists(profileId, programId)) {
      checklistRepo.createForProgram(profileId, programId);
    }

    return this.list(profileId, programId);
  },

  list(profileId: string, programId: string): ChecklistItem[] {
    const program = programRepo.getById(programId);
    if (!program) throw new NotFoundError('Program not found');

    const reqsById = new Map<string, Requirement>(
      program.requirements.map((r) => [r.id, r]),
    );

    const rows = checklistRepo.listFor(profileId, programId);
    return rows
      .map((r) => {
        const req = reqsById.get(r.requirement_id);
        if (!req) return null;
        return toChecklistItem(
          {
            id: r.id,
            profileId: r.profile_id,
            programId: r.program_id,
            requirementId: r.requirement_id,
            status: r.status,
            notes: r.notes,
          },
          req,
          program.applicationDeadline,
        );
      })
      .filter((x): x is ChecklistItem => x !== null)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  },

  updateItem(
    profileId: string,
    requirementId: string,
    patch: { status?: ChecklistStatus; notes?: string | null },
  ): ChecklistItem {
    const updated = checklistRepo.update(profileId, requirementId, patch);
    if (!updated) throw new NotFoundError('Checklist item not found');

    const program = programRepo.getById(updated.program_id);
    if (!program) throw new NotFoundError('Program not found');
    const requirement = program.requirements.find((r) => r.id === updated.requirement_id);
    if (!requirement) throw new NotFoundError('Requirement not found');

    return toChecklistItem(
      {
        id: updated.id,
        profileId: updated.profile_id,
        programId: updated.program_id,
        requirementId: updated.requirement_id,
        status: updated.status,
        notes: updated.notes,
      },
      requirement,
      program.applicationDeadline,
    );
  },
};
