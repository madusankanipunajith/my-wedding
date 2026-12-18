import { beforeEach, describe, expect, it, vi } from 'vitest'

type HeroReveal = typeof import('./heroReveal')
let reveal: HeroReveal

beforeEach(async () => {
  vi.resetModules()
  reveal = await import('./heroReveal')
})

describe('startHeroReveal', () => {
  it('has not started before anything calls it', () => {
    expect(reveal.heroRevealStarted()).toBe(false)
  })

  it('starts the reveal exactly once, however many times it is called', () => {
    const listener = vi.fn()
    reveal.subscribeHeroReveal(listener)
    reveal.startHeroReveal()
    reveal.startHeroReveal()
    reveal.startHeroReveal() // the page-load call arriving after an earlier trigger
    expect(listener).toHaveBeenCalledTimes(1)
    expect(reveal.heroRevealStarted()).toBe(true)
  })

  it('stops notifying a listener once it unsubscribes', () => {
    const listener = vi.fn()
    const unsubscribe = reveal.subscribeHeroReveal(listener)
    unsubscribe()
    reveal.startHeroReveal()
    expect(listener).not.toHaveBeenCalled()
    expect(reveal.heroRevealStarted()).toBe(true)
  })
})
