import { getDb } from './index.js';

/**
 * Deterministic seed data. Uses fixed string IDs so tests and demos
 * can rely on them. Only runs if the `program` table is empty.
 */

interface ProgramSeed {
  id: string;
  name: string;
  degreeType: 'BACHELORS' | 'MASTERS' | 'PHD';
  applicationDeadline: string;
  requirements: RequirementSeed[];
}

interface RequirementSeed {
  id: string;
  type:
    | 'TRANSCRIPT'
    | 'ESSAY'
    | 'TEST_SCORE'
    | 'RECOMMENDATION'
    | 'APPLICATION_FORM'
    | 'PORTFOLIO';
  title: string;
  description: string;
  dueOffsetDays: number;
  required: boolean;
  evidenceType: 'FILE' | 'TEXT' | 'LINK';
}

const PROGRAMS: ProgramSeed[] = [
  {
    id: 'prog_cs_bs',
    name: 'BSc Computer Science',
    degreeType: 'BACHELORS',
    applicationDeadline: '2027-01-15',
    requirements: [
      { id: 'req_cs_bs_app', type: 'APPLICATION_FORM', title: 'Complete the online application', description: 'Submit the Common App or institution-specific form.', dueOffsetDays: 60, required: true, evidenceType: 'LINK' },
      { id: 'req_cs_bs_tr',  type: 'TRANSCRIPT',       title: 'Official high school transcript', description: 'Sent directly from your school registrar.', dueOffsetDays: 45, required: true, evidenceType: 'FILE' },
      { id: 'req_cs_bs_sat', type: 'TEST_SCORE',       title: 'SAT or ACT scores', description: 'Test-optional, but encouraged for merit aid.', dueOffsetDays: 30, required: false, evidenceType: 'LINK' },
      { id: 'req_cs_bs_es',  type: 'ESSAY',            title: 'Personal statement (650 words)', description: 'Why computer science, what excites you.', dueOffsetDays: 20, required: true, evidenceType: 'TEXT' },
      { id: 'req_cs_bs_rec', type: 'RECOMMENDATION',   title: 'Two letters of recommendation', description: 'One academic, one personal/professional.', dueOffsetDays: 15, required: true, evidenceType: 'LINK' },
    ],
  },
  {
    id: 'prog_ds_ms',
    name: 'MSc Data Science',
    degreeType: 'MASTERS',
    applicationDeadline: '2027-02-01',
    requirements: [
      { id: 'req_ds_ms_app', type: 'APPLICATION_FORM', title: 'Graduate application form',     description: 'Includes resume upload.',                        dueOffsetDays: 60, required: true,  evidenceType: 'LINK' },
      { id: 'req_ds_ms_tr',  type: 'TRANSCRIPT',       title: 'Undergraduate transcript',      description: 'Official, sent from registrar.',                 dueOffsetDays: 45, required: true,  evidenceType: 'FILE' },
      { id: 'req_ds_ms_gre', type: 'TEST_SCORE',       title: 'GRE general test',              description: 'Quantitative section weighed most heavily.',     dueOffsetDays: 30, required: false, evidenceType: 'LINK' },
      { id: 'req_ds_ms_sop', type: 'ESSAY',            title: 'Statement of purpose',          description: '~1000 words on research interests and goals.',   dueOffsetDays: 20, required: true,  evidenceType: 'TEXT' },
      { id: 'req_ds_ms_rec', type: 'RECOMMENDATION',   title: 'Three letters of recommendation', description: 'Preferably academic.',                          dueOffsetDays: 15, required: true,  evidenceType: 'LINK' },
    ],
  },
  {
    id: 'prog_mba',
    name: 'MBA, Full-Time',
    degreeType: 'MASTERS',
    applicationDeadline: '2027-03-01',
    requirements: [
      { id: 'req_mba_app',  type: 'APPLICATION_FORM', title: 'Online application',          description: 'Includes work history.',                          dueOffsetDays: 75, required: true,  evidenceType: 'LINK' },
      { id: 'req_mba_tr',   type: 'TRANSCRIPT',       title: 'Undergraduate transcript',    description: 'All institutions attended.',                      dueOffsetDays: 60, required: true,  evidenceType: 'FILE' },
      { id: 'req_mba_gmat', type: 'TEST_SCORE',       title: 'GMAT or GRE',                 description: 'Either accepted; waivers possible.',              dueOffsetDays: 45, required: true,  evidenceType: 'LINK' },
      { id: 'req_mba_es',   type: 'ESSAY',            title: 'Two essays',                  description: 'Career goals + leadership story.',                dueOffsetDays: 30, required: true,  evidenceType: 'TEXT' },
      { id: 'req_mba_rec',  type: 'RECOMMENDATION',   title: 'Two professional recommendations', description: 'Current or recent supervisor preferred.',     dueOffsetDays: 20, required: true,  evidenceType: 'LINK' },
    ],
  },
  {
    id: 'prog_eng_phd',
    name: 'PhD Mechanical Engineering',
    degreeType: 'PHD',
    applicationDeadline: '2026-12-15',
    requirements: [
      { id: 'req_eng_phd_app',  type: 'APPLICATION_FORM', title: 'Graduate application form',       description: 'Specify intended research area.',                 dueOffsetDays: 75, required: true,  evidenceType: 'LINK' },
      { id: 'req_eng_phd_tr',   type: 'TRANSCRIPT',       title: 'All post-secondary transcripts',  description: 'Official copies.',                                dueOffsetDays: 60, required: true,  evidenceType: 'FILE' },
      { id: 'req_eng_phd_gre',  type: 'TEST_SCORE',       title: 'GRE general test',                description: 'Subject test optional.',                          dueOffsetDays: 45, required: true,  evidenceType: 'LINK' },
      { id: 'req_eng_phd_sop',  type: 'ESSAY',            title: 'Research statement',              description: '~1500 words on prior research and proposed work.', dueOffsetDays: 30, required: true,  evidenceType: 'TEXT' },
      { id: 'req_eng_phd_rec',  type: 'RECOMMENDATION',   title: 'Three letters of recommendation', description: 'From research mentors.',                          dueOffsetDays: 20, required: true,  evidenceType: 'LINK' },
      { id: 'req_eng_phd_port', type: 'PORTFOLIO',        title: 'Sample publications or projects', description: 'Up to three representative works.',               dueOffsetDays: 25, required: false, evidenceType: 'LINK' },
    ],
  },
  {
    id: 'prog_nursing_bs',
    name: 'BSN Nursing',
    degreeType: 'BACHELORS',
    applicationDeadline: '2027-02-15',
    requirements: [
      { id: 'req_nursing_app', type: 'APPLICATION_FORM', title: 'Online application',          description: 'Pre-nursing track form.',                dueOffsetDays: 60, required: true,  evidenceType: 'LINK' },
      { id: 'req_nursing_tr',  type: 'TRANSCRIPT',       title: 'High school transcript',      description: 'Official.',                              dueOffsetDays: 45, required: true,  evidenceType: 'FILE' },
      { id: 'req_nursing_teas',type: 'TEST_SCORE',       title: 'TEAS exam',                   description: 'Minimum composite 65.',                  dueOffsetDays: 30, required: true,  evidenceType: 'LINK' },
      { id: 'req_nursing_es',  type: 'ESSAY',            title: 'Why nursing essay (500 words)', description: 'Motivation and clinical experience.',  dueOffsetDays: 20, required: true,  evidenceType: 'TEXT' },
      { id: 'req_nursing_rec', type: 'RECOMMENDATION',   title: 'Two letters of recommendation', description: 'One science teacher preferred.',       dueOffsetDays: 15, required: true,  evidenceType: 'LINK' },
    ],
  },
  {
    id: 'prog_design_ma',
    name: 'MA Interaction Design',
    degreeType: 'MASTERS',
    applicationDeadline: '2027-01-30',
    requirements: [
      { id: 'req_design_app',  type: 'APPLICATION_FORM', title: 'Graduate application form',  description: 'Standard form.',                                 dueOffsetDays: 60, required: true,  evidenceType: 'LINK' },
      { id: 'req_design_tr',   type: 'TRANSCRIPT',       title: 'Undergraduate transcript',   description: 'Official.',                                      dueOffsetDays: 45, required: true,  evidenceType: 'FILE' },
      { id: 'req_design_port', type: 'PORTFOLIO',        title: 'Design portfolio',           description: '10\u201315 pieces, link to a hosted portfolio.', dueOffsetDays: 30, required: true,  evidenceType: 'LINK' },
      { id: 'req_design_es',   type: 'ESSAY',            title: 'Statement of intent',        description: '~750 words.',                                    dueOffsetDays: 20, required: true,  evidenceType: 'TEXT' },
      { id: 'req_design_rec',  type: 'RECOMMENDATION',   title: 'Two letters of recommendation', description: 'Academic or professional.',                    dueOffsetDays: 15, required: false, evidenceType: 'LINK' },
    ],
  },
];

export function seedIfEmpty(): void {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS c FROM program').get() as { c: number };
  if (row.c > 0) return;
  runSeed();
}

export function runSeed(): void {
  const db = getDb();
  const insertProgram = db.prepare(
    'INSERT INTO program (id, name, degree_type, application_deadline) VALUES (?, ?, ?, ?)',
  );
  const insertRequirement = db.prepare(
    `INSERT INTO requirement (id, program_id, type, title, description, due_offset_days, required, evidence_type)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const tx = db.transaction(() => {
    for (const p of PROGRAMS) {
      insertProgram.run(p.id, p.name, p.degreeType, p.applicationDeadline);
      for (const r of p.requirements) {
        insertRequirement.run(
          r.id,
          p.id,
          r.type,
          r.title,
          r.description,
          r.dueOffsetDays,
          r.required ? 1 : 0,
          r.evidenceType,
        );
      }
    }
  });

  tx();
}
