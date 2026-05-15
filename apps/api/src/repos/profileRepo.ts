import { getDb } from '../db/index.js';
import { newId } from '../util/id.js';
import { ConflictError } from '../errors.js';
import type { StudentProfile, EducationLevel, TargetTerm } from '@app/shared';
import type { ProfileCreateInput, ProfileUpdateInput } from '../validation/schemas.js';

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  education_level: string;
  gpa: number | null;
  test_scores: string | null;
  target_term: string;
}

function mapProfile(r: ProfileRow): StudentProfile {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    educationLevel: r.education_level as EducationLevel,
    gpa: r.gpa,
    testScores: r.test_scores ? JSON.parse(r.test_scores) : null,
    targetTerm: r.target_term as TargetTerm,
  };
}

export const profileRepo = {
  create(input: ProfileCreateInput): StudentProfile {
    const db = getDb();
    const id = newId('prof');
    try {
      db
        .prepare(
          `INSERT INTO student_profile (id, name, email, education_level, gpa, test_scores, target_term)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          id,
          input.name,
          input.email,
          input.educationLevel,
          input.gpa ?? null,
          input.testScores ? JSON.stringify(input.testScores) : null,
          input.targetTerm,
        );
    } catch (err: unknown) {
      if (err instanceof Error && err.message.includes('UNIQUE constraint failed')) {
        throw new ConflictError('A profile with that email already exists');
      }
      throw err;
    }
    return this.getById(id)!;
  },

  update(id: string, input: ProfileUpdateInput): StudentProfile | null {
    const db = getDb();
    const existing = this.getById(id);
    if (!existing) return null;

    const fields: string[] = [];
    const params: Record<string, unknown> = { id };
    if (input.name !== undefined) { fields.push('name = @name'); params.name = input.name; }
    if (input.email !== undefined) { fields.push('email = @email'); params.email = input.email; }
    if (input.educationLevel !== undefined) { fields.push('education_level = @educationLevel'); params.educationLevel = input.educationLevel; }
    if (input.gpa !== undefined) { fields.push('gpa = @gpa'); params.gpa = input.gpa; }
    if (input.testScores !== undefined) {
      fields.push('test_scores = @testScores');
      params.testScores = input.testScores ? JSON.stringify(input.testScores) : null;
    }
    if (input.targetTerm !== undefined) { fields.push('target_term = @targetTerm'); params.targetTerm = input.targetTerm; }

    if (fields.length === 0) return existing;

    db.prepare(`UPDATE student_profile SET ${fields.join(', ')} WHERE id = @id`).run(params);
    return this.getById(id);
  },

  getById(id: string): StudentProfile | null {
    const db = getDb();
    const row = db
      .prepare(
        `SELECT id, name, email, education_level, gpa, test_scores, target_term
         FROM student_profile WHERE id = ?`,
      )
      .get(id) as ProfileRow | undefined;
    return row ? mapProfile(row) : null;
  },
};
