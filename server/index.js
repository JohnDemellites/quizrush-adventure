import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { Server } from 'socket.io'
import {
  loginTeacher,
  logoutTeacher,
  readToken,
  registerTeacher,
  requireTeacher,
  teacherFromToken,
} from './auth.js'
import {
  loginStudent,
  logoutStudent,
  registerStudent,
  requireStudent,
  studentFromToken,
} from './studentAuth.js'
import { studentHistory, studentReview } from './history.js'
import {
  createQuiz,
  deleteQuiz,
  duplicateQuiz,
  getQuiz,
  listQuizzes,
  updateQuiz,
} from './quizzes.js'
import {
  createBankQuestion,
  createQuizFromBank,
  deleteBankQuestion,
  listBankQuestions,
  updateBankQuestion,
} from './questionBank.js'
import { QUESTION_BANK_META } from '../shared/questionBank.js'
import {
  adventureFromSnapshot,
  endSession,
  finishPlayer,
  getSessionByCode,
  getSessionById,
  joinSession,
  launchSession,
  leaderboard,
  listPlayers,
  markDisconnected,
  maybeFinishSession,
  playerPayload,
  savePlayerProgress,
  sessionMonitor,
  sessionPublic,
  startSession,
  teacherSessions,
} from './games.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3001
const isProd = process.env.NODE_ENV === 'production'

const app = express()
app.use(express.json({ limit: '2mb' }))

function sendError(res, error, status = 400) {
  res.status(status).json({ error: error.message || 'Something went wrong.' })
}

app.post('/api/auth/register', (req, res) => {
  try {
    res.json(registerTeacher(req.body || {}))
  } catch (error) {
    sendError(res, error)
  }
})

app.post('/api/auth/login', (req, res) => {
  try {
    res.json(loginTeacher(req.body || {}))
  } catch (error) {
    sendError(res, error, 401)
  }
})

app.post('/api/login', (req, res) => {
  const body = req.body || {}
  try {
    const teacher = loginTeacher(body)
    res.json({ role: 'teacher', ...teacher })
    return
  } catch {
    // Try a student account with the same email and password.
  }

  try {
    const student = loginStudent(body)
    res.json({ role: 'student', ...student })
  } catch (error) {
    sendError(res, error, 401)
  }
})

app.post('/api/auth/logout', (req, res) => {
  logoutTeacher(readToken(req))
  res.json({ ok: true })
})

app.get('/api/auth/me', requireTeacher, (req, res) => {
  res.json({ teacher: req.teacher })
})

app.post('/api/student/register', (req, res) => {
  try {
    res.json(registerStudent(req.body || {}))
  } catch (error) {
    sendError(res, error)
  }
})

app.post('/api/student/login', (req, res) => {
  try {
    res.json(loginStudent(req.body || {}))
  } catch (error) {
    sendError(res, error, 401)
  }
})

app.post('/api/student/logout', (req, res) => {
  logoutStudent(readToken(req))
  res.json({ ok: true })
})

app.get('/api/student/me', requireStudent, (req, res) => {
  res.json({ student: req.student })
})

app.get('/api/student/history', requireStudent, (req, res) => {
  res.json({ games: studentHistory(req.student.id) })
})

app.get('/api/student/history/:sessionId', requireStudent, (req, res) => {
  try {
    res.json({ review: studentReview(req.student.id, req.params.sessionId) })
  } catch (error) {
    sendError(res, error, 404)
  }
})

app.get('/api/question-bank/meta', requireTeacher, (_req, res) => {
  res.json(QUESTION_BANK_META)
})

app.get('/api/question-bank', requireTeacher, (req, res) => {
  res.json({
    questions: listBankQuestions({
      gradeLevel: req.query.gradeLevel,
      subject: req.query.subject,
      quarter: req.query.quarter,
      q: req.query.q,
    }),
  })
})

