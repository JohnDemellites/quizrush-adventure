import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, '..', 'public', 'music', 'preview')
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
    if (type === 'saw') wave = 2 * ((freq * t) % 1) - 1
    if (type === 'square') wave = Math.sin(phase) >= 0 ? 0.7 : -0.7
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

function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 0x100000000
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

function makeSeamlessLoop(samples, loopSeconds, fadeSeconds = 0.22) {
  const loopLength = Math.floor(loopSeconds * SAMPLE_RATE)
  const fadeLength = Math.floor(fadeSeconds * SAMPLE_RATE)
  const output = new Float64Array(loopLength)

  for (let i = 0; i < loopLength; i += 1) {
    output[i] = samples[i] || 0
  }

  for (let i = 0; i < fadeLength; i += 1) {
    const fadeIn = i / fadeLength
    const fadeOut = 1 - fadeIn
    output[i] = (samples[i] || 0) * fadeIn + (samples[loopLength + i] || 0) * fadeOut
  }

  return output
}

function renderLooped(loopSeconds, writePhrase, fadeSeconds = 0.22) {
  const samples = makeTrack(loopSeconds + fadeSeconds + 0.12)
  writePhrase(samples, 0)
  writePhrase(samples, loopSeconds)
  return makeSeamlessLoop(samples, loopSeconds, fadeSeconds)
}

function addBed(samples, offset, loopSeconds, notes, gain = 0.05) {
  notes.forEach((note) => {
    addTone(samples, {
      freq: midi(note),
      start: offset,
      duration: loopSeconds + 0.3,
      gain,
      type: 'sine',
      attack: 0.08,
      sustain: 0.8,
      release: 0.12,
    })
  })
}

function renderShadowDuel() {
  const beat = 0.42
  const steps = 32
  const loopSeconds = steps * beat
  return renderLooped(loopSeconds, (samples, offset) => {
    const random = seededRandom(0x51ad0d)
    const melody = [69, 72, 71, 69, 67, 64, 67, 69, 71, 72, 76, 72, 71, 69, 67, 64, 69, 71, 72, 74, 72, 71, 69, 67, 64, 67, 69, 71, 69, 67, 64, 62]
    const bass = [45, 45, 41, 41, 43, 43, 40, 40, 45, 45, 41, 41, 38, 38, 40, 40]
    addBed(samples, offset, loopSeconds, [33, 40, 45], 0.035)
    melody.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat,
        duration: 0.58,
        gain: 0.13,
        type: 'triangle',
        attack: 0.01,
        sustain: 0.48,
      })
      addTone(samples, {
        freq: midi(note - 12),
        start: offset + i * beat,
        duration: 0.52,
        gain: 0.05,
        type: 'saw',
        attack: 0.02,
        sustain: 0.34,
      })
    })
    bass.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat * 2,
        duration: 0.96,
        gain: 0.16,
        type: 'saw',
        attack: 0.01,
        sustain: 0.58,
      })
    })
    for (let i = 0; i < steps; i += 1) {
      const t = offset + i * beat
      if (i % 2 === 0) addKick(samples, t, i % 4 === 0 ? 0.28 : 0.18)
      else addNoise(samples, { start: t, duration: 0.08, gain: 0.09, random })
      addTone(samples, {
        freq: midi(i % 4 === 0 ? 33 : 36),
        start: t,
        duration: 0.22,
        gain: 0.07,
        type: 'square',
        attack: 0.005,
        sustain: 0.24,
      })
    }
  })
}

function renderAswangWatch() {
  const beat = 0.56
  const steps = 24
  const loopSeconds = steps * beat
  return renderLooped(loopSeconds, (samples, offset) => {
    const random = seededRandom(0xa5a11)
    const drone = [38, 41, 36, 40]
    const motif = [62, 65, 64, 62, 60, 58, 60, 57]
    addBed(samples, offset, loopSeconds, [31, 38], 0.04)
    drone.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat * 6,
        duration: 3.6,
        gain: 0.11,
        type: 'sine',
        attack: 0.28,
        sustain: 0.72,
        release: 0.4,
      })
      addTone(samples, {
        freq: midi(note + 7),
        start: offset + i * beat * 6,
        duration: 3.5,
        gain: 0.04,
        type: 'triangle',
        attack: 0.32,
        sustain: 0.52,
        release: 0.4,
      })
    })
    motif.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + 0.28 + i * beat * 3,
        duration: 1.2,
        gain: 0.1,
        type: 'metal',
      })
    })
    for (let i = 0; i < steps; i += 1) {
      const t = offset + i * beat
      addKick(samples, t, i % 4 === 0 ? 0.22 : 0.1)
      if (i % 2 === 1) addNoise(samples, { start: t, duration: 0.1, gain: 0.05, hp: 0.65, random })
    }
  })
}

