import bcrypt from 'bcryptjs'
import { db, nowIso, uid } from './db.js'

const TOKEN_DAYS = 30

function publicTeacher(row) {
  return { id: row.id, email: row.email, name: row.name }
}

export function createToken(teacherId) {
  const token = uid('tok_')
  const expires = new Date(Date.now() + TOKEN_DAYS * 24 * 60 * 60 * 1000).toISOString()
  db.prepare('INSERT INTO auth_tokens (token, teacher_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    teacherId,
    expires
  )
  return token
}

export function teacherFromToken(token) {
  if (!token) return null
  const row = db
    .prepare(
      `SELECT t.* FROM auth_tokens a
       JOIN teachers t ON t.id = a.teacher_id
       WHERE a.token = ? AND a.expires_at > ?`
    )
    .get(token, nowIso())
  return row ? publicTeacher(row) : null
}

export function registerTeacher({ email, password, name }) {
  const cleanEmail = String(email || '')
    .trim()
    .toLowerCase()
  const cleanName = String(name || '').trim()
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Enter a valid email address.')
  if (!password || String(password).length < 6) throw new Error('Password must be at least 6 characters.')
  if (!cleanName) throw new Error('Enter your name.')

  const studentTaken = db.prepare('SELECT id FROM students WHERE email = ?').get(cleanEmail)
  if (studentTaken) throw new Error('That email belongs to a student account.')

  const existing = db.prepare('SELECT id FROM teachers WHERE email = ?').get(cleanEmail)
  if (existing) throw new Error('That email is already registered.')

  const id = uid('tch_')
  db.prepare(
    `INSERT INTO teachers (id, email, password_hash, name, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, cleanEmail, bcrypt.hashSync(String(password), 10), cleanName, nowIso())

  return { teacher: { id, email: cleanEmail, name: cleanName }, token: createToken(id) }
}

export function loginTeacher({ email, password }) {
  const cleanEmail = String(email || '')
    .trim()
    .toLowerCase()
  const row = db.prepare('SELECT * FROM teachers WHERE email = ?').get(cleanEmail)
  if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
    throw new Error('Email or password is incorrect.')
  }
  return { teacher: publicTeacher(row), token: createToken(row.id) }
}

export function logoutTeacher(token) {
  if (token) db.prepare('DELETE FROM auth_tokens WHERE token = ?').run(token)
}

export function readToken(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7)
  return req.headers['x-auth-token'] || null
}

export function requireTeacher(req, res, next) {
  const teacher = teacherFromToken(readToken(req))
  if (!teacher) {
    res.status(401).json({ error: 'Please log in as a teacher.' })
    return
  }
  req.teacher = teacher
  req.token = readToken(req)
  next()
}