app.post('/api/question-bank', requireTeacher, (req, res) => {
  try {
    res.json({ question: createBankQuestion(req.teacher.id, req.body || {}) })
  } catch (error) {
    sendError(res, error)
  }
})

app.put('/api/question-bank/:id', requireTeacher, (req, res) => {
  try {
    res.json({ question: updateBankQuestion(req.params.id, req.teacher.id, req.body || {}) })
  } catch (error) {
    sendError(res, error)
  }
})

app.delete('/api/question-bank/:id', requireTeacher, (req, res) => {
  try {
    deleteBankQuestion(req.params.id, req.teacher.id)
    res.json({ ok: true })
  } catch (error) {
    sendError(res, error)
  }
})

app.get('/api/quizzes', requireTeacher, (req, res) => {
  res.json({ quizzes: listQuizzes(req.teacher.id) })
})

app.post('/api/quizzes', requireTeacher, (req, res) => {
  try {
    res.json({ quiz: createQuiz(req.teacher.id, req.body || {}) })
  } catch (error) {
    sendError(res, error)
  }
})

app.post('/api/quizzes/from-bank', requireTeacher, (req, res) => {
  try {
    res.json({ quiz: createQuizFromBank(req.teacher.id, req.body || {}) })
  } catch (error) {
    sendError(res, error)
  }
})

app.get('/api/quizzes/:id', requireTeacher, (req, res) => {
  const quiz = getQuiz(req.params.id, req.teacher.id)
  if (!quiz) return sendError(res, new Error('Quiz not found.'), 404)
  res.json({ quiz })
})

app.put('/api/quizzes/:id', requireTeacher, (req, res) => {
  try {
    res.json({ quiz: updateQuiz(req.params.id, req.teacher.id, req.body || {}) })
  } catch (error) {
    sendError(res, error)
  }
})

app.delete('/api/quizzes/:id', requireTeacher, (req, res) => {
  try {
    deleteQuiz(req.params.id, req.teacher.id)
    res.json({ ok: true })
  } catch (error) {
    sendError(res, error)
  }
})

app.post('/api/quizzes/:id/duplicate', requireTeacher, (req, res) => {
  try {
    res.json({ quiz: duplicateQuiz(req.params.id, req.teacher.id) })
  } catch (error) {
    sendError(res, error)
  }
})

app.post('/api/quizzes/:id/launch', requireTeacher, (req, res) => {
  try {
    const session = launchSession(req.teacher.id, req.params.id)
    res.json({ session: sessionPublic(session) })
  } catch (error) {
    sendError(res, error)
  }
})

app.get('/api/sessions', requireTeacher, (req, res) => {
  res.json({ sessions: teacherSessions(req.teacher.id) })
})

app.get('/api/sessions/code/:code', (req, res) => {
  const session = getSessionByCode(req.params.code)
  if (!session) return sendError(res, new Error('That game code was not found.'), 404)
  res.json({ session: sessionPublic(session) })
})

app.get('/api/sessions/:id', requireTeacher, (req, res) => {
  const session = getSessionById(req.params.id)
  if (!session || session.teacher_id !== req.teacher.id) {
    return sendError(res, new Error('Game session not found.'), 404)
  }
  res.json({
    session: sessionPublic(session),
    leaderboard: leaderboard(session.id),
    monitor: sessionMonitor(session),
  })
})

app.post('/api/sessions/:id/start', requireTeacher, (req, res) => {
  try {
    const session = startSession(req.params.id, req.teacher.id)
    io.to(`session:${session.id}`).emit('game:start', {
      adventure: adventureFromSnapshot(session),
      startedAt: session.started_at,
    })
    broadcastLobby(session.id)
    res.json({ session: sessionPublic(session) })
  } catch (error) {
    sendError(res, error)
  }
})

app.post('/api/sessions/:id/end', requireTeacher, (req, res) => {
  try {
    const session = endSession(req.params.id, req.teacher.id)
    io.to(`session:${session.id}`).emit('game:finished', {
      leaderboard: leaderboard(session.id),
    })
    broadcastLobby(session.id)
    res.json({ session: sessionPublic(session), leaderboard: leaderboard(session.id) })
  } catch (error) {
    sendError(res, error)
  }
})

