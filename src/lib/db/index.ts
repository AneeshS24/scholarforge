import Database from 'better-sqlite3'
import path from 'path'
import crypto from 'crypto'

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined
}

export const db: Database.Database =
  globalThis.__db ?? new Database(path.join(process.cwd(), 'scholarforge.db'))
if (process.env.NODE_ENV !== 'production') globalThis.__db = db

db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    study_streak INTEGER DEFAULT 0,
    last_active TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS subjects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#6366f1',
    exam_date TEXT,
    progress INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    subject_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    storage_path TEXT,
    raw_text TEXT,
    page_count INTEGER,
    size_bytes INTEGER,
    processed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS document_chunks (
    id TEXT PRIMARY KEY,
    document_id TEXT NOT NULL,
    subject_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    content TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    embedding TEXT,
    metadata TEXT DEFAULT '{}',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS study_plans (
    id TEXT PRIMARY KEY,
    subject_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    plan_type TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS generated_content (
    id TEXT PRIMARY KEY,
    subject_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    content_type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    subject_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    sources TEXT DEFAULT '[]',
    created_at TEXT DEFAULT (datetime('now'))
  );
`)

export const LOCAL_USER = {
  id: 'local-user',
  email: 'local@scholarforge.dev',
  full_name: 'Local User',
  avatar_url: null as string | null,
  study_streak: 0,
  last_active: null as string | null,
  created_at: new Date().toISOString(),
}

db.prepare(
  `INSERT OR IGNORE INTO profiles (id, email, full_name) VALUES (?, ?, ?)`
).run(LOCAL_USER.id, LOCAL_USER.email, LOCAL_USER.full_name)

export function newId(): string {
  return crypto.randomUUID()
}
