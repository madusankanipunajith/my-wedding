// Writes the placeholder background music, a soft chime loop, to public/audio/placeholder-chime.wav
// (`npm run music`). Pure Node and fully deterministic: a rerun gives a byte-identical file.
// The couple's licensed track replaces it later through `music` in src/content.ts.
//
// WAV rather than MP3 because MP3 encoder padding leaves a gap at the loop point. The loop is a whole
// number of beats and every note has died away before the end, so `loop` has no audible seam.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const OUT = 'public/audio/placeholder-chime.wav'
const RATE = 22050
const BPM = 90
const BEATS = 12
const STEP = 60 / BPM / 2 // an eighth note, in seconds
const LENGTH = (BEATS * 60) / BPM // 8 s
const PEAK = 0.55 // of full scale; the page fades the gain to 0.6 on top of this
const ATTACK = 0.006

/** Soft bell: partial frequency ratios, amplitudes and how fast each decays relative to the fundamental. */
const PARTIALS = [
  { ratio: 1, amp: 1, decay: 1 },
  { ratio: 2, amp: 0.32, decay: 0.6 },
  { ratio: 3, amp: 0.1, decay: 0.4 },
  { ratio: 4.2, amp: 0.05, decay: 0.25 },
]
const MAX_TAU = 0.9 // seconds for the fundamental to fall to 1/e
const SILENCE_DB = -70 // every note is below this for the last TAIL seconds of the loop
const TAIL = 0.15

/** D major pentatonic (D E F# A B): [eighth-note step, MIDI note, velocity]. */
const NOTES = [
  [0, 74, 0.9],
  [0, 62, 0.45],
  [3, 81, 0.55],
  [6, 78, 0.7],
  [8, 76, 0.5],
  [12, 71, 0.8],
  [12, 59, 0.4],
  [15, 78, 0.55],
  [18, 81, 0.5],
  [19, 76, 0.35],
]

const frames = Math.round(LENGTH * RATE)
const mix = new Float64Array(frames)
// Tau multiples for one note to fall 10 dB below SILENCE_DB, so overlapping tails still sum below it.
const silenceFactor = -Math.log(10 ** ((SILENCE_DB - 10) / 20))

for (const [step, midi, velocity] of NOTES) {
  const onset = step * STEP
  const freq = 440 * 2 ** ((midi - 69) / 12)
  const tau = Math.min(MAX_TAU, (LENGTH - TAIL - onset) / silenceFactor)
  const start = Math.round(onset * RATE)
  for (let i = start; i < frames; i++) {
    const t = (i - start) / RATE
    const attack = t < ATTACK ? t / ATTACK : 1
    let sample = 0
    for (const p of PARTIALS) {
      sample += p.amp * Math.exp(-t / (tau * p.decay)) * Math.sin(2 * Math.PI * freq * p.ratio * t)
    }
    mix[i] += velocity * attack * sample
  }
}

let peak = 0
for (const s of mix) peak = Math.max(peak, Math.abs(s))
const scale = PEAK / peak

let tailPeak = 0
for (let i = frames - Math.round(TAIL * RATE); i < frames; i++) tailPeak = Math.max(tailPeak, Math.abs(mix[i] * scale))
if (tailPeak > 10 ** (SILENCE_DB / 20)) {
  console.error(`build-music FAILED: the last ${TAIL * 1000} ms peak at ${tailPeak}, so the loop would click`)
  process.exit(1)
}

const data = Buffer.alloc(frames * 2)
for (let i = 0; i < frames; i++) data.writeInt16LE(Math.round(mix[i] * scale * 32767), i * 2)

const header = Buffer.alloc(44)
header.write('RIFF', 0, 'ascii')
header.writeUInt32LE(36 + data.length, 4)
header.write('WAVE', 8, 'ascii')
header.write('fmt ', 12, 'ascii')
header.writeUInt32LE(16, 16) // fmt chunk size
header.writeUInt16LE(1, 20) // PCM
header.writeUInt16LE(1, 22) // mono
header.writeUInt32LE(RATE, 24)
header.writeUInt32LE(RATE * 2, 28) // byte rate
header.writeUInt16LE(2, 32) // block align
header.writeUInt16LE(16, 34) // bits per sample
header.write('data', 36, 'ascii')
header.writeUInt32LE(data.length, 40)

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, Buffer.concat([header, data]))
console.log(`${OUT}: ${LENGTH} s, ${RATE} Hz mono 16-bit, ${((44 + data.length) / 1024).toFixed(1)} KB`)
