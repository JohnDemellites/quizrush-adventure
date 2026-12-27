const KEY = 'quizrush.player'

export function savePlayerSession(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function loadPlayerSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

export function clearPlayerSession() {
  localStorage.removeItem(KEY)
}
