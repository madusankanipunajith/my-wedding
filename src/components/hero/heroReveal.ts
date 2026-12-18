import { useSyncExternalStore } from 'react'

/**
 * The single trigger for the hero reveal. Only the intro calls it (450 ms into the clouds parting,
 * or as it fades out on skip and reduced motion), never the page load. Only the first call starts it.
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