function renderTrialGrounds() {
  const beat = 0.38
  const steps = 32
  const loopSeconds = steps * beat
  return renderLooped(loopSeconds, (samples, offset) => {
    const random = seededRandom(0x7a1a1)
    const melody = [67, 67, 70, 72, 74, 72, 70, 67, 65, 67, 70, 74, 72, 70, 67, 65, 67, 70, 72, 74, 75, 74, 72, 70, 67, 65, 67, 70, 72, 70, 67, 65]
    const bass = [43, 43, 46, 46, 41, 41, 38, 38, 43, 43, 46, 46, 41, 41, 36, 38]
    addBed(samples, offset, loopSeconds, [31, 38, 43], 0.03)
    melody.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat,
        duration: 0.46,
        gain: 0.14,
        type: 'triangle',
        attack: 0.008,
        sustain: 0.46,
      })
    })
    bass.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat * 2,
        duration: 0.86,
        gain: 0.15,
        type: 'saw',
        attack: 0.01,
        sustain: 0.54,
      })
    })
    for (let i = 0; i < steps; i += 1) {
      const t = offset + i * beat
      addKick(samples, t, i % 4 === 0 ? 0.3 : 0.14)
      if (i % 2 === 1) addNoise(samples, { start: t, duration: 0.07, gain: 0.08, random })
      addTone(samples, {
        freq: midi(i % 8 < 4 ? 55 : 53),
        start: t,
        duration: 0.2,
        gain: 0.045,
        type: 'square',
        attack: 0.004,
        sustain: 0.22,
      })
    }
  })
}

function renderCreatureClash() {
  const beat = 0.32
  const steps = 40
  const loopSeconds = steps * beat
  return renderLooped(loopSeconds, (samples, offset) => {
    const random = seededRandom(0xc1a54)
    const ostinato = [64, 67, 70, 67, 64, 62, 64, 59]
    const bass = [40, 40, 43, 38, 40, 40, 36, 38]
    addBed(samples, offset, loopSeconds, [28, 35, 40], 0.03)
    for (let i = 0; i < steps; i += 1) {
      const t = offset + i * beat
      addTone(samples, {
        freq: midi(ostinato[i % ostinato.length]),
        start: t,
        duration: 0.34,
        gain: 0.12,
        type: 'pluck',
      })
      addTone(samples, {
        freq: midi(bass[Math.floor(i / 5) % bass.length]),
        start: t,
        duration: 0.34,
        gain: 0.13,
        type: 'saw',
        attack: 0.008,
        sustain: 0.4,
      })
      addKick(samples, t, i % 4 === 0 ? 0.32 : 0.16)
      if (i % 2 === 1) addNoise(samples, { start: t, duration: 0.06, gain: 0.1, random })
    }
    ;[76, 74, 72, 70, 72, 74, 76, 79].forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat * 5,
        duration: 0.78,
        gain: 0.08,
        type: 'triangle',
        attack: 0.02,
        sustain: 0.5,
      })
    })
  })
}

function renderNightCrossing() {
  const beat = 0.5
  const steps = 32
  const loopSeconds = steps * beat
  return renderLooped(loopSeconds, (samples, offset) => {
    const random = seededRandom(0x71c205)
    const chords = [
      [45, 52, 57],
      [43, 50, 55],
      [41, 48, 53],
      [40, 47, 52],
    ]
    const melody = [69, 67, 64, 62, 64, 67, 69, 72, 71, 69, 67, 64, 62, 60, 62, 64, 69, 67, 64, 62, 64, 67, 69, 71, 69, 67, 64, 62, 60, 62, 64, 67]
    addBed(samples, offset, loopSeconds, [33, 40], 0.035)
    chords.forEach((chord, i) => {
      chord.forEach((note) => {
        addTone(samples, {
          freq: midi(note),
          start: offset + i * 4,
          duration: 4.2,
          gain: 0.055,
          type: 'sine',
          attack: 0.22,
          sustain: 0.68,
          release: 0.28,
        })
      })
    })
    melody.forEach((note, i) => {
      addTone(samples, {
        freq: midi(note),
        start: offset + i * beat,
        duration: 0.68,
        gain: 0.11,
        type: 'triangle',
        attack: 0.03,
        sustain: 0.52,
      })
    })
    for (let i = 0; i < steps; i += 1) {
      const t = offset + i * beat
      if (i % 2 === 0) addKick(samples, t, 0.16)
      else addNoise(samples, { start: t + 0.02, duration: 0.09, gain: 0.045, hp: 0.7, random })
      addTone(samples, {
        freq: midi(33),
        start: t,
        duration: 0.48,
        gain: 0.08,
        type: 'sine',
        attack: 0.01,
        sustain: 0.45,
      })
    }
  })
}

const tracks = [
  ['shadow-duel.wav', renderShadowDuel],
  ['aswang-watch.wav', renderAswangWatch],
  ['trial-grounds.wav', renderTrialGrounds],
  ['creature-clash.wav', renderCreatureClash],
  ['night-crossing.wav', renderNightCrossing],
]

tracks.forEach(([name, render]) => {
  const file = path.join(OUT_DIR, name)
  writeWav(file, render())
  console.log('wrote', file)
})
