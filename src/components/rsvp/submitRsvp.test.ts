import { afterEach, describe, expect, it, vi } from 'vitest'
import { submitRsvp, type RsvpPayload } from './submitRsvp'

const payload: RsvpPayload = {
  fullName: 'Nimal Perera',
  phone: '077 123 4567',
  attending: true,
  guestCount: 2,
  side: 'groom',
  wish: '',
  website: '',
}

function respond(status: number, body: unknown = {}) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body, { status })))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('submitRsvp', () => {
  it.each([201, 200])('REQ-23 / REQ-24: %i is accepted', async (status) => {
    respond(status, { ok: true })
    expect(await submitRsvp(payload)).toEqual({ kind: 'accepted' })
  })

  it('REQ-25: a 400 naming a field is shown beside that field', async () => {
    respond(400, { error: 'Please enter a valid phone number', field: 'phone' })
    expect(await submitRsvp(payload)).toEqual({
      kind: 'field',
      field: 'phone',
      message: 'Please enter a valid phone number',
    })
  })

  it('REQ-27: a 429 is reported as rate limited', async () => {
    respond(429, { error: 'Too many attempts' })
    expect(await submitRsvp(payload)).toEqual({ kind: 'rateLimited' })
  })

  it('REQ-26: a 500 is reported as a failed send', async () => {
    respond(500, { error: 'Something went wrong' })
    expect(await submitRsvp(payload)).toEqual({ kind: 'failed' })
  })

  it('REQ-26: a network error is reported as a failed send', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    expect(await submitRsvp(payload)).toEqual({ kind: 'failed' })
  })

  it('REQ-26: a 400 without a known field is a failed send, not a field error', async () => {
    respond(400, { error: 'Bad', field: 'nonsense' })
    expect(await submitRsvp(payload)).toEqual({ kind: 'failed' })
  })
})
