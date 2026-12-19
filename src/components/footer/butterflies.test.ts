import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Footer } from '../Footer'
import { Butterflies } from './Butterflies'
import { BUTTERFLIES, HOVER_Y, LANDING, flight, flightSeconds, phases } from './butterflyFlight'

const vw = (x: string) => {
  expect(x).toMatch(/^-?\d+(\.\d+)?vw$/)
  return parseFloat(x)
}

const SIDES = ['left', 'right'] as const
/** Index of the hover point: the last flight sample. */
const HOVER = 8

describe('flight', () => {
  it.each([
    ['left', 4.5],
    ['right', 5],
  ] as const)('%s reaches the hover point at %ss, then hovers and touches down', (side, seconds) => {
    const f = flight(side)
    expect(flightSeconds(side)).toBe(seconds)
    expect(f.duration).toBeCloseTo(seconds + 0.8 + 0.4, 5)
    expect(f.times[HOVER] * f.duration).toBeCloseTo(seconds, 1)
  })

  it('starts off-screen on its own side', () => {
    expect(vw(flight('left').x[0])).toBeLessThanOrEqual(-55)
    expect(vw(flight('right').x[0])).toBeGreaterThanOrEqual(55)
  })

  it.each(SIDES)('%s ends exactly on the landing spot with the resting tilt', (side) => {
    const f = flight(side)
    expect(vw(f.x.at(-1)!)).toBe(0)
    expect(f.y.at(-1)).toBe(0)
    expect(f.rotate.at(-1)).toBe(BUTTERFLIES.find((b) => b.side === side)!.rest)
  })

  it.each(SIDES)('%s curves away from the straight line', (side) => {
    const f = flight(side)
    const [x0, y0] = [vw(f.x[0]), f.y[0]]
    const offLine = f.x.slice(1, HOVER).some((x, i) => Math.abs(f.y[i + 1] - y0 * (vw(x) / x0)) > 10)
    expect(offLine).toBe(true)
  })

  it.each(SIDES)('%s hovers within 12 px above the spot for 0.8 s, then touches down over 0.4 s', (side) => {
    const f = flight(side)
    expect(f.y[HOVER]).toBe(HOVER_Y)
    const hover = f.y.slice(HOVER, -1)
    hover.forEach((y) => expect(y).toBeLessThan(0))
    hover.forEach((y) => expect(y).toBeGreaterThanOrEqual(-12))
    f.x.slice(HOVER).forEach((x) => expect(vw(x)).toBe(0))
    const t = (i: number) => f.times.at(i)! * f.duration
    expect(t(-2) - t(HOVER)).toBeCloseTo(LANDING.hover, 1)
    expect(t(-1) - t(-2)).toBeCloseTo(LANDING.touchDown, 1)
  })

  it.each(SIDES)('%s spreads the silk ease over the flight and slows towards the seal', (side) => {
    const { times, x, y, rotate, ease } = flight(side)
    expect([times.length, y.length, rotate.length]).toEqual([x.length, x.length, x.length])
    expect(ease).toHaveLength(x.length - 1)
    expect(ease.slice(0, HOVER).every((e) => e === 'linear')).toBe(true)
    expect(times[0]).toBe(0)
    expect(times.at(-1)).toBe(1)
    times.slice(1).forEach((t, i) => expect(t).toBeGreaterThan(times[i]))
    // ease-in-out: the first and last eighths of the flight take far longer than the middle ones.
    const middle = times[HOVER / 2] - times[HOVER / 2 - 1]
    expect(times[1] - times[0]).toBeGreaterThan(2 * middle)
    expect(times[HOVER] - times[HOVER - 1]).toBeGreaterThan(2 * middle)
  })
})

describe('phases', () => {
  it.each(SIDES)('%s beats, hovers, folds, flutters once and rests', (side) => {
    const s = flightSeconds(side) * 1000
    expect(phases(side)).toEqual([
      { phase: 'beating', at: 0 },
      { phase: 'hovering', at: s },
      { phase: 'folding', at: s + 1200 },
      { phase: 'flutter', at: s + 1200 + 800 + 1200 },
      { phase: 'resting', at: s + 1200 + 800 + 1200 + 700 },
    ])
  })
})

const render = (reduced: boolean) =>
  renderToStaticMarkup(
    createElement(Butterflies, { footerRef: { current: null }, reduced, children: createElement('img', { src: '/seal.svg' }) }),
  )

