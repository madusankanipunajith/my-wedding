import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Footer } from '../Footer'
import { Butterflies } from './Butterflies'
import { BUTTERFLIES, flight } from './butterflyFlight'

const vw = (x: string) => {
  expect(x).toMatch(/^-?\d+(\.\d+)?vw$/)
  return parseFloat(x)
}

describe('flight', () => {
  it.each([
    ['left', 2.4],
    ['right', 2.8],
  ] as const)('%s lasts %ss', (side, seconds) => {
    expect(flight(side).duration).toBe(seconds)
  })

  it('starts off-screen on its own side', () => {
    expect(vw(flight('left').x[0])).toBeLessThanOrEqual(-55)
    expect(vw(flight('right').x[0])).toBeGreaterThanOrEqual(55)
  })

  it.each(['left', 'right'] as const)('%s ends exactly on the landing spot', (side) => {
    const f = flight(side)
    expect(vw(f.x.at(-1)!)).toBe(0)
    expect(f.y.at(-1)).toBe(0)
    expect(f.rotate.at(-1)).toBe(BUTTERFLIES.find((b) => b.side === side)!.rest)
  })

  it.each(['left', 'right'] as const)('%s curves away from the straight line', (side) => {
    const f = flight(side)
    const [x0, y0] = [vw(f.x[0]), f.y[0]]
    const offLine = f.x.slice(1, -1).some((x, i) => Math.abs(f.y[i + 1] - y0 * (vw(x) / x0)) > 10)
    expect(offLine).toBe(true)
  })

  it.each(['left', 'right'] as const)('%s spreads the silk ease over the whole path', (side) => {
    const { times, x, y, rotate } = flight(side)
    expect(times).toHaveLength(x.length)
    expect([y.length, rotate.length]).toEqual([x.length, x.length])
    expect(times[0]).toBe(0)
    expect(times.at(-1)).toBe(1)
    times.slice(1).forEach((t, i) => expect(t).toBeGreaterThan(times[i]))
    // ease-in-out: the first and last eighths of the path take far longer than the middle ones.
    const mid = Math.floor(times.length / 2)
    expect(times[1] - times[0]).toBeGreaterThan(2 * (times[mid] - times[mid - 1]))
    expect(times.at(-1)! - times.at(-2)!).toBeGreaterThan(2 * (times[mid] - times[mid - 1]))
  })
})

const render = (reduced: boolean) =>
  renderToStaticMarkup(
    createElement(Butterflies, { footerRef: { current: null }, reduced, children: createElement('img', { src: '/seal.svg' }) }),
  )

const butterflies = (html: string) => [...html.matchAll(/<span aria-hidden="true"[^>]*>.*?<\/span>/g)].map((m) => m[0])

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

  it('waits invisible at the first keyframe before the trigger', () => {
    const [left, right] = butterflies(render(false))
    // Motion server-renders a zero starting opacity as 0.001.
    const invisible = /opacity:0(\.001)?;/
    expect(left).toMatch(invisible)
    expect(left).toContain(`translateX(${flight('left').x[0]})`)
    expect(right).toMatch(invisible)
    expect(right).toContain(`translateX(${flight('right').x[0]})`)
    expect(left).not.toContain('animate-wing-beat')
  })

  it('rests on the landing spot with folded wings under reduced motion', () => {
    for (const [i, b] of butterflies(render(true)).entries()) {
      expect(b).toContain('opacity:1')
      expect(b).not.toMatch(/translateX\((?!0)/)
      expect(b).toContain(`rotate(${BUTTERFLIES[i].rest}deg)`)
      expect(b.match(/scale:0\.3 1/g)).toHaveLength(2)
      expect(b).not.toContain('transition')
      expect(b).not.toContain('animate-wing-beat')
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
