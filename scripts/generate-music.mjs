import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, '..', 'public', 'music')
const SAMPLE_RATE = 22050

fs.mkdirSync(OUT_DIR, { recursive: true })

function midi(note) {
  return 440 * 2 ** ((note - 69) / 12)
}

function writeWav(filePath, samples) {
  const dataSize = samples.length * 2
  const buffer = Buffer.alloc(44 + dataSize)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(SAMPLE_RATE, 24)
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataSize, 40)

  let peak = 0
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
  const gain = peak > 0 ? 0.86 / peak : 1

  for (let i = 0; i < samples.length; i += 1) {
    const clipped = Math.max(-1, Math.min(1, samples[i] * gain))
    buffer.writeInt16LE(Math.round(clipped * 32767), 44 + i * 2)
  }
  fs.writeFileSync(filePath, buffer)
}

function env(t, attack, decay, sustain, release, duration) {
  if (t < 0 || t > duration) return 0
  if (t < attack) return t / attack
  if (t < attack + decay) {
    const p = (t - attack) / decay
    return 1 - (1 - sustain) * p
  }
  if (t < duration - release) return sustain
  return sustain * Math.max(0, (duration - t) / release)
}

function addTone(samples, { freq, start, duration, gain, type = 'sine', attack = 0.02, decay = 0.08, sustain = 0.7, release = 0.12 }) {
  const startIndex = Math.floor(start * SAMPLE_RATE)
  const length = Math.floor(duration * SAMPLE_RATE)
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE
    const amp = env(t, attack, decay, sustain, release, duration) * gain
    const phase = 2 * Math.PI * freq * t
    let wave = Math.sin(phase)
    if (type === 'triangle') wave = 2 * Math.abs(2 * ((freq * t) % 1) - 1) - 1
    if (type === 'pluck') wave = Math.sin(phase) * Math.exp(-3.2 * t) + 0.25 * Math.sin(phase * 2) * Math.exp(-5 * t)
    if (type === 'metal') {
      wave =
        Math.sin(phase) * Math.exp(-2.4 * t) +
        0.45 * Math.sin(phase * 2.76) * Math.exp(-3.4 * t) +
        0.22 * Math.sin(phase * 5.4) * Math.exp(-4.6 * t)
    }
    const index = startIndex + i
    if (index >= 0 && index < samples.length) samples[index] += wave * amp
  }
}

function addNoise(samples, { start, duration, gain, hp = 0.4, random = Math.random }) {
  const startIndex = Math.floor(start * SAMPLE_RATE)
  const length = Math.floor(duration * SAMPLE_RATE)
  let prev = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE
    const white = random() * 2 - 1
    prev = prev + hp * (white - prev)
    const amp = Math.exp(-18 * t) * gain
    const index = startIndex + i
    if (index >= 0 && index < samples.length) samples[index] += prev * amp
  }
}

function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function addKick(samples, start, gain = 0.35) {
  const startIndex = Math.floor(start * SAMPLE_RATE)
  const length = Math.floor(0.22 * SAMPLE_RATE)
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE
    const freq = 120 * Math.exp(-8 * t) + 42
    const amp = Math.exp(-10 * t) * gain
    const index = startIndex + i
    if (index >= 0 && index < samples.length) samples[index] += Math.sin(2 * Math.PI * freq * t) * amp
  }
}

function makeTrack(seconds) {
  return new Float64Array(Math.floor(seconds * SAMPLE_RATE))
}

function loopSafe(samples) {
  const fade = Math.floor(0.04 * SAMPLE_RATE)
  for (let i = 0; i < fade; i += 1) {
    const g = i / fade
    samples[i] *= g
    samples[samples.length - 1 - i] *= g
  }
  return samples
}

function makeSeamlessLoop(samples, loopSeconds, fadeSeconds = 0.18) {
  const loopLength = Math.floor(loopSeconds * SAMPLE_RATE)
  const fadeLength = Math.floor(fadeSeconds * SAMPLE_RATE)
  const output = new Float64Array(loopLength)

  for (let i = 0; i < loopLength; i += 1) {
    output[i] = samples[i] || 0
  }

  // Blend the start with the audio that continues past the loop point,
  // so the last sample leads straight into the first sample.
  for (let i = 0; i < fadeLength; i += 1) {
    const fadeIn = i / fadeLength
    const fadeOut = 1 - fadeIn
    output[i] = (samples[i] || 0) * fadeIn + (samples[loopLength + i] || 0) * fadeOut
  }

  return output
}

function renderAlamatDawn() {
  const beat = 0.5
  const loopSeconds = 8
  const fadeSeconds = 0.18
  const samples = makeTrack(loopSeconds + fadeSeconds + 0.05)
  const melody = [72, 74, 76, 79, 76, 74, 72, 69, 71, 72, 76, 74, 72, 71, 69, 67]
  const bass = [48, 48, 45, 45, 43, 43, 47, 47]

  function writePhrase(offset) {
    const random = seededRandom(0xa1a7da7)
    melody.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat,
        duration: 0.62,
        gain: 0.16,
        type: 'pluck',
      })
      addTone(samples, {
        freq: midi(note + 12),
        start: offset + i * beat,
        duration: 0.34,
        gain: 0.04,
        type: 'sine',
        sustain: 0.35,
      })
    })
    bass.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat * 2,
        duration: 1.05,
        gain: 0.14,
        type: 'triangle',
        attack: 0.02,
        sustain: 0.62,
      })
    })
    for (let i = 0; i < 32; i += 1) {
      if (i % 2 === 0) addKick(samples, offset + i * (beat / 2), 0.22)
      else addNoise(samples, { start: offset + i * (beat / 2), duration: 0.08, gain: 0.08, random })
    }
  }

  writePhrase(0)
  writePhrase(loopSeconds)
  return makeSeamlessLoop(samples, loopSeconds, fadeSeconds)
}

