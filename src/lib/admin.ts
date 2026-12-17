import type { Side } from './rsvp.js'

/** One RSVP as `GET /api/admin/rsvps` returns it. Times are ISO 8601 strings. */
export interface AdminRsvp {
  id: number
  fullName: string
  phone: string
  attending: boolean
  guestCount: number
  side: Side
  wish: string | null
  wishApproved: boolean
  createdAt: string
  updatedAt: string
}

export interface AdminTotals {
  families: number
  guests: number
  bride: number
  groom: number
}

export interface AdminRsvpsBody {
  rsvps: AdminRsvp[]
  totals: AdminTotals
}

export const ADMIN_PASSWORD_HEADER = 'x-admin-password'
