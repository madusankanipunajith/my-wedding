import { describe, expect, it } from 'vitest'
import { DWELL_MS, isRunning, nearestIndex, nextIndex, startsFreshCountdown, type Holds } from './slideshow'

const free: Holds = {
  count: 4,
  reduced: false,
  paused: false,
  touching: false,
  focused: false,
  inView: true,
  tabVisible: true,
}

describe('nearestIndex', () => {
  it('settles on the card closest to the scroll position', () => {
    expect(nearestIndex([0, 300, 600], 290)).toBe(1)
  })

  it('picks the first card at the start and the last when it cannot reach the edge', () => {
    expect(nearestIndex([0, 300, 600], 0)).toBe(0)
    expect(nearestIndex([0, 300, 600], 555)).toBe(2)
  })
})

describe('nextIndex', () => {
  it('moves to the next card', () => {
    expect(nextIndex(1, 4)).toBe(2)
  })

  it('loops from the last card to the first', () => {
    expect(nextIndex(3, 4)).toBe(0)
  })
})

describe('isRunning', () => {
  it('runs when every hold is clear', () => {
    expect(isRunning(free)).toBe(true)
  })

  it.each([
    ['touching', { touching: true }],
    ['focused', { focused: true }],
    ['less than half in view', { inView: false }],
    ['tab hidden', { tabVisible: false }],
    ['paused', { paused: true }],
    ['reduced motion', { reduced: true }],
    ['one wish', { count: 1 }],
    ['no wishes', { count: 0 }],
  ] satisfies [string, Partial<Holds>][])('is held while %s', (_, hold) => {
    expect(isRunning({ ...free, ...hold })).toBe(false)
  })

  it('runs again once a hold ends', () => {
    const held = { ...free, touching: true }
    expect(isRunning(held)).toBe(false)
    expect(isRunning({ ...held, touching: false })).toBe(true)
  })
})

describe('startsFreshCountdown', () => {
  it('starts fresh when a hold ends', () => {
    const held = { ...free, touching: true }
    expect(startsFreshCountdown(isRunning(held), isRunning({ ...held, touching: false }))).toBe(true)
  })

  it('starts fresh when play is pressed', () => {
    const paused = { ...free, paused: true }
    expect(startsFreshCountdown(isRunning(paused), isRunning({ ...paused, paused: false }))).toBe(true)
  })

  it('does not start fresh when a hold begins or nothing changes', () => {
    expect(startsFreshCountdown(true, isRunning({ ...free, touching: true }))).toBe(false)
    expect(startsFreshCountdown(true, true)).toBe(false)
  })
})

it('dwells five seconds per card', () => {
  expect(DWELL_MS).toBe(5000)
})