/** Each butterfly's markup, from its outer span to the next one (or the end). */
const butterflies = (html: string) =>
  html
    .split('<span aria-hidden="true"')
    .slice(1)
    .map((b) => `<span aria-hidden="true"${b}`)

const wings = (b: string) => [...b.matchAll(/<span class="([^"]*)" style="([^"]*)"><svg viewBox="([^"]+)"/g)]

describe('markup', () => {
  it.each([false, true])('renders two hidden, untappable butterflies around the seal (reduced: %s)', (reduced) => {
    const html = render(reduced)
    expect(html).toContain('<img src="/seal.svg"/>')
    const both = butterflies(html)
    expect(both).toHaveLength(2)
    both.forEach((b) => expect(b).toContain('pointer-events-none'))
    expect(both[0]).toContain('width:22px')
    expect(both[1]).toContain('width:18px')
  })

  it('hinges each wing at the body inside a perspective parent and swings it with rotateY', () => {
    for (const b of butterflies(render(false))) {
      expect(b).toMatch(/<span class="[^"]*perspective-\[60px\]/)
      expect(b).not.toContain('transform-3d')
      const [left, right] = wings(b)
      expect(wings(b)).toHaveLength(2)
      expect(left[1]).toContain('origin-right')
      expect(left[3]).toBe('0 0 12 20')
      expect(left[2]).toContain('--wing-dir:1')
      expect(right[1]).toContain('origin-left')
      expect(right[3]).toBe('12 0 12 20')
      expect(right[2]).toContain('--wing-dir:-1')
      for (const w of [left, right]) expect(w[2]).toContain('transform:rotateY(')
      expect(b).not.toMatch(/scale:/)
    }
  })

  it('shades the wings wax-light to highlight-soft with a gradient per butterfly', () => {
    const html = render(false)
    const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(ids).size).toBe(2)
    for (const b of butterflies(html)) {
      expect(b).toMatch(/<stop offset="0" stop-color="var\(--color-wax-light\)"/)
      expect(b).toMatch(/<stop offset="1" stop-color="var\(--color-highlight-soft\)"/)
      const id = b.match(/<linearGradient id="([^"]+)"/)![1]
      expect(b.match(new RegExp(`fill="url\\(#${id}\\)"`, 'g'))).toHaveLength(4)
    }
  })

  it('draws the body and antennae in accent-ink', () => {
    for (const b of butterflies(render(false))) {
      expect(b).toMatch(/<rect [^>]*fill="var\(--color-accent-ink\)"/)
      expect(b).toMatch(/<path [^>]*stroke="var\(--color-accent-ink\)"/)
    }
  })

  it('waits invisible at the first keyframe with open, still wings before the trigger', () => {
    const [left, right] = butterflies(render(false))
    // Motion server-renders a zero starting opacity as 0.001.
    const invisible = /opacity:0(\.001)?;/
    expect(left).toMatch(invisible)
    expect(left).toContain(`translateX(${flight('left').x[0]})`)
    expect(right).toMatch(invisible)
    expect(right).toContain(`translateX(${flight('right').x[0]})`)
    for (const b of [left, right]) {
      expect(b).not.toContain('animate-wing')
      expect(b.match(/transform:rotateY\(0deg\)/g)).toHaveLength(2)
    }
  })

  it('rests on the landing spot with wings folded upright under reduced motion', () => {
    for (const [i, b] of butterflies(render(true)).entries()) {
      expect(b).toContain('opacity:1')
      expect(b).not.toMatch(/translateX\((?!0)/)
      expect(b).toContain(`rotate(${BUTTERFLIES[i].rest}deg)`)
      expect(b).toContain('transform:rotateY(80deg)')
      expect(b).toContain('transform:rotateY(-80deg)')
      expect(b).not.toContain('transition')
      expect(b).not.toContain('animate-wing')
    }
  })
})

describe('footer seal', () => {
  it('keeps the 76 px seal and clips the off-screen starts sideways', () => {
    const html = renderToStaticMarkup(createElement(Footer, { site: { gallery: [] } }))
    expect(html).toContain('overflow-x-clip')
    expect(html).toMatch(/<img src="\/brand\/seal-mm.svg" alt="" width="76" height="76" class="mx-auto block size-\[76px\]/)
    expect(butterflies(html)).toHaveLength(2)
  })
})
