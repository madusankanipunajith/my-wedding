import { ease } from '../../lib/motion'

export type Side = 'left' | 'right'

export interface Flight {
  /** Horizontal offsets from the landing spot, in vw so the start is off-screen at any width. */
  x: string[]
  /** Vertical offsets from the landing spot, in px. */
  y: number[]
  rotate: number[]
  /** Keyframe times (0–1) that spread `ease.inOutSilk` over the whole path; play the keyframes linearly. */
  times: number[]
  /** Seconds. */
  duration: number
}

export interface ButterflySpec {
  side: Side
  /** Wing span in px. */
  span: number
  /** Landing spot inside the 76 px seal box, on the wax rim above the ring text. */
  spot: { left?: number; right?: number; top: number }
  /** Tilt while resting on the seal, in degrees. */
  rest: number
}

export const BUTTERFLIES: readonly ButterflySpec[] = [
  { side: 'left', span: 22, spot: { left: 14, top: -7 }, rest: -12 },
  { side: 'right', span: 18, spot: { right: 12, top: -4 }, rest: 12 },
]

const PATHS = {
  left: { duration: 2.4, startX: -62, startY: -60, arc: 70, wobble: 14, bank: 10 },
  right: { duration: 2.8, startX: 62, startY: -40, arc: 55, wobble: -12, bank: -9 },
} as const

const SAMPLES = 9

const [X1, Y1, X2, Y2] = ease.inOutSilk
const bezier = (s: number, a: number, b: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3

/** The time at which the silk curve reaches `progress`. */
function silkTime(progress: number) {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (bezier(mid, Y1, Y2) < progress) lo = mid
    else hi = mid
  }
  return bezier((lo + hi) / 2, X1, X2)
}

const round = (n: number) => Math.round(n * 10) / 10 || 0

/** A gentle curving path from off-screen on `side` to the landing spot (0, 0). */
export function flight(side: Side): Flight {
  const p = PATHS[side]
  const rest = BUTTERFLIES.find((b) => b.side === side)!.rest
  const us = Array.from({ length: SAMPLES }, (_, i) => i / (SAMPLES - 1))
  return {
    x: us.map((u) => `${round(p.startX * (1 - u))}vw`),
    y: us.map((u) => round(p.startY * (1 - u) - p.arc * Math.sin(Math.PI * u) + p.wobble * Math.sin(3 * Math.PI * u) * (1 - u))),
    rotate: us.map((u) => round(p.bank * Math.sin(2 * Math.PI * u) * (1 - u) + rest * u ** 2)),
    times: us.map((u, i) => (i === 0 ? 0 : i === SAMPLES - 1 ? 1 : round(silkTime(u) * 100) / 100)),
    duration: p.duration,
  }
}
