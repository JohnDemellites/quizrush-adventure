import { db, nowIso, uid } from './db.js'
import { getQuiz, quizIsLaunchable, snapshotQuiz } from './quizzes.js'
import { rankPlayers, SECONDS_PER_QUESTION } from '../shared/rules.js'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function makeCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let code = ''
    for (let i = 0; i < 6; i += 1) {
      code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
    }
    const taken = db.prepare('SELECT id FROM game_sessions WHERE code = ?').get(code)
    if (!taken) return code
  }
  throw new Error('Could not generate a unique game code.')
}

function publicPlayer(row) {
  return {
    id: row.id,
    name: row.name,
    character: row.character,
    connected: Boolean(row.connected),
    score: row.score,
    correctCount: row.correct_count,
    wrongCount: row.wrong_count,
    finished: Boolean(row.finished_at),
    completionMs: row.completion_ms,
    joinedAt: row.joined_at,
  }
}

export function getSessionByCode(code) {
  return db.prepare('SELECT * FROM game_sessions WHERE code = ?').get(String(code || '').toUpperCase())
}

export function getSessionById(id) {
  return db.prepare('SELECT * FROM game_sessions WHERE id = ?').get(id)
}

export function listPlayers(sessionId) {
  return db
    .prepare('SELECT * FROM players WHERE session_id = ? ORDER BY joined_at')
    .all(sessionId)
    .map(publicPlayer)
}

export function sessionPublic(session) {
  const snapshot = JSON.parse(session.quiz_snapshot)
  return {
    id: session.id,
    code: session.code,
    status: session.status,
    quizTitle: snapshot.title,
    questionCount: snapshot.encounters.reduce((sum, encounter) => sum + encounter.questions.length, 0),
    monsters: snapshot.encounters.map((encounter) => encounter.creatureId),
    createdAt: session.created_at,
    startedAt: session.started_at,
    finishedAt: session.finished_at,
    players: listPlayers(session.id),
  }
}

export function launchSession(teacherId, quizId) {
  const quiz = getQuiz(quizId, teacherId)
  const problem = quizIsLaunchable(quiz)
  if (problem) throw new Error(problem)

  const id = uid('ses_')
  const code = makeCode()
  db.prepare(
    `INSERT INTO game_sessions
     (id, quiz_id, teacher_id, code, status, quiz_snapshot, created_at)
     VALUES (?, ?, ?, ?, 'lobby', ?, ?)`
  ).run(id, quiz.id, teacherId, code, JSON.stringify(snapshotQuiz(quiz)), nowIso())

  return getSessionById(id)
}

export function teacherSessions(teacherId) {
  return db
    .prepare('SELECT * FROM game_sessions WHERE teacher_id = ? ORDER BY created_at DESC')
    .all(teacherId)
    .map(sessionPublic)
}

export function assertTeacherOwns(session, teacherId) {
  if (!session || session.teacher_id !== teacherId) throw new Error('Game session not found.')
}

