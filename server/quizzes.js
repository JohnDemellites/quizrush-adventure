import { db, nowIso, uid } from './db.js'
import { CREATURES } from '../src/data/creatures.js'
import { QUESTION_BANK } from '../src/data/questions.js'

const DEFAULT_LINEUP = ['tiyanak', 'white-lady', 'tikbalang', 'manananggal', 'kapre']

function parseChoices(raw) {
  try {
    const choices = JSON.parse(raw)
    return Array.isArray(choices) ? choices : ['', '', '', '']
  } catch {
    return ['', '', '', '']
  }
}

function loadQuiz(quizId, teacherId) {
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ? AND teacher_id = ?').get(quizId, teacherId)
  if (!quiz) return null

  const encounters = db
    .prepare('SELECT * FROM quiz_encounters WHERE quiz_id = ? ORDER BY sort_order')
    .all(quizId)
    .map((encounter) => ({
      id: encounter.id,
      creatureId: encounter.creature_id,
      questions: db
        .prepare('SELECT * FROM questions WHERE encounter_id = ? ORDER BY sort_order')
        .all(encounter.id)
        .map((question) => ({
          id: question.id,
          prompt: question.prompt,
          choices: parseChoices(question.choices),
          answer: question.answer,
          fact: question.fact,
          topic: question.topic,
          image: question.image_data,
        })),
    }))

  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    status: quiz.status,
    createdAt: quiz.created_at,
    updatedAt: quiz.updated_at,
    encounters,
  }
}

function summarize(quiz) {
  const questionCount = quiz.encounters.reduce((sum, encounter) => sum + encounter.questions.length, 0)
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    status: quiz.status,
    createdAt: quiz.createdAt,
    updatedAt: quiz.updatedAt,
    questionCount,
    monsters: quiz.encounters.map((encounter) => encounter.creatureId),
  }
}

function starterEncounters() {
  return DEFAULT_LINEUP.map((creatureId) => ({
    creatureId,
    questions: (QUESTION_BANK[creatureId] || []).slice(0, 2).map((question) => ({
      prompt: question.prompt,
      choices: [...question.choices],
      answer: question.answer,
      fact: question.fact,
      topic: question.topic,
      image: null,
    })),
  }))
}

function validateQuizPayload(payload, { publishing = false } = {}) {
  const title = String(payload.title || '').trim()
  if (!title) throw new Error('Give the quiz a title.')

  const encounters = Array.isArray(payload.encounters) ? payload.encounters : []
  if (!encounters.length) throw new Error('Add at least one monster encounter.')

  encounters.forEach((encounter, index) => {
    if (!CREATURES[encounter.creatureId]) {
      throw new Error(`Encounter ${index + 1} needs a valid monster.`)
    }
    const questions = Array.isArray(encounter.questions) ? encounter.questions : []
    if (publishing && questions.length === 0) {
      throw new Error(`${CREATURES[encounter.creatureId].name} needs at least one question.`)
    }
    questions.forEach((question, qIndex) => {
      const prompt = String(question.prompt || '').trim()
      const choices = Array.isArray(question.choices) ? question.choices.map((c) => String(c || '').trim()) : []
      if (!prompt) throw new Error(`Question ${qIndex + 1} for encounter ${index + 1} needs a prompt.`)
      if (choices.length !== 4 || choices.some((choice) => !choice)) {
        throw new Error(`Question ${qIndex + 1} needs four answer choices.`)
      }
      const answer = Number(question.answer)
      if (!Number.isInteger(answer) || answer < 0 || answer > 3) {
        throw new Error(`Question ${qIndex + 1} needs one correct answer.`)
      }
      if (question.image && String(question.image).length > 500_000) {
        throw new Error('Question images must be smaller than about 350 KB.')
      }
    })
  })

  return {
    title,
    description: String(payload.description || '').trim(),
    status: payload.status === 'ready' ? 'ready' : 'draft',
    encounters,
  }
}

