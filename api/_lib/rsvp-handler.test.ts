import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Db } from './db.js'
import { RATE_LIMIT_MESSAGE, clientIp, handleRsvp } from './rsvp-handler.js'

const schema = readFileSync(new URL('../../db/schema.sql', import.meta.url), 'utf8')

interface Row {
  id: number
  full_name: string
  phone: string
  attending: boolean
  guest_count: number
  side: string
  wish: string | null
  wish_approved: boolean
  created_at: Date
  updated_at: Date
}

let pg: PGlite
let db: Db
let ipCounter = 0

beforeEach(async () => {
  pg = new PGlite()
  await pg.exec(schema)
  db = {
    query: async <T extends Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await pg.query<T>(text, params)).rows,
  }
})

/** A fresh IP per call keeps the rate limit out of tests that are not about it. */
function submit(body: unknown, ip = `10.0.0.${++ipCounter}`) {
  return handleRsvp(body, ip, { db })
}

async function rows(): Promise<Row[]> {
  return (await pg.query<Row>('SELECT * FROM rsvps ORDER BY id')).rows
}

async function attemptCount(): Promise<number> {
  return (await pg.query<{ n: number }>('SELECT count(*)::int AS n FROM rsvp_attempts')).rows[0].n
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const rsvp = {
  fullName: 'Nimal Perera',
  phone: '077 123 4567',
  attending: true,
  guestCount: 3,
  side: 'bride',
  wish: 'Wishing you every happiness',
}

describe('handleRsvp', () => {
  it('REQ-23: stores a new attending RSVP with the wish unapproved and responds 201', async () => {
    expect(await submit(rsvp)).toEqual({ status: 201, body: { ok: true } })
    const [row, ...rest] = await rows()
    expect(rest).toHaveLength(0)
    expect(row).toMatchObject({
      full_name: 'Nimal Perera',
      phone: '+94771234567',
      attending: true,
      guest_count: 3,
      side: 'bride',
      wish: 'Wishing you every happiness',
      wish_approved: false,
    })
  })

  it('REQ-23: stores guest_count 0 for a declining RSVP even when 5 is sent', async () => {
    expect((await submit({ ...rsvp, attending: false, guestCount: 5 })).status).toBe(201)
    expect((await rows())[0]).toMatchObject({ attending: false, guest_count: 0 })
  })

  it('REQ-24: updates the same guest written another way, keeping created_at', async () => {
    await submit(rsvp)
    const [before] = await rows()
    await pause(20)

    const result = await submit({ ...rsvp, phone: '+94 77 123 4567', guestCount: 5, side: 'groom' })

    expect(result).toEqual({ status: 200, body: { ok: true } })
    const all = await rows()
    expect(all).toHaveLength(1)
    expect(all[0]).toMatchObject({ guest_count: 5, side: 'groom' })
    expect(all[0].created_at).toEqual(before.created_at)
    expect(all[0].updated_at.getTime()).toBeGreaterThan(before.updated_at.getTime())
  })

  it('REQ-44: a changed wish loses its approval', async () => {
    await submit(rsvp)
    await pg.query('UPDATE rsvps SET wish_approved = true')
    await submit({ ...rsvp, wish: 'A brand new wish' })
    expect((await rows())[0]).toMatchObject({ wish: 'A brand new wish', wish_approved: false })
  })

  it('REQ-44: the same wish keeps its approval', async () => {
    await submit(rsvp)
    await pg.query('UPDATE rsvps SET wish_approved = true')
    await submit({ ...rsvp, guestCount: 4, wish: `  ${rsvp.wish} ` })
    expect((await rows())[0]).toMatchObject({ guest_count: 4, wish_approved: true })
  })

  it('REQ-44: removing a wish clears its approval', async () => {
    await submit(rsvp)
    await pg.query('UPDATE rsvps SET wish_approved = true')
    await submit({ ...rsvp, wish: '' })
    expect((await rows())[0]).toMatchObject({ wish: null, wish_approved: false })
  })

  it.each(['0771234', '+1234567', 'abc'])('REQ-25: rejects phone %j with 400 and stores nothing', async (phone) => {
    const result = await submit({ ...rsvp, phone })
    expect(result.status).toBe(400)
    expect(result.body).toMatchObject({ field: 'phone' })
    expect(await rows()).toHaveLength(0)
  })

  it('REQ-25: rejects a missing side with 400 naming it', async () => {
    const noSide: Partial<typeof rsvp> = { ...rsvp }
    delete noSide.side
    const result = await submit(noSide)
    expect(result).toMatchObject({ status: 400, body: { field: 'side' } })
    expect(await rows()).toHaveLength(0)
  })

  it('REQ-25: rejects a 501-character wish with 400 naming it', async () => {
    const result = await submit({ ...rsvp, wish: 'a'.repeat(501) })
    expect(result).toMatchObject({ status: 400, body: { field: 'wish' } })
    expect(await rows()).toHaveLength(0)
  })

  it('REQ-25: a rejected update leaves the stored RSVP unchanged', async () => {
    await submit(rsvp)
    const [before] = await rows()
    expect((await submit({ ...rsvp, guestCount: 9 })).status).toBe(400)
    expect(await rows()).toEqual([before])
  })

  it.each([0, 9])('REQ-43: rejects attending with %i guests', async (guestCount) => {
    const result = await submit({ ...rsvp, guestCount })
    expect(result).toMatchObject({ status: 400, body: { field: 'guestCount' } })
    expect(await rows()).toHaveLength(0)
  })

  it('REQ-27: a filled honeypot gets 201, stores nothing and logs no attempt', async () => {
    expect(await submit({ ...rsvp, website: 'http://spam.example' })).toEqual({ status: 201, body: { ok: true } })
    expect(await rows()).toHaveLength(0)
    expect(await attemptCount()).toBe(0)
  })

  it('REQ-27: the 6th request from one IP in 10 minutes gets 429 and stores nothing', async () => {
    for (let i = 0; i < 5; i++) {
      expect((await submit({ ...rsvp, phone: `07712345${60 + i}` }, '1.2.3.4')).status).toBe(201)
    }
    const result = await submit({ ...rsvp, phone: '0779999999' }, '1.2.3.4')
    expect(result).toEqual({ status: 429, body: { error: RATE_LIMIT_MESSAGE } })
    expect(await rows()).toHaveLength(5)
    expect((await submit({ ...rsvp, phone: '0779999999' }, '5.6.7.8')).status).toBe(201)
  })

  it('REQ-27: attempts older than 10 minutes do not count', async () => {
    await pg.query(
      `INSERT INTO rsvp_attempts (ip, at) SELECT '1.2.3.4', now() - interval '11 minutes' FROM generate_series(1, 10)`,
    )
    expect((await submit(rsvp, '1.2.3.4')).status).toBe(201)
  })

  it('back-to-back submissions for one phone leave one row', async () => {
    const results = await Promise.all([submit(rsvp), submit({ ...rsvp, phone: '+94771234567', guestCount: 2 })])
    expect(results.map((r) => r.status).sort()).toEqual([200, 201])
    expect(await rows()).toHaveLength(1)
  })
})

describe('clientIp', () => {
  it('uses the first x-forwarded-for entry, then x-real-ip, then "unknown"', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '9.9.9.9, 10.0.0.1', 'x-real-ip': '8.8.8.8' }))).toBe('9.9.9.9')
    expect(clientIp(new Headers({ 'x-real-ip': '8.8.8.8' }))).toBe('8.8.8.8')
    expect(clientIp(new Headers())).toBe('unknown')
  })
})
