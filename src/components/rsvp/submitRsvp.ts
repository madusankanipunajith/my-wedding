import type { RsvpField } from '../../lib/rsvp'

export interface RsvpPayload {
  fullName: string
  phone: string
  attending: boolean
  guestCount: number
  side: 'bride' | 'groom'
  wish: string
  website: string
}

export type SubmitOutcome =
  | { kind: 'accepted' }
  | { kind: 'field'; field: RsvpField; message: string }
  | { kind: 'rateLimited' }
  | { kind: 'failed' }

const FIELDS: readonly RsvpField[] = ['fullName', 'phone', 'attending', 'guestCount', 'side', 'wish']

export async function submitRsvp(payload: RsvpPayload): Promise<SubmitOutcome> {
  let response: Response
  try {
    response = await fetch('/api/rsvp', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20_000),
    })
  } catch {
    return { kind: 'failed' }
  }

  if (response.ok) return { kind: 'accepted' }
  if (response.status === 429) return { kind: 'rateLimited' }
  if (response.status === 400) {
    const data: unknown = await response.json().catch(() => null)
    if (typeof data === 'object' && data !== null) {
      const { field, error } = data as { field?: unknown; error?: unknown }
      if (FIELDS.includes(field as RsvpField) && typeof error === 'string') {
        return { kind: 'field', field: field as RsvpField, message: error }
      }
    }
  }
  return { kind: 'failed' }
}
