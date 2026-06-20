import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.join(__dirname, '..', 'interviews.db');

let _SQL = null;

export async function getSql() {
  if (!_SQL) _SQL = await initSqlJs();
  return _SQL;
}

export async function getDb() {
  const SQL = await getSql();
  if (existsSync(DB_PATH)) {
    const filebuffer = readFileSync(DB_PATH);
    return new SQL.Database(filebuffer);
  }
  const db = new SQL.Database();
  initSchema(db);
  saveDb(db);
  return db;
}

export function saveDb(db) {
  const data = db.export();
  writeFileSync(DB_PATH, Buffer.from(data));
}

function initSchema(db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      level TEXT NOT NULL,
      focus TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      ended_at INTEGER,
      total_questions INTEGER DEFAULT 0,
      overall_score REAL
    );
    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      question_number INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      answer_text TEXT,
      score INTEGER,
      feedback TEXT,
      asked_at INTEGER NOT NULL,
      answered_at INTEGER
    );
  `);
}

export async function initDb() {
  const db = await getDb();
  initSchema(db);
  saveDb(db);
  db.close();
  console.log('DB ready at', DB_PATH);
}
