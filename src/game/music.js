import { ref } from 'vue'
import { soundOn } from './audio.js'

const VOLUME = 0.38
const FADE_SECONDS = 0.35
const MENU_TRACK = 'menu'

const TRACK_SRC = {
  menu: '/music/alamat-dawn.wav?v=5',
  'shadow-duel': '/music/shadow-duel.wav',
  'aswang-watch': '/music/aswang-watch.wav',
  'trial-grounds': '/music/trial-grounds.wav',
  'creature-clash': '/music/creature-clash.wav',
  'night-crossing': '/music/night-crossing.wav',
}

const BATTLE_TRACKS = {
  tiyanak: 'shadow-duel',
  'white-lady': 'aswang-watch',
  tikbalang: 'trial-grounds',
  manananggal: 'creature-clash',
  kapre: 'night-crossing',
}

export const musicReady = ref(false)
export const musicBlocked = ref(false)

let ctx = null
let source = null
let gain = null
let startedAt = 0
let offset = 0
let currentTrack = MENU_TRACK
let switchToken = 0
const buffers = new Map()
const loading = new Map()

function context() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

function markTrack(trackId) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.bgm = trackId
  }
}

async function loadBuffer(trackId) {
  if (buffers.has(trackId)) return buffers.get(trackId)
  if (!loading.has(trackId)) {
    const request = fetch(TRACK_SRC[trackId])
      .then((response) => response.arrayBuffer())
      .then((data) => context().decodeAudioData(data.slice(0)))
      .then((decoded) => {
        buffers.set(trackId, decoded)
        loading.delete(trackId)
        return decoded
      })
      .catch((error) => {
        loading.delete(trackId)
        throw error
      })
    loading.set(trackId, request)
  }
  return loading.get(trackId)
}

function stopSource() {
  if (!source) return
  try {
    source.stop()
  } catch {
    // Already stopped.
  }
  source.disconnect()
  if (gain) gain.disconnect()
  source = null
  gain = null
}

function fadeGain(node, from, to, audio) {
  const now = audio.currentTime
  node.gain.cancelScheduledValues(now)
  node.gain.setValueAtTime(from, now)
  node.gain.linearRampToValueAtTime(to, now + FADE_SECONDS)
}

function startSource(audio, buffer, startOffset = 0, fadeIn = false) {
  stopSource()
  gain = audio.createGain()
  gain.gain.value = fadeIn ? 0.0001 : VOLUME
  gain.connect(audio.destination)

  source = audio.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.loopStart = 0
  source.loopEnd = buffer.duration
  source.connect(gain)
  source.start(0, startOffset % buffer.duration)
  startedAt = audio.currentTime
  offset = startOffset % buffer.duration
  if (fadeIn) fadeGain(gain, 0.0001, VOLUME, audio)
}

function fadeOutCurrent(audio) {
  if (!source || !gain) return
  const outgoing = source
  const outgoingGain = gain
  source = null
  gain = null
  fadeGain(outgoingGain, outgoingGain.gain.value, 0.0001, audio)
  window.setTimeout(() => {
    try {
      outgoing.stop()
    } catch {
      // Already stopped.
    }
    outgoing.disconnect()
    outgoingGain.disconnect()
  }, FADE_SECONDS * 1000 + 40)
}

async function playTrack(trackId, { restart = false } = {}) {
  const audio = context()
  if (!audio || !soundOn.value) return false

  if (source && currentTrack === trackId && !restart) {
    musicReady.value = true
    musicBlocked.value = false
    markTrack(trackId)
    return true
  }

  const token = ++switchToken
  const switching = currentTrack !== trackId || restart
  currentTrack = trackId
  markTrack(trackId)

  try {
    if (audio.state === 'suspended') await audio.resume()
    const buffer = await loadBuffer(trackId)
    if (token !== switchToken) return true

    if (source && switching) fadeOutCurrent(audio)
    startSource(audio, buffer, restart ? 0 : offset, switching)
    musicReady.value = true
    musicBlocked.value = false
    return true
  } catch {
    musicBlocked.value = true
    return false
  }
}

export async function startBackgroundMusic() {
  return playTrack(currentTrack, { restart: false })
}

export function pauseBackgroundMusic() {
  const audio = context()
  if (source && audio) {
    const buffer = buffers.get(currentTrack)
    if (buffer) offset = (offset + (audio.currentTime - startedAt)) % buffer.duration
  }
  switchToken += 1
  stopSource()
}

export function syncBackgroundMusic() {
  if (!soundOn.value) {
    pauseBackgroundMusic()
    return
  }
  startBackgroundMusic()
}

export function playMenuMusic() {
  if (currentTrack === MENU_TRACK && source) {
    markTrack(MENU_TRACK)
    return Promise.resolve(true)
  }
  offset = 0
  return playTrack(MENU_TRACK, { restart: true })
}

export function playBattleMusic(creatureId) {
  const trackId = BATTLE_TRACKS[creatureId] || 'shadow-duel'
  if (currentTrack === trackId && source) {
    markTrack(trackId)
    return Promise.resolve(true)
  }
  offset = 0
  return playTrack(trackId, { restart: true })
}
