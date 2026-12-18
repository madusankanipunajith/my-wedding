/**
 * Everything the couple supplies lives here. `null` means "not supplied yet":
 * the UI shows `placeholder(...)` in its place.
 *
 * SAMPLE VALUES: the date, deadline, parents and dress code below are fictional stand-ins
 * that are live on the public site. Replace them with the couple's details. The venue is real.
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
  /** Background music, requested only after the guest taps the intro gate. Loops, so it must loop cleanly. */
  music: string
}

export const content: SiteContent = {
  groom: { name: 'Madhusanka', fullName: null, parents: 'Mr. Sunil Perera and Mrs. Kamala Perera' },
  bride: { name: 'Madhumadhavi', fullName: null, parents: 'Mr. Ananda Silva and Mrs. Nirmala Silva' },
  rsvpDeadline: '15 March 2027',
  weddingDateTime: '2027-04-10T09:30:00+05:30',
  venue: {
    name: 'Avenra Gardens',
    town: 'Negombo',
    address: 'Negombo, Sri Lanka',
    mapsUrl: 'https://www.google.com/maps/place/avenra+gardens/data=!4m2!3m1!1s0x3ae2eec1cf287c89:0xe14018d2425ce2f2',
  },
  dressCode: 'Pastel traditional',
  // Generated placeholder (`npm run music`) until the couple supplies a licensed track.
  music: '/audio/placeholder-chime.wav',
}

export function placeholder(what: string): string {
  return `${what} to be announced`
}
