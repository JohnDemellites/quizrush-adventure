import { createRouter, createWebHistory } from 'vue-router'
import {
  api,
  clearSession,
  clearStudentSession,
  getStudentToken,
  getToken,
  setSession,
  setStudentSession,
} from './lib/api.js'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/HomeView.vue') },
    { path: '/login', name: 'login', component: () => import('./views/LoginChoiceView.vue') },
    { path: '/signup', name: 'signup', component: () => import('./views/SignupView.vue') },
    { path: '/play', name: 'solo', component: () => import('./views/SoloPlayView.vue') },
    { path: '/join', name: 'join', component: () => import('./views/JoinView.vue'), meta: { student: true } },
    { path: '/join/:code', name: 'join-code', component: () => import('./views/JoinView.vue'), meta: { student: true } },
    { path: '/lobby/:code', name: 'student-lobby', component: () => import('./views/StudentLobbyView.vue'), meta: { student: true } },
    { path: '/game/:code', name: 'student-game', component: () => import('./views/StudentGameView.vue'), meta: { student: true } },
    { path: '/results/:code', name: 'leaderboard', component: () => import('./views/LeaderboardView.vue'), meta: { student: true } },
    { path: '/student/login', redirect: (to) => ({ path: '/login', query: to.query }) },
    { path: '/student/register', redirect: '/signup' },
    {
      path: '/student',
      component: () => import('./views/student/StudentLayout.vue'),
      meta: { student: true },
      children: [
        { path: '', name: 'student-home', component: () => import('./views/student/DashboardView.vue') },
        { path: 'history', name: 'student-history', component: () => import('./views/student/HistoryView.vue') },
        { path: 'history/:sessionId', name: 'student-review', component: () => import('./views/student/ReviewView.vue') },
      ],
    },
    { path: '/teacher/login', redirect: (to) => ({ path: '/login', query: to.query }) },
    { path: '/teacher/register', redirect: '/signup' },
    {
      path: '/teacher',
      component: () => import('./views/teacher/TeacherLayout.vue'),
      meta: { teacher: true },
      children: [
        { path: '', name: 'teacher-dashboard', component: () => import('./views/teacher/DashboardView.vue') },
        { path: 'question-bank', name: 'question-bank', component: () => import('./views/teacher/QuestionBankView.vue') },
        { path: 'games', name: 'recent-games', component: () => import('./views/teacher/RecentGamesView.vue') },
        { path: 'quizzes/new', name: 'quiz-new', component: () => import('./views/teacher/QuizEditorView.vue') },
        { path: 'quizzes/:id', name: 'quiz-edit', component: () => import('./views/teacher/QuizEditorView.vue') },
        { path: 'sessions/:id', name: 'host-session', component: () => import('./views/teacher/HostSessionView.vue') },
        { path: 'sessions/:id/results', name: 'host-results', component: () => import('./views/teacher/HostResultsView.vue') },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  if (to.matched.some((record) => record.meta.teacher)) {
    const token = getToken()
    if (!token) return { name: 'login', query: { next: to.fullPath } }
    try {
      const { teacher } = await api('/api/auth/me')
      setSession(token, teacher)
    } catch {
      clearSession()
      return { name: 'login', query: { next: to.fullPath } }
    }
  }

  if (to.matched.some((record) => record.meta.student)) {
    const token = getStudentToken()
    if (!token) return { name: 'login', query: { next: to.fullPath } }
    try {
      const { student } = await api('/api/student/me', { auth: 'student' })
      setStudentSession(token, student)
    } catch {
      clearStudentSession()
      return { name: 'login', query: { next: to.fullPath } }
    }
  }

  return true
})

export default router
