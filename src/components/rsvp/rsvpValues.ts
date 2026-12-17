import { LIMITS, type Side } from '../../lib/rsvp'

/** What the guest has typed, kept outside the form so it survives errors and the thank-you view. */
export interface RsvpValues {
  fullName: string
  phone: string
  attending: 'yes' | 'no' | null
  guestCount: number
  side: Side | null
  wish: string
  website: string
}

export const emptyRsvp: RsvpValues = {
  fullName: '',
  phone: '',
  attending: null,
  guestCount: LIMITS.guestsMin,
  side: null,
  wish: '',
  website: '',
}
