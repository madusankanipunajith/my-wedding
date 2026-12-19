import type { Easing } from 'motion/react'
import { ease } from '../../lib/motion'

export type Side = 'left' | 'right'

export interface Flight {
  /** Horizontal offsets from the landing spot, in vw so the start is off-screen at any width. */
  x: string[]
  /** Vertical offsets from the landing spot, in px. */
  y: number[]
  rotate: number[]
  /** Keyframe times (0–1) over the whole path. The flight share spreads `ease.inOutSilk` over its samples. */
  times: number[]
  /** One easing per segment: linear through the flight samples, then the hover bob and the touch-down. */
  ease: Easing[]
  /** Seconds: flight, hover and touch-down. */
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

/** Seconds after the flight ends. */
export const LANDING = { hover: 0.8, touchDown: 0.4, fold: 0.8, flutterDelay: 1.2, flutter: 0.7 } as const

/** Where the flight ends and the hover happens, in px above the landing spot. */
export const HOVER_Y = -8
const HOVER_BOB = -2.5

const PATHS = {
  left: { duration: 4.5, startX: -62, startY: -60, arc: 70, wobble: 14, bank: 10 },
  right: { duration: 5, startX: 62, startY: -40, arc: 55, wobble: -12, bank: -9 },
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
const round3 = (n: number) => Math.round(n * 1000) / 1000

/** Seconds the flight itself takes, up to the hover point. */
export const flightSeconds = (side: Side) => PATHS[side].duration

/**
 * A gentle curving path from off-screen on `side` to a hover point just above the landing spot, a short hover
 * with a small bob, and a soft touch-down on the landing spot (0, 0).
 */
export function flight(side: Side): Flight {
  const p = PATHS[side]
  const rest = BUTTERFLIES.find((b) => b.side === side)!.rest
  const duration = p.duration + LANDING.hover + LANDING.touchDown
  const share = p.duration / duration
  const at = (seconds: number) => round3(seconds / duration)
  const us = Array.from({ length: SAMPLES }, (_, i) => i / (SAMPLES - 1))
  const flightTimes = us.map((u, i) => (i === 0 ? 0 : i === SAMPLES - 1 ? 1 : silkTime(u)))
  return {
    x: [...us.map((u) => `${round(p.startX * (1 - u))}vw`), '0vw', '0vw', '0vw'],
    y: [
      ...us.map((u) =>
        round(
          p.startY * (1 - u) -
            p.arc * Math.sin(Math.PI * u) +
            p.wobble * Math.sin(3 * Math.PI * u) * (1 - u) +
            HOVER_Y * u,
        ),
      ),
      HOVER_Y + HOVER_BOB,
      HOVER_Y,
      0,
    ],
    rotate: [...us.map((u) => round(p.bank * Math.sin(2 * Math.PI * u) * (1 - u) + rest * u ** 2)), rest, rest, rest],
    times: [
      ...flightTimes.map((t) => round3(t * share)),
      at(p.duration + LANDING.hover / 2),
      at(p.duration + LANDING.hover),
      1,
    ],
    ease: [...Array<Easing>(SAMPLES - 1).fill('linear'), ease.inOutSilk, ease.inOutSilk, ease.outSoft],
    duration,
  }
}

export type Phase = 'waiting' | 'beating' | 'hovering' | 'folding' | 'flutter' | 'resting'

/** When each wing phase starts, in ms after the trigger. */
export function phases(side: Side): { phase: Phase; at: number }[] {
  const landed = flightSeconds(side) + LANDING.hover + LANDING.touchDown
  const flutter = landed + LANDING.fold + LANDING.flutterDelay
  const ms = (s: number) => Math.round(s * 1000)
  return [
    { phase: 'beating', at: 0 },
    { phase: 'hovering', at: ms(flightSeconds(side)) },
    { phase: 'folding', at: ms(landed) },
    { phase: 'flutter', at: ms(flutter) },
    { phase: 'resting', at: ms(flutter + LANDING.flutter) },
  ]
}