export function joinSession({ code, name, character, reconnectToken, student }) {
  if (reconnectToken) {
    const existing = db.prepare('SELECT * FROM players WHERE reconnect_token = ?').get(reconnectToken)
    if (existing) {
      const session = getSessionById(existing.session_id)
      if (!session) throw new Error('That game is no longer available.')
      if (student && existing.student_id && existing.student_id !== student.id) {
        throw new Error('This game session belongs to another student.')
      }
      db.prepare('UPDATE players SET connected = 1 WHERE id = ?').run(existing.id)
      return { session, player: db.prepare('SELECT * FROM players WHERE id = ?').get(existing.id), resumed: true }
    }
  }

  if (!student) throw new Error('Please log in as a student to join a game.')

  const session = getSessionByCode(code)
  if (!session) throw new Error('That game code was not found.')

  const alreadyJoined = db
    .prepare('SELECT * FROM players WHERE session_id = ? AND student_id = ?')
    .get(session.id, student.id)
  if (alreadyJoined) {
    db.prepare('UPDATE players SET connected = 1 WHERE id = ?').run(alreadyJoined.id)
    return {
      session,
      player: db.prepare('SELECT * FROM players WHERE id = ?').get(alreadyJoined.id),
      resumed: true,
    }
  }

  if (session.status === 'finished') throw new Error('This game has already ended.')
  if (session.status !== 'lobby') throw new Error('This game has already started.')

  const cleanName = String(name || student.name || '').trim().slice(0, 18)
  if (cleanName.length < 2) throw new Error('Enter a nickname with at least 2 letters.')
  if (!['boy', 'girl'].includes(character)) throw new Error('Choose a boy or girl character.')

  const duplicate = db
    .prepare('SELECT id FROM players WHERE session_id = ? AND lower(name) = lower(?)')
    .get(session.id, cleanName)
  if (duplicate) throw new Error('That nickname is already taken in this lobby.')

  const id = uid('ply_')
  const token = uid('rc_')
  db.prepare(
    `INSERT INTO players
     (id, session_id, name, character, reconnect_token, connected, joined_at, student_id)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
  ).run(id, session.id, cleanName, character, token, nowIso(), student.id)

  return {
    session,
    player: db.prepare('SELECT * FROM players WHERE id = ?').get(id),
    resumed: false,
  }
}

export function markDisconnected(playerId) {
  db.prepare('UPDATE players SET connected = 0 WHERE id = ?').run(playerId)
}

export function startSession(sessionId, teacherId) {
  const session = getSessionById(sessionId)
  assertTeacherOwns(session, teacherId)
  if (session.status !== 'lobby') throw new Error('This game has already started.')
  const players = listPlayers(sessionId)
  if (!players.length) throw new Error('Wait for at least one student to join.')

  db.prepare(`UPDATE game_sessions SET status = 'playing', started_at = ? WHERE id = ?`).run(
    nowIso(),
    sessionId
  )
  return getSessionById(sessionId)
}

export function savePlayerProgress(playerId, payload) {
  const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId)
  if (!player) throw new Error('Player not found.')

  db.prepare(
    `UPDATE players
     SET game_state = ?, score = ?, correct_count = ?, wrong_count = ?
     WHERE id = ?`
  ).run(
    JSON.stringify(payload.gameState ?? null),
    Number(payload.score) || 0,
    Number(payload.correctCount) || 0,
    Number(payload.wrongCount) || 0,
    playerId
  )

  if (payload.answer) {
    db.prepare(
      `INSERT INTO answers (id, player_id, question_id, choice, correct, seconds_left, answered_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      uid('ans_'),
      playerId,
      payload.answer.questionId,
      payload.answer.choice,
      payload.answer.correct ? 1 : 0,
      payload.answer.secondsLeft ?? null,
      nowIso()
    )
  }
}

export function finishPlayer(playerId, payload = {}) {
  const player = db.prepare('SELECT * FROM players WHERE id = ?').get(playerId)
  if (!player) throw new Error('Player not found.')
  if (player.finished_at) return player

  const session = getSessionById(player.session_id)
  const started = session.started_at ? new Date(session.started_at).getTime() : Date.now()
  const completionMs = Math.max(0, Date.now() - started)

  db.prepare(
    `UPDATE players
     SET finished_at = ?, completion_ms = ?, score = ?, correct_count = ?, wrong_count = ?, game_state = ?
     WHERE id = ?`
  ).run(
    nowIso(),
    completionMs,
    Number(payload.score ?? player.score) || 0,
    Number(payload.correctCount ?? player.correct_count) || 0,
    Number(payload.wrongCount ?? player.wrong_count) || 0,
    JSON.stringify(payload.gameState ?? null),
    playerId
  )

  maybeFinishSession(session.id)
  return db.prepare('SELECT * FROM players WHERE id = ?').get(playerId)
}

export function maybeFinishSession(sessionId) {
  const session = getSessionById(sessionId)
  if (!session || session.status !== 'playing') return session
  const players = db.prepare('SELECT * FROM players WHERE session_id = ?').all(sessionId)
  if (players.length && players.every((player) => player.finished_at)) {
    db.prepare(`UPDATE game_sessions SET status = 'finished', finished_at = ? WHERE id = ?`).run(
      nowIso(),
      sessionId
    )
  }
  return getSessionById(sessionId)
}

