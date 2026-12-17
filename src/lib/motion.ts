import type { Transition } from 'motion/react'

/** Motion tokens from docs/DESIGN.md, in seconds for Motion. */
export const ease = {
  outSoft: [0.22, 1, 0.36, 1],
  inOutSilk: [0.65, 0, 0.35, 1],
} as const satisfies Record<string, [number, number, number, number]>

export const duration = {
  fast: 0.2,
  base: 0.7,
  slow: 1.1,
} as const

export const stagger = 0.08
export const revealDistance = 24

export const reveal: Transition = { duration: duration.base, ease: ease.outSoft }
