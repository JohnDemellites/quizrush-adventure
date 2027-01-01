import bcrypt from 'bcryptjs'
import { db, nowIso, uid } from './db.js'

const TOKEN_DAYS = 30

function publicStudent(row) {
  return { id: row.id, email: row.email, name: row.name, role: 'student' }
}

export function createStudentToken(studentId) {
  const token = uid('stok_')
  const expires = new Date(Date.now() + TOKEN_DAYS * 24 * 60 * 60 * 1000).toISOString()
  db.prepare('INSERT INTO student_tokens (token, student_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    studentId,
    expires
  )
  return token
}

export function studentFromToken(token) {
  if (!token) return null
  const row = db
    .prepare(
      `SELECT s.* FROM student_tokens a
       JOIN students s ON s.id = a.student_id
       WHERE a.token = ? AND a.expires_at > ?`
    )
    .get(token, nowIso())
  return row ? publicStudent(row) : null
}

export function registerStudent({ email, password, name }) {
  const cleanEmail = String(email || '')
    .trim()
    .toLowerCase()
  const cleanName = String(name || '').trim()
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Enter a valid email address.')
  if (!password || String(password).length < 6) throw new Error('Password must be at least 6 characters.')
  if (!cleanName) throw new Error('Enter your name.')

  const teacherTaken = db.prepare('SELECT id FROM teachers WHERE email = ?').get(cleanEmail)
  if (teacherTaken) throw new Error('That email belongs to a teacher account.')

  const existing = db.prepare('SELECT id FROM students WHERE email = ?').get(cleanEmail)
  if (existing) throw new Error('That email is already registered.')

  const id = uid('stu_')
  db.prepare(
    `INSERT INTO students (id, email, password_hash, name, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, cleanEmail, bcrypt.hashSync(String(password), 10), cleanName, nowIso())

  return { student: { id, email: cleanEmail, name: cleanName, role: 'student' }, token: createStudentToken(id) }
}

export function loginStudent({ email, password }) {
  const cleanEmail = String(email || '')
    .trim()
    .toLowerCase()
  const row = db.prepare('SELECT * FROM students WHERE email = ?').get(cleanEmail)
  if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
    throw new Error('Email or password is incorrect.')
  }
  return { student: publicStudent(row), token: createStudentToken(row.id) }
}

export function logoutStudent(token) {
  if (token) db.prepare('DELETE FROM student_tokens WHERE token = ?').run(token)
}

export function requireStudent(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.headers['x-auth-token'] || null
  const student = studentFromToken(token)
  if (!student) {
    res.status(401).json({ error: 'Please log in as a student.' })
    return
  }
  req.student = student
  req.token = token
  next()
}
