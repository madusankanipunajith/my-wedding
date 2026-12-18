/**
 * Everything the couple supplies lives here. `null` means "not supplied yet":
 * the UI shows `placeholder(...)` in its place, never invented text.
 */
export interface Person {
  name: string
  fullName: string | null
  parents: string | null
}

export interface Venue {
  name: string
  /** Shown under the date in the hero, e.g. "Kandy". */
  town: string
  address: string
  mapsUrl: string
}

export interface SiteContent {
  groom: Person
  bride: Person
  /** Display text, e.g. "15 March 2027". */
  rsvpDeadline: string | null
  /** ISO 8601 with offset, e.g. "2027-04-10T09:30:00+05:30". */
  weddingDateTime: string | null
  venue: Venue | null
  dressCode: string | null
}

export const content: SiteContent = {
  groom: { name: 'Madhusanka', fullName: null, parents: null },
  bride: { name: 'Madhumadhavi', fullName: null, parents: null },
  rsvpDeadline: null,
  weddingDateTime: null,
  venue: null,
  dressCode: null,
}

export function placeholder(what: string): string {
  return `${what} to be announced`
}
