import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { scrollToCard } from './useWishSlideshow'
import { SwipeRow, WishNav } from './WishesSection'

const wishes = [1, 2, 3, 4].map((n) => ({ name: `Guest ${n}`, wish: `Wish number ${n}` }))

function nav(overrides: Partial<Parameters<typeof WishNav>[0]> = {}) {
  return renderToStaticMarkup(
    createElement(WishNav, {
      count: 4,
      reduced: false,
      active: 0,
      paused: false,
      running: true,
      cycle: 0,
      togglePause: () => {},
      goTo: () => {},
      ...overrides,
    }),
  )
}

describe('pause/play button', () => {
  it('offers pause while playing', () => {
    const html = nav()
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('aria-label="Pause the wishes slideshow"')
  })

  it('offers play, pressed, while paused', () => {
    const html = nav({ paused: true, running: false })
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('aria-label="Play the wishes slideshow"')
  })

  it('is hidden under reduced motion', () => {
    expect(nav({ reduced: true })).not.toContain('slideshow')
  })
})

describe('dots', () => {
  it('names each dot and selects the active wish', () => {
    const html = nav({ active: 2 })
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html).toMatch(/aria-selected="true" aria-label="Wish 3 of 4"/)
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1)
  })
})

describe('SwipeRow', () => {
  it('shows a single wish in the active style with no dots or button', () => {
    const html = renderToStaticMarkup(createElement(SwipeRow, { wishes: wishes.slice(0, 1) }))
    expect(html).toContain('wish-light-on')
    expect(html).not.toContain('role="tablist"')
    expect(html).not.toContain('slideshow')
  })

  it('shows one dot per wish and the pause button for several wishes', () => {
    const html = renderToStaticMarkup(createElement(SwipeRow, { wishes }))
    expect(html.match(/role="tab"/g)).toHaveLength(4)
    expect(html).toContain('Pause the wishes slideshow')
  })
})

describe('scrollToCard (dot jump)', () => {
  const row = (scrollLeft = 0) => ({
    children: [0, 300, 600, 900].map((offsetLeft) => ({ offsetLeft })) as unknown as HTMLCollection,
    scrollLeft,
    scrollTo: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  })

  it('smooth-scrolls the chosen wish to the start edge', () => {
    const r = row()
    scrollToCard(r, 2, false)
    expect(r.scrollTo).toHaveBeenCalledWith({ left: 600, behavior: 'smooth' })
  })

  it('jumps instantly under reduced motion', () => {
    const r = row()
    scrollToCard(r, 2, true)
    expect(r.scrollTo).toHaveBeenCalledWith({ left: 600, behavior: 'auto' })
  })

  it('re-settles without scrolling when the wish is already at the start', () => {
    const r = row(600)
    scrollToCard(r, 2, false)
    expect(r.scrollTo).not.toHaveBeenCalled()
    expect(r.dispatchEvent).toHaveBeenCalled()
  })
})
