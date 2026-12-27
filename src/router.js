import { createRouter, createWebHistory } from 'vue-router'
import { api, getStoredTeacher, getToken, setSession, clearSession } from './lib/api.js'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/HomeView.vue') },
    { path: '/play', name: 'solo', component: () => import('./views/SoloPlayView.vue') },
    { path: '/join', name: 'join', component: () => import('./views/JoinView.vue') },
    { path: '/join/:code', name: 'join-code', component: () => import('./views/JoinView.vue') },
    { path: '/lobby/:code', name: 'student-lobby', component: () => import('./views/StudentLobbyView.vue') },
    { path: '/game/:code', name: 'student-game', component: () => import('./views/StudentGameView.vue') },
    { path: '/results/:code', name: 'leaderboard', component: () => import('./views/LeaderboardView.vue') },
    { path: '/teacher/login', name: 'teacher-login', component: () => import('./views/teacher/LoginView.vue') },
    { path: '/teacher/register', name: 'teacher-register', component: () => import('./views/teacher/RegisterView.vue') },
    {
      path: '/teacher',
      component: () => import('./views/teacher/TeacherLayout.vue'),
      meta: { teacher: true },
      children: [
        { path: '', name: 'teacher-dashboard', component: () => import('./views/teacher/DashboardView.vue') },
        { path: 'quizzes/new', name: 'quiz-new', component: () => import('./views/teacher/QuizEditorView.vue') },
        { path: 'quizzes/:id', name: 'quiz-edit', component: () => import('./views/teacher/QuizEditorView.vue') },
        { path: 'sessions/:id', name: 'host-session', component: () => import('./views/teacher/HostSessionView.vue') },
        { path: 'sessions/:id/results', name: 'host-results', component: () => import('./views/teacher/HostResultsView.vue') },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  if (!to.matched.some((record) => record.meta.teacher)) return true
  const token = getToken()
  if (!token) return { name: 'teacher-login', query: { next: to.fullPath } }

  try {
    const { teacher } = await api('/api/auth/me')
    setSession(token, teacher)
    return true
  } catch {
    clearSession()
    return { name: 'teacher-login', query: { next: to.fullPath } }
  }
})

export function currentTeacher() {
  return getStoredTeacher()
}

export default router
