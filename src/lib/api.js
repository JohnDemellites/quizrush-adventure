const TOKEN_KEY = 'quizrush.teacher.token'
const TEACHER_KEY = 'quizrush.teacher.profile'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredTeacher() {
  try {
    return JSON.parse(localStorage.getItem(TEACHER_KEY) || 'null')
  } catch {
    return null
  }
}

export function setSession(token, teacher) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(TEACHER_KEY, JSON.stringify(teacher))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TEACHER_KEY)
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed.')
    error.status = response.status
    throw error
  }
  return data
}
