import { getDb } from '../db/index.js';
import type {
  Program,
  ProgramSummary,
  Requirement,
  DegreeType,
} from '@app/shared';

interface ProgramRow {
  id: string;
  name: string;
  degree_type: string;
  application_deadline: string;
}

interface RequirementRow {
  id: string;
  program_id: string;
  type: string;
  title: string;
  description: string | null;
  due_offset_days: number;
  required: number;
  evidence_type: string;
}

function mapRequirement(r: RequirementRow): Requirement {
  return {
    id: r.id,
    programId: r.program_id,
    type: r.type as Requirement['type'],
    title: r.title,
    description: r.description,
    dueOffsetDays: r.due_offset_days,
    required: r.required === 1,
    evidenceType: r.evidence_type as Requirement['evidenceType'],
  };
}

function mapProgram(p: ProgramRow, reqs: Requirement[]): Program {
  return {
    id: p.id,
    name: p.name,
    degreeType: p.degree_type as DegreeType,
    applicationDeadline: p.application_deadline,
    requirements: reqs,
  };
}

export const programRepo = {
  list(filters: { degreeType?: string; q?: string; page: number; pageSize: number }) {
    const db = getDb();
    const where: string[] = [];
    const params: Record<string, unknown> = {};

    if (filters.degreeType) {
      where.push('degree_type = @degreeType');
      params.degreeType = filters.degreeType;
    }
    if (filters.q) {
      where.push('LOWER(name) LIKE @q');
      params.q = `%${filters.q.toLowerCase()}%`;
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const total = (
      db
        .prepare(`SELECT COUNT(*) AS c FROM program ${whereSql}`)
        .get(params) as { c: number }
    ).c;

    const offset = (filters.page - 1) * filters.pageSize;
    const rows = db
      .prepare(
        `SELECT p.id, p.name, p.degree_type, p.application_deadline,
                (SELECT COUNT(*) FROM requirement r WHERE r.program_id = p.id) AS requirement_count
         FROM program p
         ${whereSql}
         ORDER BY p.application_deadline ASC
         LIMIT @limit OFFSET @offset`,
      )
      .all({ ...params, limit: filters.pageSize, offset }) as Array<
        ProgramRow & { requirement_count: number }
      >;

    const items: ProgramSummary[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      degreeType: r.degree_type as DegreeType,
      applicationDeadline: r.application_deadline,
      requirementCount: r.requirement_count,
    }));

    return {
      items,
      page: filters.page,
      pageSize: filters.pageSize,
      total,
    };
  },

  getById(id: string): Program | null {
    const db = getDb();
    const p = db
      .prepare('SELECT id, name, degree_type, application_deadline FROM program WHERE id = ?')
      .get(id) as ProgramRow | undefined;
    if (!p) return null;
    const reqs = db
      .prepare(
        `SELECT id, program_id, type, title, description, due_offset_days, required, evidence_type
         FROM requirement WHERE program_id = ?
         ORDER BY due_offset_days DESC`,
      )
      .all(id) as RequirementRow[];
    return mapProgram(p, reqs.map(mapRequirement));
  },

  exists(id: string): boolean {
    const db = getDb();
    const row = db.prepare('SELECT 1 AS x FROM program WHERE id = ?').get(id);
    return Boolean(row);
  },
};