if (isProd) {
  const dist = path.join(__dirname, '..', 'dist')
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: true },
})

const socketsByPlayer = new Map()

function room(sessionId) {
  return `session:${sessionId}`
}

function hostRoom(sessionId) {
  return `host:${sessionId}`
}

function broadcastLobby(sessionId) {
  const session = getSessionById(sessionId)
  if (!session) return
  io.to(room(sessionId)).emit('lobby:update', sessionPublic(session))
  io.to(hostRoom(sessionId)).emit('host:monitor', sessionMonitor(session))
}

io.on('connection', (socket) => {
  socket.on('teacher:watch', ({ token, sessionId }) => {
    const teacher = teacherFromToken(token)
    const session = getSessionById(sessionId)
    if (!teacher || !session || session.teacher_id !== teacher.id) {
      socket.emit('error:message', 'Could not watch this game.')
      return
    }
    socket.join(room(session.id))
    socket.join(hostRoom(session.id))
    socket.data.role = 'teacher'
    socket.data.sessionId = session.id
    socket.emit('lobby:update', sessionPublic(session))
    socket.emit('host:monitor', sessionMonitor(session))
    if (session.status === 'finished') {
      socket.emit('game:finished', { leaderboard: leaderboard(session.id) })
    }
  })

  socket.on('student:join', (payload, ack) => {
    try {
      const student = studentFromToken(payload?.studentToken)
      const { session, player, resumed } = joinSession({ ...(payload || {}), student })
      socket.join(room(session.id))
      socket.data.role = 'student'
      socket.data.sessionId = session.id
      socket.data.playerId = player.id
      socketsByPlayer.set(player.id, socket.id)

      const reply = {
        session: sessionPublic(session),
        player: playerPayload(player),
        adventure: session.status !== 'lobby' ? adventureFromSnapshot(session) : null,
        resumed,
      }
      if (typeof ack === 'function') ack({ ok: true, ...reply })
      broadcastLobby(session.id)

      if (session.status === 'playing') {
        socket.emit('game:start', {
          adventure: adventureFromSnapshot(session),
          startedAt: session.started_at,
        })
      }
      if (session.status === 'finished') {
        socket.emit('game:finished', { leaderboard: leaderboard(session.id) })
      }
    } catch (error) {
      if (typeof ack === 'function') ack({ ok: false, error: error.message })
      else socket.emit('error:message', error.message)
    }
  })

  socket.on('student:progress', (payload) => {
    if (socket.data.role !== 'student' || !socket.data.playerId) return
    try {
      savePlayerProgress(socket.data.playerId, payload || {})
      broadcastLobby(socket.data.sessionId)
    } catch (error) {
      socket.emit('error:message', error.message)
    }
  })

  socket.on('student:finished', (payload) => {
    if (socket.data.role !== 'student' || !socket.data.playerId) return
    try {
      finishPlayer(socket.data.playerId, payload || {})
      const session = maybeFinishSession(socket.data.sessionId)
      broadcastLobby(session.id)
      if (session.status === 'finished') {
        io.to(room(session.id)).emit('game:finished', { leaderboard: leaderboard(session.id) })
      } else {
        socket.emit('game:waiting', { leaderboard: leaderboard(session.id) })
      }
    } catch (error) {
      socket.emit('error:message', error.message)
    }
  })

  socket.on('disconnect', () => {
    if (socket.data.role === 'student' && socket.data.playerId) {
      markDisconnected(socket.data.playerId)
      socketsByPlayer.delete(socket.data.playerId)
      if (socket.data.sessionId) broadcastLobby(socket.data.sessionId)
    }
  })
})

server.listen(PORT, () => {
  console.log(`QuizRush server listening on http://localhost:${PORT}`)
})
