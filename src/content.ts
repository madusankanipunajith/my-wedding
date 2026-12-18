/**
 * Everything the couple supplies lives here. `null` means "not supplied yet":
 * the UI shows `placeholder(...)` in its place.
 *
 * SAMPLE VALUES: the date, deadline, parents, schedule and dress code below are fictional stand-ins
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

export interface ScheduleItem {
  /** 24-hour Sri Lanka time, "HH:MM". The last item's time ends the calendar event. */
  time: string
  event: string
  note?: string
}

export interface Milestone {
  /** Shown above the title, e.g. "2019"; null for none. */
  date: string | null
  title: string
  text: string
  photo: string | null
}

export interface GalleryPhoto {
  src: string
  alt: string
  shape: 'tall' | 'square'
}

export interface SiteContent {
  groom: Person
  bride: Person
  /** Display text, e.g. "15 March 2027". */
  rsvpDeadline: string | null
  /** ISO 8601 with offset, e.g. "2027-04-10T09:30:00+05:30". */
  weddingDateTime: string | null
  venue: Venue | null
  schedule: ScheduleItem[] | null
  /** Null shows the four template milestones from `src/lib/story.ts`. */
  milestones: Milestone[] | null
  /** An empty list hides the gallery section and its links. */
  gallery: GalleryPhoto[]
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
  schedule: [
    { time: '09:30', event: 'Arrival & welcome' },
    { time: '10:15', event: 'Poruwa ceremony' },
    { time: '12:30', event: 'Lunch' },
    { time: '16:30', event: 'Going-away' },
  ],
  milestones: null,
  // Placeholder crops made by `npm run photos` until the couple supplies their own.
  gallery: [
    { src: '/photos/gallery-1.webp', alt: 'The couple embracing in a garden at sunset', shape: 'tall' },
    { src: '/photos/gallery-2.webp', alt: 'The couple touching foreheads at golden hour', shape: 'square' },
    { src: '/photos/gallery-3.webp', alt: 'The couple smiling together in wedding clothes', shape: 'tall' },
    { src: '/photos/gallery-4.webp', alt: 'The couple dancing, the bride en pointe', shape: 'square' },
    { src: '/photos/gallery-5.webp', alt: 'The couple holding hands in the evening light', shape: 'tall' },
    { src: '/photos/gallery-6.webp', alt: 'A close portrait of the smiling couple', shape: 'square' },
  ],
  dressCode: 'Pastel traditional',
  // Generated placeholder (`npm run music`) until the couple supplies a licensed track.
  music: '/audio/placeholder-chime.wav',
}

export function placeholder(what: string): string {
  return `${what} to be announced`
}