export function endSession(sessionId, teacherId) {
  const session = getSessionById(sessionId)
  assertTeacherOwns(session, teacherId)
  db.prepare(
    `UPDATE players SET finished_at = COALESCE(finished_at, ?), completion_ms = COALESCE(completion_ms, ?)
     WHERE session_id = ?`
  ).run(nowIso(), Date.now() - new Date(session.started_at || session.created_at).getTime(), sessionId)
  db.prepare(`UPDATE game_sessions SET status = 'finished', finished_at = ? WHERE id = ?`).run(
    nowIso(),
    sessionId
  )
  return getSessionById(sessionId)
}

export function leaderboard(sessionId) {
  return rankPlayers(listPlayers(sessionId))
}

export function playerPayload(player) {
  return {
    ...publicPlayer(player),
    reconnectToken: player.reconnect_token,
    gameState: player.game_state ? JSON.parse(player.game_state) : null,
  }
}

export function adventureFromSnapshot(session) {
  return JSON.parse(session.quiz_snapshot)
}

function flattenSnapshotQuestions(snapshot) {
  const questions = []
  snapshot.encounters.forEach((encounter) => {
    encounter.questions.forEach((question) => {
      questions.push({
        id: question.id,
        number: questions.length + 1,
        prompt: question.prompt,
        topic: question.topic || '',
        creatureId: encounter.creatureId,
        choices: question.choices,
        answer: question.answer,
      })
    })
  })
  return questions
}

export function sessionMonitor(session) {
  const snapshot = JSON.parse(session.quiz_snapshot)
  const questions = flattenSnapshotQuestions(snapshot)
  const players = db.prepare('SELECT * FROM players WHERE session_id = ?').all(session.id)
  const answers = db
    .prepare(
      `SELECT a.* FROM answers a
       JOIN players p ON p.id = a.player_id
       WHERE p.session_id = ?
       ORDER BY a.answered_at`
    )
    .all(session.id)

  const latestByPlayer = new Map()
  answers.forEach((answer) => {
    if (!latestByPlayer.has(answer.player_id)) latestByPlayer.set(answer.player_id, new Map())
    latestByPlayer.get(answer.player_id).set(answer.question_id, answer)
  })

  const ranked = rankPlayers(players.map(publicPlayer)).map((player) => {
    const byQuestion = latestByPlayer.get(player.id) || new Map()
    const results = questions.map((question) => {
      const answer = byQuestion.get(question.id)
      if (!answer) {
        return { questionId: question.id, status: 'pending', choice: null, secondsLeft: null, timeTaken: null }
      }
      const secondsLeft = answer.seconds_left == null ? null : Number(answer.seconds_left)
      return {
        questionId: question.id,
        status: answer.correct ? 'correct' : 'incorrect',
        choice: answer.choice,
        secondsLeft,
        timeTaken:
          secondsLeft == null ? null : Math.max(0, Math.round((SECONDS_PER_QUESTION - secondsLeft) * 10) / 10),
      }
    })
    const answered = results.filter((result) => result.status !== 'pending').length
    const correct = results.filter((result) => result.status === 'correct').length
    return {
      ...player,
      answered,
      accuracy: answered ? Math.round((correct / answered) * 100) : 0,
      results,
    }
  })

  const questionStats = questions.map((question, index) => {
    const attempted = ranked.filter((player) => player.results[index].status !== 'pending')
    const correct = attempted.filter((player) => player.results[index].status === 'correct').length
    return {
      id: question.id,
      number: question.number,
      prompt: question.prompt,
      topic: question.topic,
      creatureId: question.creatureId,
      choices: question.choices,
      answer: question.answer,
      attempted: attempted.length,
      correct,
      accuracy: attempted.length ? Math.round((correct / attempted.length) * 100) : null,
    }
  })

  return {
    status: session.status,
    questionCount: questions.length,
    playerCount: ranked.length,
    questions: questionStats,
    players: ranked,
  }
}
