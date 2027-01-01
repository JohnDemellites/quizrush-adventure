import { db } from './db.js'

function flattenQuestions(snapshot) {
  const questions = []
  snapshot.encounters.forEach((encounter) => {
    encounter.questions.forEach((question) => {
      questions.push({
        ...question,
        creatureId: encounter.creatureId,
      })
    })
  })
  return questions
}

export function studentHistory(studentId) {
  return db
    .prepare(
      `SELECT p.*, s.code, s.status, s.quiz_snapshot, s.created_at AS session_created, s.finished_at AS session_finished
       FROM players p
       JOIN game_sessions s ON s.id = p.session_id
       WHERE p.student_id = ?
       ORDER BY p.joined_at DESC`
    )
    .all(studentId)
    .map((row) => {
      const snapshot = JSON.parse(row.quiz_snapshot)
      return {
        playerId: row.id,
        sessionId: row.session_id,
        code: row.code,
        quizTitle: snapshot.title,
        status: row.status,
        character: row.character,
        nickname: row.name,
        score: row.score,
        correctCount: row.correct_count,
        wrongCount: row.wrong_count,
        joinedAt: row.joined_at,
        finishedAt: row.finished_at || row.session_finished,
        completed: Boolean(row.finished_at) || row.status === 'finished',
      }
    })
}

export function studentReview(studentId, sessionId) {
  const row = db
    .prepare(
      `SELECT p.*, s.code, s.status, s.quiz_snapshot, s.finished_at AS session_finished
       FROM players p
       JOIN game_sessions s ON s.id = p.session_id
       WHERE p.student_id = ? AND p.session_id = ?`
    )
    .get(studentId, sessionId)

  if (!row) throw new Error('Game not found in your history.')
  if (row.status !== 'finished' && !row.finished_at) {
    throw new Error('This game is not finished yet.')
  }

  const snapshot = JSON.parse(row.quiz_snapshot)
  const answers = db
    .prepare('SELECT * FROM answers WHERE player_id = ? ORDER BY answered_at')
    .all(row.id)
  const byQuestion = new Map()
  answers.forEach((answer) => {
    byQuestion.set(answer.question_id, answer)
  })

  const questions = flattenQuestions(snapshot).map((question, index) => {
    const answer = byQuestion.get(question.id)
    const choiceIndex = answer?.choice
    const answered = answer != null
    const correct = Boolean(answer?.correct)
    return {
      number: index + 1,
      id: question.id,
      prompt: question.prompt,
      topic: question.topic,
      image: question.image,
      choices: question.choices,
      creatureId: question.creatureId,
      answered,
      selectedIndex: Number.isInteger(choiceIndex) ? choiceIndex : null,
      selectedText:
        Number.isInteger(choiceIndex) && question.choices[choiceIndex]
          ? question.choices[choiceIndex]
          : null,
      correct,
      correctIndex: question.answer,
      correctText: question.choices[question.answer],
    }
  })

  return {
    sessionId: row.session_id,
    code: row.code,
    quizTitle: snapshot.title,
    score: row.score,
    correctCount: row.correct_count,
    wrongCount: row.wrong_count,
    character: row.character,
    nickname: row.name,
    finishedAt: row.finished_at || row.session_finished,
    questions,
  }
}
