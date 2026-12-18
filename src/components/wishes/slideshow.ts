/** How long a card stays at the start edge before the row moves on. */
export const DWELL_MS = 5000

export type Holds = {
  count: number
  reduced: boolean
  paused: boolean
  touching: boolean
  focused: boolean
  inView: boolean
  tabVisible: boolean
}

/** Index of the card whose offset is closest to the row's scroll position. */
export function nearestIndex(offsets: readonly number[], scrollLeft: number): number {
  let best = 0
  offsets.forEach((offset, i) => {
    if (Math.abs(offset - scrollLeft) < Math.abs(offsets[best] - scrollLeft)) best = i
  })
  return best
}

/** The card after `i`, looping back to the first after the last. */
export function nextIndex(i: number, count: number): number {
  return count > 0 ? (i + 1) % count : 0
}

/** Every release (a hold ends, play is pressed) starts a fresh countdown with an empty pill. */
export function startsFreshCountdown(wasRunning: boolean, running: boolean): boolean {
  return !wasRunning && running
}

/** The countdown runs only when nothing holds it (WCAG 2.2.2). */
export function isRunning(h: Holds): boolean {
  return h.count >= 2 && !h.reduced && !h.paused && !h.touching && !h.focused && h.inView && h.tabVisible
}
