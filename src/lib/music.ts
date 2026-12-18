import { useSyncExternalStore } from 'react'

/**
 * The background music. `startMusic` must be called synchronously inside the guest's tap: iOS and
 * Android only allow sound that starts in the same task as the gesture. Volume runs through a Web
 * Audio gain node because iOS ignores `audio.volume`.
 */
export type MusicState = 'idle' | 'playing' | 'muted' | 'failed'

const TARGET_GAIN = 0.6
const FADE_SECONDS = 2

let state: MusicState = 'idle'
let audio: HTMLAudioElement | null = null
let ctx: AudioContext | null = null
let gain: GainNode | null = null
let fadedIn = false
const listeners = new Set<() => void>()

declare global {
  interface Navigator {
    /** Safari 17+. `playback` keeps Web Audio sounding with the silent switch on. */
    audioSession?: { type: string }
  }
  interface Window {
    webkitAudioContext?: typeof AudioContext
    /** For checking the fade from the console. */
    musicGain?: () => number
  }
}

function setState(next: MusicState): void {
  if (state === next) return
  state = next
  listeners.forEach((listener) => listener())
}

function fail(): void {
  setState('failed')
}

function onPlaying(): void {
  if (fadedIn || state === 'failed') return
  fadedIn = true
  if (ctx && gain) {
    const now = ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(TARGET_GAIN, now + FADE_SECONDS)
  }
  setState('playing')
}

/** Idempotent: only the first call creates the player and requests the file. */
export function startMusic(src: string): void {
  if (audio) return
  try {
    if (globalThis.navigator?.audioSession) globalThis.navigator.audioSession.type = 'playback'
  } catch {
    // Not fatal: only the silent switch is affected.
  }

  audio = new Audio()
  audio.loop = true
  audio.addEventListener('playing', onPlaying)
  audio.addEventListener('error', fail)

  try {
    const Context = globalThis.AudioContext ?? globalThis.window?.webkitAudioContext
    ctx = new Context()
    gain = ctx.createGain()
    ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination)
    gain.gain.value = 0
    gain.gain.setValueAtTime(0, ctx.currentTime)
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  } catch {
    fail()
    return
  }

  audio.src = src
  try {
    audio.play().catch(fail)
  } catch {
    fail()
  }
}

export function toggleMusic(): void {
  if (!audio) return
  if (state === 'playing') {
    audio.pause()
    setState('muted')
  } else if (state === 'muted') {
    ctx?.resume().catch(() => {})
    setState('playing')
    audio.play().catch(fail)
  }
}

export function musicState(): MusicState {
  return state
}

/** The current gain, 0 → 0.6 over the fade. */
export function musicGain(): number {
  return gain?.gain.value ?? 0
}

if (typeof window !== 'undefined') window.musicGain = musicGain

export function subscribeMusic(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useMusicState(): MusicState {
  return useSyncExternalStore(subscribeMusic, musicState, () => 'idle')
}
