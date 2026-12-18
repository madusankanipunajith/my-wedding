import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { GalleryPhoto } from '../content'
import { CoupleSection } from './couple/CoupleSection'
import { Footer } from './Footer'
import { Nav } from './Nav'
import { SectionTitle } from './Section'

const groom = { name: 'Madhusanka', fullName: null, parents: null }
const bride = { name: 'Madhumadhavi', fullName: null, parents: null }

function couple(groomParents: string | null, brideParents: string | null) {
  return renderToStaticMarkup(
    createElement(CoupleSection, {
      site: { groom: { ...groom, parents: groomParents }, bride: { ...bride, parents: brideParents } },
    }),
  )
}

describe('couple parents', () => {
  it('shows "Beloved son of" under the groom only when only his parents are supplied', () => {
    const html = couple('Mr. Sunil Perera and Mrs. Kamala Perera', null)
    expect(html).toContain('Beloved son of Mr. Sunil Perera and Mrs. Kamala Perera')
    expect(html).not.toContain('Beloved daughter')
    expect(html.indexOf('Beloved son')).toBeGreaterThan(html.indexOf('Madhusanka</h3>'))
    expect(html.indexOf('Beloved son')).toBeLessThan(html.indexOf('Madhumadhavi</h3>'))
  })

  it('shows both lines when both are supplied', () => {
    const html = couple('Mr. A', 'Mrs. B')
    expect(html).toContain('Beloved son of Mr. A')
    expect(html).toContain('Beloved daughter of Mrs. B')
  })

  it('leaves the lines out while no parents are supplied', () => {
    expect(couple(null, '  ')).not.toContain('Beloved')
  })

  it('opens with the title and puts the seal between the names', () => {
    const html = couple(null, null)
    expect(html).toContain('The Couple')
    expect(html).toContain('Two names, one beginning')
    const seal = html.indexOf('<img src="/brand/seal-mm.svg"')
    expect(seal).toBeGreaterThan(html.indexOf('Madhusanka</h3>'))
    expect(seal).toBeLessThan(html.indexOf('Madhumadhavi</h3>'))
  })
})

const photos: GalleryPhoto[] = Array.from({ length: 6 }, (_, i) => ({
  src: `/photos/gallery-${i + 1}.webp`,
  alt: `Photo ${i + 1}`,
  shape: i % 2 ? 'square' : 'tall',
}))

const links = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map((m) => m[1])

describe.each([
  ['nav', Nav],
  ['footer', Footer],
])('%s links', (_, component) => {
  it('include Gallery when there are photos', () => {
    const html = renderToStaticMarkup(createElement(component, { site: { gallery: photos } }))
    expect(links(html).filter((href) => href !== '#top')).toEqual([
      '#couple',
      '#story',
      '#details',
      '#gallery',
      '#rsvp',
      '#wishes',
    ])
  })

  it('omit Gallery without photos', () => {
    const html = renderToStaticMarkup(createElement(component, { site: { gallery: [] } }))
    expect(links(html).filter((href) => href !== '#top')).toEqual(['#couple', '#story', '#details', '#rsvp', '#wishes'])
    expect(html).not.toContain('Gallery')
  })

  it('never link to /admin', () => {
    expect(renderToStaticMarkup(createElement(component, { site: { gallery: photos } }))).not.toContain('/admin')
  })
})

describe('section title honey drop', () => {
  it('sits under the subtitle as a hidden, out-of-flow 7 × 9 px gold drop', () => {
    const html = renderToStaticMarkup(createElement(SectionTitle, { script: 'Wishes', subtitle: 'Love from our people' }))
    const drop = html.match(/<span[^>]*data-honey-drop[^>]*>/)?.[0] ?? ''
    expect(drop).toContain('aria-hidden="true"')
    expect(drop).toMatch(/\babsolute\b/)
    expect(drop).toContain('pointer-events-none')
    expect(drop).toContain('h-[9px] w-[7px]')
    expect(drop).toMatch(/(^|\s|")bg-accent(\s|")/)
    expect(drop).toContain('rounded-[50%_50%_50%_50%/60%_60%_40%_40%]')
    expect(html.indexOf('data-honey-drop')).toBeGreaterThan(html.indexOf('Love from our people'))
  })
})

describe('footer', () => {
  it('shows the copyright and credit lines', () => {
    const html = renderToStaticMarkup(createElement(Footer, { site: { gallery: [] } }))
    expect(html).toContain('© 2026 Madhusanka &amp; Madhumadhavi')
    expect(html).toContain('Designed and developed by Madhusanka Nipunajith')
  })
})
