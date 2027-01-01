import { ref } from 'vue'

/**
 * Tiny synth for battle blips. Uses the Web Audio API so the game ships with
 * no audio files, and stays silent until the student taps something (browsers
 * block audio before a gesture anyway).
 */
const CUES = {
  encounter: [
    { freq: 220, at: 0, length: 0.18, type: 'sawtooth', gain: 0.06 },
    { freq: 165, at: 0.16, length: 0.3, type: 'sawtooth', gain: 0.06 },
  ],
  correct: [
    { freq: 660, at: 0, length: 0.1 },
    { freq: 880, at: 0.09, length: 0.1 },
    { freq: 1175, at: 0.18, length: 0.18 },
  ],
  wrong: [
    { freq: 200, at: 0, length: 0.18, type: 'square', gain: 0.05 },
    { freq: 140, at: 0.16, length: 0.26, type: 'square', gain: 0.05 },
  ],
  shield: [
    { freq: 520, at: 0, length: 0.12 },
    { freq: 780, at: 0.1, length: 0.22 },
  ],
  victory: [
    { freq: 523, at: 0, length: 0.12 },
    { freq: 659, at: 0.1, length: 0.12 },
    { freq: 784, at: 0.2, length: 0.12 },
    { freq: 1046, at: 0.3, length: 0.26 },
  ],
  fanfare: [
    { freq: 523, at: 0, length: 0.14 },
    { freq: 659, at: 0.14, length: 0.14 },
    { freq: 784, at: 0.28, length: 0.14 },
    { freq: 1046, at: 0.42, length: 0.2 },
    { freq: 1318, at: 0.6, length: 0.4 },
  ],
  gameover: [
    { freq: 392, at: 0, length: 0.2, type: 'triangle' },
    { freq: 330, at: 0.2, length: 0.2, type: 'triangle' },
    { freq: 262, at: 0.4, length: 0.45, type: 'triangle' },
  ],
  tap: [{ freq: 440, at: 0, length: 0.06, gain: 0.04 }],
}

export const soundOn = ref(true)

let ctx = null

function context() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

export const sfx = {
  play(name) {
    if (!soundOn.value) return
    const notes = CUES[name]
    if (!notes) return
    const audio = context()
    if (!audio) return

    const now = audio.currentTime
    notes.forEach((note) => {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const peak = note.gain ?? 0.07

      osc.type = note.type ?? 'sine'
      osc.frequency.setValueAtTime(note.freq, now + note.at)
      gain.gain.setValueAtTime(0.0001, now + note.at)
      gain.gain.exponentialRampToValueAtTime(peak, now + note.at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.at + note.length)

      osc.connect(gain).connect(audio.destination)
      osc.start(now + note.at)
      osc.stop(now + note.at + note.length + 0.05)
    })
  },
}

export function toggleSound() {
  soundOn.value = !soundOn.value
  if (soundOn.value) sfx.play('tap')
  import('./music.js').then(({ syncBackgroundMusic }) => syncBackgroundMusic())
}
