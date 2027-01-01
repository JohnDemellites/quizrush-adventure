import { db, nowIso, uid } from './db.js'
import { createQuiz } from './quizzes.js'
import { GRADE_LEVELS, QUARTERS, SUBJECTS } from '../shared/questionBank.js'

const DEFAULT_LINEUP = ['tiyanak', 'white-lady', 'tikbalang', 'manananggal', 'kapre']

function parseChoices(raw) {
  try {
    const choices = JSON.parse(raw)
    return Array.isArray(choices) ? choices : ['', '', '', '']
  } catch {
    return ['', '', '', '']
  }
}

function publicQuestion(row) {
  return {
    id: row.id,
    prompt: row.prompt,
    choices: parseChoices(row.choices),
    answer: row.answer,
    fact: row.fact,
    topic: row.topic,
    gradeLevel: row.grade_level,
    subject: row.subject,
    quarter: row.quarter,
    image: row.image_data,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    seeded: !row.created_by,
  }
}

function validateBankQuestion(payload) {
  const prompt = String(payload.prompt || '').trim()
  const choices = Array.isArray(payload.choices) ? payload.choices.map((choice) => String(choice || '').trim()) : []
  const answer = Number(payload.answer)
  const gradeLevel = String(payload.gradeLevel || '').trim()
  const subject = String(payload.subject || '').trim()
  const quarter = String(payload.quarter || '').trim()

  if (!prompt) throw new Error('Enter the question prompt.')
  if (choices.length !== 4 || choices.some((choice) => !choice)) {
    throw new Error('Enter four answer choices.')
  }
  if (!Number.isInteger(answer) || answer < 0 || answer > 3) {
    throw new Error('Choose the correct answer.')
  }
  if (!GRADE_LEVELS.includes(gradeLevel)) throw new Error('Choose a grade level.')
  if (!SUBJECTS.includes(subject)) throw new Error('Choose a subject.')
  if (!QUARTERS.includes(quarter)) throw new Error('Choose a quarter.')
  if (payload.image && String(payload.image).length > 500_000) {
    throw new Error('Question images must be smaller than about 350 KB.')
  }

  return {
    prompt,
    choices,
    answer,
    fact: String(payload.fact || '').trim(),
    topic: String(payload.topic || subject).trim(),
    gradeLevel,
    subject,
    quarter,
    image: payload.image || null,
  }
}

export function listBankQuestions(filters = {}) {
  const clauses = []
  const params = []

  if (filters.gradeLevel) {
    clauses.push('grade_level = ?')
    params.push(filters.gradeLevel)
  }
  if (filters.subject) {
    clauses.push('subject = ?')
    params.push(filters.subject)
  }
  if (filters.quarter) {
    clauses.push('quarter = ?')
    params.push(filters.quarter)
  }
  if (filters.q) {
    clauses.push('(prompt LIKE ? OR topic LIKE ? OR subject LIKE ?)')
    const like = `%${String(filters.q).trim()}%`
    params.push(like, like, like)
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
  return db
    .prepare(`SELECT * FROM bank_questions ${where} ORDER BY grade_level, subject, quarter, created_at`)
    .all(...params)
    .map(publicQuestion)
}

export function getBankQuestion(id) {
  const row = db.prepare('SELECT * FROM bank_questions WHERE id = ?').get(id)
  return row ? publicQuestion(row) : null
}

export function createBankQuestion(teacherId, payload) {
  const clean = validateBankQuestion(payload || {})
  const id = uid('bank_')
  const stamp = nowIso()
  db.prepare(
    `INSERT INTO bank_questions
     (id, created_by, prompt, choices, answer, fact, topic, grade_level, subject, quarter, image_data, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    teacherId,
    clean.prompt,
    JSON.stringify(clean.choices),
    clean.answer,
    clean.fact,
    clean.topic,
    clean.gradeLevel,
    clean.subject,
    clean.quarter,
    clean.image,
    stamp,
    stamp
  )
  return getBankQuestion(id)
}

export function updateBankQuestion(id, teacherId, payload) {
  const existing = db.prepare('SELECT * FROM bank_questions WHERE id = ?').get(id)
  if (!existing) throw new Error('Question not found.')
  if (existing.created_by && existing.created_by !== teacherId) {
    throw new Error('You can only edit questions you added.')
  }
  if (!existing.created_by) throw new Error('Starter questions cannot be edited.')

  const clean = validateBankQuestion(payload || {})
  db.prepare(
    `UPDATE bank_questions
     SET prompt = ?, choices = ?, answer = ?, fact = ?, topic = ?, grade_level = ?, subject = ?, quarter = ?, image_data = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    clean.prompt,
    JSON.stringify(clean.choices),
    clean.answer,
    clean.fact,
    clean.topic,
    clean.gradeLevel,
    clean.subject,
    clean.quarter,
    clean.image,
    nowIso(),
    id
  )
  return getBankQuestion(id)
}

export function deleteBankQuestion(id, teacherId) {
  const existing = db.prepare('SELECT * FROM bank_questions WHERE id = ?').get(id)
  if (!existing) throw new Error('Question not found.')
  if (!existing.created_by) throw new Error('Starter questions cannot be deleted.')
  if (existing.created_by !== teacherId) throw new Error('You can only delete questions you added.')
  db.prepare('DELETE FROM bank_questions WHERE id = ?').run(id)
}

export function createQuizFromBank(teacherId, payload = {}) {
  const ids = Array.isArray(payload.questionIds) ? payload.questionIds : []
  if (!ids.length) throw new Error('Select at least one question from the database.')

  const questions = ids.map((id) => getBankQuestion(id))
  if (questions.some((question) => !question)) {
    throw new Error('Some selected questions were not found.')
  }

  const monsterCount = Math.min(DEFAULT_LINEUP.length, questions.length)
  const encounters = DEFAULT_LINEUP.slice(0, monsterCount).map((creatureId) => ({
    creatureId,
    questions: [],
  }))

  questions.forEach((question, index) => {
    encounters[index % monsterCount].questions.push({
      prompt: question.prompt,
      choices: [...question.choices],
      answer: question.answer,
      fact: question.fact,
      topic: question.topic || question.subject,
      image: question.image,
    })
  })

  const title = String(payload.title || '').trim() || 'Quiz from Question Database'
  return createQuiz(teacherId, {
    title,
    description: String(payload.description || '').trim(),
    encounters,
  })
}
