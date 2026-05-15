PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS program (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  degree_type TEXT NOT NULL,
  application_deadline TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS requirement (
  id TEXT PRIMARY KEY,
  program_id TEXT NOT NULL REFERENCES program(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_offset_days INTEGER NOT NULL,
  required INTEGER NOT NULL,
  evidence_type TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_requirement_program ON requirement(program_id);

CREATE TABLE IF NOT EXISTS student_profile (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  education_level TEXT NOT NULL,
  gpa REAL,
  test_scores TEXT,
  target_term TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS checklist_item (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES student_profile(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL REFERENCES program(id) ON DELETE CASCADE,
  requirement_id TEXT NOT NULL REFERENCES requirement(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(profile_id, program_id, requirement_id)
);

CREATE INDEX IF NOT EXISTS idx_checklist_profile_program
  ON checklist_item(profile_id, program_id);