function replaceEncounters(quizId, encounters) {
  const old = db.prepare('SELECT id FROM quiz_encounters WHERE quiz_id = ?').all(quizId)
  old.forEach((row) => {
    db.prepare('DELETE FROM questions WHERE encounter_id = ?').run(row.id)
  })
  db.prepare('DELETE FROM quiz_encounters WHERE quiz_id = ?').run(quizId)

  encounters.forEach((encounter, encounterIndex) => {
    const encounterId = uid('enc_')
    db.prepare(
      `INSERT INTO quiz_encounters (id, quiz_id, creature_id, sort_order) VALUES (?, ?, ?, ?)`
    ).run(encounterId, quizId, encounter.creatureId, encounterIndex)

    ;(encounter.questions || []).forEach((question, questionIndex) => {
      db.prepare(
        `INSERT INTO questions
         (id, encounter_id, prompt, choices, answer, fact, topic, image_data, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        uid('q_'),
        encounterId,
        String(question.prompt).trim(),
        JSON.stringify(question.choices.map((choice) => String(choice).trim())),
        Number(question.answer),
        String(question.fact || '').trim(),
        String(question.topic || '').trim(),
        question.image || null,
        questionIndex
      )
    })
  })
}

export function listQuizzes(teacherId) {
  return db
    .prepare('SELECT id FROM quizzes WHERE teacher_id = ? ORDER BY updated_at DESC')
    .all(teacherId)
    .map((row) => summarize(loadQuiz(row.id, teacherId)))
}

export function getQuiz(quizId, teacherId) {
  return loadQuiz(quizId, teacherId)
}

export function createQuiz(teacherId, payload = {}) {
  const id = uid('quiz_')
  const stamp = nowIso()
  const title = String(payload.title || 'Untitled Adventure').trim() || 'Untitled Adventure'
  db.prepare(
    `INSERT INTO quizzes (id, teacher_id, title, description, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'draft', ?, ?)`
  ).run(id, teacherId, title, String(payload.description || '').trim(), stamp, stamp)

  replaceEncounters(id, payload.encounters?.length ? payload.encounters : starterEncounters())
  return loadQuiz(id, teacherId)
}

export function updateQuiz(quizId, teacherId, payload) {
  const existing = loadQuiz(quizId, teacherId)
  if (!existing) throw new Error('Quiz not found.')

  const publishing = payload.status === 'ready'
  const clean = validateQuizPayload(payload, { publishing })
  db.prepare(
    `UPDATE quizzes SET title = ?, description = ?, status = ?, updated_at = ? WHERE id = ?`
  ).run(clean.title, clean.description, clean.status, nowIso(), quizId)
  replaceEncounters(quizId, clean.encounters)
  return loadQuiz(quizId, teacherId)
}

export function deleteQuiz(quizId, teacherId) {
  const existing = loadQuiz(quizId, teacherId)
  if (!existing) throw new Error('Quiz not found.')
  db.prepare('DELETE FROM quizzes WHERE id = ? AND teacher_id = ?').run(quizId, teacherId)
}

export function duplicateQuiz(quizId, teacherId) {
  const existing = loadQuiz(quizId, teacherId)
  if (!existing) throw new Error('Quiz not found.')
  return createQuiz(teacherId, {
    title: `${existing.title} (Copy)`,
    description: existing.description,
    encounters: existing.encounters.map((encounter) => ({
      creatureId: encounter.creatureId,
      questions: encounter.questions.map((question) => ({ ...question })),
    })),
  })
}

export function snapshotQuiz(quiz) {
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description,
    encounters: quiz.encounters.map((encounter) => ({
      creatureId: encounter.creatureId,
      questions: encounter.questions.map((question) => ({
        id: question.id,
        prompt: question.prompt,
        choices: question.choices,
        answer: question.answer,
        fact: question.fact,
        topic: question.topic,
        image: question.image,
      })),
    })),
  }
}

export function quizIsLaunchable(quiz) {
  if (!quiz) return 'Quiz not found.'
  if (quiz.status !== 'ready') return 'Save the quiz as ready before launching.'
  if (!quiz.encounters.length) return 'Add at least one monster.'
  if (quiz.encounters.some((encounter) => encounter.questions.length === 0)) {
    return 'Every monster needs at least one question.'
  }
  return null
}
