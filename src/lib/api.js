const TEACHER_TOKEN_KEY = 'quizrush.teacher.token'
const TEACHER_KEY = 'quizrush.teacher.profile'
const STUDENT_TOKEN_KEY = 'quizrush.student.token'
const STUDENT_KEY = 'quizrush.student.profile'

export function getToken() {
  return localStorage.getItem(TEACHER_TOKEN_KEY)
}

export function getStoredTeacher() {
  try {
    return JSON.parse(localStorage.getItem(TEACHER_KEY) || 'null')
  } catch {
    return null
  }
}

export function setSession(token, teacher) {
  localStorage.setItem(TEACHER_TOKEN_KEY, token)
  localStorage.setItem(TEACHER_KEY, JSON.stringify(teacher))
}

export function clearSession() {
  localStorage.removeItem(TEACHER_TOKEN_KEY)
  localStorage.removeItem(TEACHER_KEY)
}

export function getStudentToken() {
  return localStorage.getItem(STUDENT_TOKEN_KEY)
}

export function getStoredStudent() {
  try {
    return JSON.parse(localStorage.getItem(STUDENT_KEY) || 'null')
  } catch {
    return null
  }
}

export function setStudentSession(token, student) {
  localStorage.setItem(STUDENT_TOKEN_KEY, token)
  localStorage.setItem(STUDENT_KEY, JSON.stringify(student))
}

export function clearStudentSession() {
  localStorage.removeItem(STUDENT_TOKEN_KEY)
  localStorage.removeItem(STUDENT_KEY)
}

export async function api(path, { method = 'GET', body, auth = 'teacher' } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = auth === 'student' ? getStudentToken() : auth === 'teacher' ? getToken() : null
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
