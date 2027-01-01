import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import { QUESTION_BANK } from '../src/data/questions.js'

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

  CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS student_tokens (
    token TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bank_questions (
    id TEXT PRIMARY KEY,
    created_by TEXT REFERENCES teachers(id) ON DELETE SET NULL,
    prompt TEXT NOT NULL,
    choices TEXT NOT NULL,
    answer INTEGER NOT NULL,
    fact TEXT NOT NULL DEFAULT '',
    topic TEXT NOT NULL DEFAULT '',
    grade_level TEXT NOT NULL,
    subject TEXT NOT NULL,
    quarter TEXT NOT NULL,
    image_data TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`)

const playerColumns = db.prepare('PRAGMA table_info(players)').all().map((column) => column.name)
if (!playerColumns.includes('student_id')) {
  db.exec('ALTER TABLE players ADD COLUMN student_id TEXT REFERENCES students(id)')
}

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

const demoStudent = db.prepare('SELECT id FROM students WHERE email = ?').get('student@quizrush.ph')
if (!demoStudent) {
  db.prepare(
    `INSERT INTO students (id, email, password_hash, name, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    'student-demo',
    'student@quizrush.ph',
    bcrypt.hashSync('password123', 10),
    'Demo Student',
    new Date().toISOString()
  )
}

const BANK_SEED_META = {
  tiyanak: { gradeLevel: 'Grade 3', subject: 'Filipino', quarter: 'Quarter 1' },
  'white-lady': { gradeLevel: 'Grade 4', subject: 'Filipino', quarter: 'Quarter 2' },
  tikbalang: { gradeLevel: 'Grade 5', subject: 'Araling Panlipunan', quarter: 'Quarter 1' },
  manananggal: { gradeLevel: 'Grade 4', subject: 'MAPEH', quarter: 'Quarter 3' },
  kapre: { gradeLevel: 'Grade 3', subject: 'Science', quarter: 'Quarter 4' },
  aswang: { gradeLevel: 'Grade 5', subject: 'Filipino', quarter: 'Quarter 2' },
}

const EXTRA_BANK_QUESTIONS = [
  {
    id: 'bank_math-1',
    gradeLevel: 'Grade 2',
    subject: 'Mathematics',
    quarter: 'Quarter 1',
    topic: 'Addition',
    prompt: 'What is 8 + 5?',
    choices: ['11', '12', '13', '14'],
    answer: 2,
    fact: 'Adding means putting groups together to find the total.',
  },
  {
    id: 'bank_math-2',
    gradeLevel: 'Grade 3',
    subject: 'Mathematics',
    quarter: 'Quarter 2',
    topic: 'Multiplication',
    prompt: 'What is 6 × 4?',
    choices: ['10', '16', '24', '28'],
    answer: 2,
    fact: '6 × 4 means 6 groups of 4, which is 24.',
  },
  {
    id: 'bank_eng-1',
    gradeLevel: 'Grade 2',
    subject: 'English',
    quarter: 'Quarter 1',
    topic: 'Vocabulary',
    prompt: 'Which word is the opposite of "hot"?',
    choices: ['Warm', 'Cold', 'Spicy', 'Sunny'],
    answer: 1,
    fact: 'Opposite words are called antonyms.',
  },
  {
    id: 'bank_eng-2',
    gradeLevel: 'Grade 4',
    subject: 'English',
    quarter: 'Quarter 3',
    topic: 'Grammar',
    prompt: 'Which sentence is in the past tense?',
    choices: ['I walk to school.', 'I am walking to school.', 'I walked to school.', 'I will walk to school.'],
    answer: 2,
    fact: 'Past tense verbs often end in -ed, like walked.',
  },
  {
    id: 'bank_esp-1',
    gradeLevel: 'Grade 1',
    subject: 'ESP',
    quarter: 'Quarter 1',
    topic: 'Good manners',
    prompt: 'What should you say after someone helps you?',
    choices: ['Go away', 'Thank you', 'Hurry up', 'Never mind'],
    answer: 1,
    fact: 'Saying thank you shows gratitude and respect.',
  },
]

function seedBankQuestion(question) {
  const existing = db.prepare('SELECT id FROM bank_questions WHERE id = ?').get(question.id)
  if (existing) return
  const stamp = new Date().toISOString()
  db.prepare(
    `INSERT INTO bank_questions
     (id, created_by, prompt, choices, answer, fact, topic, grade_level, subject, quarter, image_data, created_at, updated_at)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
  ).run(
    question.id,
    question.prompt,
    JSON.stringify(question.choices),
    question.answer,
    question.fact || '',
    question.topic || question.subject,
    question.gradeLevel,
    question.subject,
    question.quarter,
    stamp,
    stamp
  )
}

Object.entries(QUESTION_BANK).forEach(([creatureId, questions]) => {
  const meta = BANK_SEED_META[creatureId] || {
    gradeLevel: 'Grade 4',
    subject: 'General Knowledge',
    quarter: 'Quarter 1',
  }
  questions.forEach((question) => {
    seedBankQuestion({
      id: `bank_${question.id}`,
      ...meta,
      topic: question.topic,
      prompt: question.prompt,
      choices: question.choices,
      answer: question.answer,
      fact: question.fact,
    })
  })
})

EXTRA_BANK_QUESTIONS.forEach(seedBankQuestion)

export function nowIso() {
  return new Date().toISOString()
}

export function uid(prefix = '') {
  return `${prefix}${crypto.randomUUID()}`
}
