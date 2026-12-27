import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const DB_PATH = path.join(DATA_DIR, 'quizrush.db')

fs.mkdirSync(DATA_DIR, { recursive: true })

export const db = new Database(DB_PATH)
// DELETE is more reliable than WAL when the project lives on a Windows mount.
db.pragma('journal_mode = DELETE')
db.pragma('foreign_keys = ON')
db.pragma('busy_timeout = 5000')

db.exec(`
  CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS auth_tokens (
    token TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS quizzes (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS quiz_encounters (
    id TEXT PRIMARY KEY,
    quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    creature_id TEXT NOT NULL,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    encounter_id TEXT NOT NULL REFERENCES quiz_encounters(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    choices TEXT NOT NULL,
    answer INTEGER NOT NULL,
    fact TEXT NOT NULL DEFAULT '',
    topic TEXT NOT NULL DEFAULT '',
    image_data TEXT,
    sort_order INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS game_sessions (
    id TEXT PRIMARY KEY,
    quiz_id TEXT NOT NULL,
    teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'lobby',
    quiz_snapshot TEXT NOT NULL,
    created_at TEXT NOT NULL,
    started_at TEXT,
    finished_at TEXT
  );

  CREATE TABLE IF NOT EXISTS players (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    character TEXT NOT NULL,
    reconnect_token TEXT NOT NULL UNIQUE,
    connected INTEGER NOT NULL DEFAULT 1,
    joined_at TEXT NOT NULL,
    game_state TEXT,
    score INTEGER NOT NULL DEFAULT 0,
    correct_count INTEGER NOT NULL DEFAULT 0,
    wrong_count INTEGER NOT NULL DEFAULT 0,
    finished_at TEXT,
    completion_ms INTEGER
  );

  CREATE TABLE IF NOT EXISTS answers (
    id TEXT PRIMARY KEY,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    choice INTEGER,
    correct INTEGER NOT NULL,
    seconds_left REAL,
    answered_at TEXT NOT NULL
  );
`)

const demo = db.prepare('SELECT id FROM teachers WHERE email = ?').get('teacher@quizrush.ph')
if (!demo) {
  db.prepare(
    `INSERT INTO teachers (id, email, password_hash, name, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    'teacher-demo',
    'teacher@quizrush.ph',
    bcrypt.hashSync('password123', 10),
    'Demo Teacher',
    new Date().toISOString()
  )
}

export function nowIso() {
  return new Date().toISOString()
}

export function uid(prefix = '') {
  return `${prefix}${crypto.randomUUID()}`
}
