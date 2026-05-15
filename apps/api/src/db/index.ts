import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Path to the SQLite file. Overridable via DB_PATH env so tests
 * (and CI) can use a throwaway database.
 */
function resolveDbPath(): string {
  if (process.env.DB_PATH) return process.env.DB_PATH;
  const dataDir = path.resolve(__dirname, '../../data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  return path.join(dataDir, 'app.db');
}

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  _db = new Database(resolveDbPath());
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  return _db;
}

export function initDb(): void {
  const db = getDb();
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const ddl = fs.readFileSync(schemaPath, 'utf8');
  db.exec(ddl);
}

/** Test helper: drop everything and re-create. */
export function resetDb(): void {
  const db = getDb();
  db.exec(`
    DROP TABLE IF EXISTS checklist_item;
    DROP TABLE IF EXISTS requirement;
    DROP TABLE IF EXISTS student_profile;
    DROP TABLE IF EXISTS program;
  `);
  initDb();
}

export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}
