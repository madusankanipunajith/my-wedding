import { describe, expect, it } from 'vitest'
import { shownSections } from './sections.js'

const photo = { src: '/photos/gallery-1.webp', alt: 'A photo', shape: 'tall' as const }

describe('shownSections', () => {
  it('omits Gallery while there are no photos', () => {
    expect(shownSections({ gallery: [] }).map((s) => s.label)).toEqual([
      'Couple',
      'Story',
      'Details',
      'RSVP',
      'Wishes',
    ])
  })

  it('lists Gallery between Details and RSVP when photos exist', () => {
    const sections = shownSections({ gallery: Array(6).fill(photo) })
    expect(sections.map((s) => s.id)).toEqual(['couple', 'story', 'details', 'gallery', 'rsvp', 'wishes'])
  })

  it('never links to /admin', () => {
    expect(shownSections({ gallery: [photo] }).some((s) => s.id.includes('admin'))).toBe(false)
  })
})