function renderForestSpirits() {
  const beat = 0.75
  const samples = makeTrack(18)
  const melody = [69, 72, 76, 74, 72, 67, 69, 64, 67, 69, 72, 71, 69, 67, 64, 62]
  melody.forEach((note, i) => {
    addTone(samples, { freq: midi(note), start: i * beat, duration: 0.9, gain: 0.13, type: 'metal' })
    addTone(samples, { freq: midi(note - 12), start: i * beat, duration: 1.1, gain: 0.06, type: 'sine', attack: 0.2, sustain: 0.5, release: 0.3 })
  })
  ;[45, 43, 41, 40, 45, 43].forEach((note, i) => {
    addTone(samples, { freq: midi(note), start: i * 3, duration: 2.8, gain: 0.1, type: 'sine', attack: 0.4, sustain: 0.6, release: 0.6 })
  })
  for (let i = 0; i < 24; i += 1) addNoise(samples, { start: i * 0.75, duration: 0.12, gain: 0.035, hp: 0.7 })
  return loopSafe(samples)
}

function renderBarrioFestival() {
  const beat = 0.375
  const samples = makeTrack(15)
  const melody = [76, 79, 81, 79, 76, 74, 76, 72, 74, 76, 79, 81, 79, 76, 74, 72, 71, 72, 74, 76]
  const ostinato = [60, 64, 67, 64]
  melody.forEach((note, i) => {
    addTone(samples, { freq: midi(note), start: i * beat, duration: 0.32, gain: 0.15, type: 'pluck' })
  })
  for (let i = 0; i < 40; i += 1) {
    addTone(samples, { freq: midi(ostinato[i % 4]), start: i * beat, duration: 0.28, gain: 0.07, type: 'triangle' })
    addTone(samples, { freq: midi(48), start: i * beat, duration: 0.2, gain: i % 2 === 0 ? 0.1 : 0.05, type: 'sine' })
    if (i % 2 === 0) addKick(samples, i * beat, 0.2)
    else addNoise(samples, { start: i * beat, duration: 0.06, gain: 0.1 })
  }
  return loopSafe(samples)
}

function renderMoonlitQuest() {
  const beat = 0.8
  const samples = makeTrack(19.2)
  const melody = [67, 71, 74, 76, 74, 71, 69, 67, 64, 67, 71, 69]
  melody.forEach((note, i) => {
    addTone(samples, { freq: midi(note), start: i * beat, duration: 1.1, gain: 0.12, type: 'sine', attack: 0.08, sustain: 0.55, release: 0.35 })
    addTone(samples, { freq: midi(note + 7), start: i * beat + 0.2, duration: 0.9, gain: 0.04, type: 'triangle', attack: 0.1, sustain: 0.4 })
  })
  ;[43, 40, 38, 40].forEach((note, i) => {
    addTone(samples, { freq: midi(note), start: i * 4.8, duration: 4.6, gain: 0.09, type: 'sine', attack: 0.6, sustain: 0.7, release: 0.8 })
  })
  return loopSafe(samples)
}

function renderHeroMarch() {
  const beat = 0.42
  const samples = makeTrack(16.8)
  const melody = [67, 67, 70, 72, 74, 72, 70, 67, 65, 67, 70, 74, 72, 70, 67, 65]
  melody.forEach((note, i) => {
    addTone(samples, { freq: midi(note), start: i * beat, duration: 0.36, gain: 0.15, type: 'triangle', attack: 0.01, sustain: 0.45 })
    addTone(samples, { freq: midi(note - 12), start: i * beat, duration: 0.36, gain: 0.08, type: 'sine' })
  })
  for (let i = 0; i < 40; i += 1) {
    addKick(samples, i * beat, i % 4 === 0 ? 0.32 : 0.16)
    if (i % 2 === 1) addNoise(samples, { start: i * beat, duration: 0.07, gain: 0.09 })
    addTone(samples, { freq: midi(i % 4 === 0 ? 43 : 46), start: i * beat, duration: 0.28, gain: 0.08, type: 'triangle' })
  }
  return loopSafe(samples)
}

const tracks = [
  ['alamat-dawn.wav', renderAlamatDawn],
  ['forest-spirits.wav', renderForestSpirits],
  ['barrio-festival.wav', renderBarrioFestival],
  ['moonlit-quest.wav', renderMoonlitQuest],
  ['hero-march.wav', renderHeroMarch],
]

const only = process.argv[2]
tracks.filter(([name]) => !only || name === only).forEach(([name, render]) => {
  const file = path.join(OUT_DIR, name)
  writeWav(file, render())
  console.log('wrote', file)
})
