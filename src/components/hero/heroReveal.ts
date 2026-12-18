import { useSyncExternalStore } from 'react'

/**
 * The single trigger for the hero reveal. The page calls it on load today; the intro's cloud
 * reveal will call it instead. Only the first call starts the reveal.
 */
let started = false
const listeners = new Set<() => void>()

export function startHeroReveal(): void {
  if (started) return
  started = true
  listeners.forEach((listener) => listener())
}

export function heroRevealStarted(): boolean {
  return started
}

export function subscribeHeroReveal(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useHeroRevealStarted(): boolean {
  return useSyncExternalStore(subscribeHeroReveal, heroRevealStarted, heroRevealStarted)
}
