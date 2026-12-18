import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Music = typeof import('./music')
let music: Music
let log: string[]
let audios: FakeAudio[]
let contexts: FakeContext[]
let playResult: () => Promise<void>

class FakeAudio extends EventTarget {
  loop = false
  src = ''
  play = vi.fn(() => {
    log.push(`play ${this.src}`)
    return playResult()
  })
  pause = vi.fn(() => log.push('pause'))
  constructor() {
    super()
    audios.push(this)
  }
}

class FakeParam {
  value = 1
  setValueAtTime = vi.fn((value: number, time: number) => {
    log.push(`gain ${value} at ${time}`)
    this.value = value
  })
  linearRampToValueAtTime = vi.fn((value: number, time: number) => log.push(`ramp to ${value} by ${time}`))
  cancelScheduledValues = vi.fn()
}

class FakeContext {
  currentTime = 5
  state = 'running'
  destination = {}
  gainNode = { gain: new FakeParam(), connect: vi.fn((node: unknown) => node) }
  createGain = vi.fn(() => this.gainNode)
  createMediaElementSource = vi.fn(() => ({ connect: vi.fn((node: unknown) => node) }))
  resume = vi.fn(() => {
    log.push('resume')
    return Promise.resolve()
  })
  constructor() {
    contexts.push(this)
  }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

beforeEach(async () => {
  log = []
  audios = []
  contexts = []
  playResult = () => Promise.resolve()
  vi.stubGlobal('Audio', FakeAudio)
  vi.stubGlobal('AudioContext', FakeContext)
  vi.resetModules()
  music = await import('./music')
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('startMusic', () => {
  it('is idle and silent until the tap', () => {
    expect(music.musicState()).toBe('idle')
    expect(audios).toHaveLength(0)
  })

  it('loops, sets the gain to 0 before play(), and only then requests the file', () => {
    music.startMusic('/audio/x.wav')
    expect(audios[0].loop).toBe(true)
    expect(log).toEqual(['gain 0 at 5', 'play /audio/x.wav'])
  })

  it('fades 0 → 0.6 over 2 s once the element is playing', async () => {
    music.startMusic('/audio/x.wav')
    await flush()
    expect(music.musicState()).toBe('idle')
    audios[0].dispatchEvent(new Event('playing'))
    expect(music.musicState()).toBe('playing')
    expect(log.slice(-2)).toEqual(['gain 0 at 5', 'ramp to 0.6 by 7'])
    expect(music.musicGain()).toBe(0)
  })

  it('ignores a second call: one Audio, one source node', () => {
    music.startMusic('/audio/x.wav')
    music.startMusic('/audio/x.wav')
    expect(audios).toHaveLength(1)
    expect(contexts).toHaveLength(1)
    expect(contexts[0].createMediaElementSource).toHaveBeenCalledTimes(1)
    expect(audios[0].play).toHaveBeenCalledTimes(1)
  })

  it('fails when play() rejects', async () => {
    playResult = () => Promise.reject(new DOMException('blocked', 'NotAllowedError'))
    music.startMusic('/audio/x.wav')
    await flush()
    expect(music.musicState()).toBe('failed')
  })

  it('fails on an error event, even after it started playing', () => {
    music.startMusic('/audio/x.wav')
    audios[0].dispatchEvent(new Event('playing'))
    audios[0].dispatchEvent(new Event('error'))
    expect(music.musicState()).toBe('failed')
  })

  it('notifies subscribers of each change', () => {
    const listener = vi.fn()
    music.subscribeMusic(listener)
    music.startMusic('/audio/x.wav')
    audios[0].dispatchEvent(new Event('playing'))
    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe('toggleMusic', () => {
  it('does nothing before the music starts', () => {
    music.toggleMusic()
    expect(music.musicState()).toBe('idle')
  })

  it('mutes by pausing, then plays again after resuming the context', async () => {
    music.startMusic('/audio/x.wav')
    audios[0].dispatchEvent(new Event('playing'))
    log.length = 0

    music.toggleMusic()
    expect(music.musicState()).toBe('muted')
    expect(log).toEqual(['pause'])

    music.toggleMusic()
    expect(music.musicState()).toBe('playing')
    expect(log).toEqual(['pause', 'resume', 'play /audio/x.wav'])

    audios[0].dispatchEvent(new Event('playing'))
    expect(log.filter((entry) => entry.startsWith('ramp'))).toHaveLength(0)
    await flush()
    expect(music.musicState()).toBe('playing')
  })
})
