import type { SiteContent } from '../content.js'

export interface ShownSection {
  id: string
  label: string
}

/** The sections the nav and footer link to, in page order. Never `/admin`. */
export function shownSections(site: Pick<SiteContent, 'gallery'>): ShownSection[] {
  return [
    { id: 'couple', label: 'Couple' },
    { id: 'story', label: 'Story' },
    { id: 'details', label: 'Details' },
    ...(site.gallery.length ? [{ id: 'gallery', label: 'Gallery' }] : []),
    { id: 'rsvp', label: 'RSVP' },
    { id: 'wishes', label: 'Wishes' },
  ]
}
