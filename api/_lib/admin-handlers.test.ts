import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeEach, describe, expect, it } from 'vitest'
import { checkAdmin, WRONG_PASSWORD, type AdminDeps } from './admin-auth.js'
import { WISH_CHANGED, adminRsvps, setWishApproval } from './admin-handlers.js'
import type { Db } from './db.js'
import { RATE_LIMIT_MESSAGE, handleRsvp } from './rsvp-handler.js'

const schema = readFileSync(new URL('../../db/schema.sql', import.meta.url), 'utf8')
const PASSWORD = 'correct-horse-16'

let pg: PGlite
let db: Db
let deps: AdminDeps
let ipCounter = 0

beforeEach(async () => {
  pg = new PGlite()
  await pg.exec(schema)
  db = {
    query: async <T extends Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await pg.query<T>(text, params)).rows,
  }
  deps = { db, adminPassword: PASSWORD }
})

const freshIp = () => `10.1.0.${++ipCounter}`
const auth = (password?: string) => new Headers(password === undefined ? {} : { 'x-admin-password': password })

let phone = 772000000
async function insert(row: {
  name?: string
  attending?: boolean
  guests?: number
  side?: 'bride' | 'groom'
  wish?: string | null
  approved?: boolean
  updatedMinutesAgo?: number
}): Promise<number> {
  const attending = row.attending ?? true
  const [{ id }] = (
    await pg.query<{ id: number }>(
      `INSERT INTO rsvps (full_name, phone, attending, guest_count, side, wish, wish_approved, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now() - make_interval(mins => $8)) RETURNING id`,
      [
        row.name ?? 'Guest',
        `+94${++phone}`,
        attending,
        attending ? (row.guests ?? 1) : 0,
        row.side ?? 'bride',
        row.wish ?? null,
        row.approved ?? false,
        row.updatedMinutesAgo ?? 0,
      ],
    )
  ).rows
  return id
}

async function stored(id: number) {
  return (
    await pg.query<{ wish_approved: boolean; updated_at: Date }>(
      'SELECT wish_approved, updated_at FROM rsvps WHERE id = $1',
      [id],
    )
  ).rows[0]
}

const endpoints = {
  'GET /api/admin/rsvps': (headers: Headers, ip: string) => adminRsvps(headers, ip, deps),
  'PATCH /api/admin/wishes/:id': async (headers: Headers, ip: string) => {
    const id = await insert({ wish: 'A wish', approved: false })
    return setWishApproval(headers, ip, String(id), { approved: true, wish: 'A wish' }, deps)
  },
}

describe.each(Object.entries(endpoints))('REQ-32: %s', (_name, call) => {
  it.each([
    ['no password', undefined],
    ['a wrong password', 'not-the-password'],
  ])('with %s responds 401 without data and counts the attempt', async (_label, password) => {
    await insert({ name: 'Secret Guest', wish: 'Secret wish' })
    const ip = freshIp()

    const result = await call(auth(password), ip)

    expect(result).toEqual({ status: 401, body: { error: WRONG_PASSWORD } })
    const counted = await pg.query<{ n: number }>('SELECT count(*)::int AS n FROM admin_attempts WHERE ip = $1', [ip])
    expect(counted.rows[0].n).toBe(1)
  })

  it('accepts the right password', async () => {
    expect((await call(auth(PASSWORD), freshIp())).status).toBe(200)
  })
})

describe('REQ-32: guessing limit', () => {
  it('5 wrong passwords from one IP get 401, then the right one gets 429', async () => {
    for (let i = 0; i < 5; i++) {
      expect((await adminRsvps(auth('guess'), '1.2.3.4', deps)).status).toBe(401)
    }
    expect(await adminRsvps(auth(PASSWORD), '1.2.3.4', deps)).toEqual({
      status: 429,
      body: { error: RATE_LIMIT_MESSAGE },
    })
    expect((await adminRsvps(auth(PASSWORD), '5.6.7.8', deps)).status).toBe(200)
  })

  it('wrong passwords older than 10 minutes do not count', async () => {
    await pg.query(
      `INSERT INTO admin_attempts (ip, at) SELECT '1.2.3.4', now() - interval '11 minutes' FROM generate_series(1, 10)`,
    )
    expect((await adminRsvps(auth(PASSWORD), '1.2.3.4', deps)).status).toBe(200)
  })

  it('right passwords are not counted', async () => {
    for (let i = 0; i < 6; i++) expect((await adminRsvps(auth(PASSWORD), '1.2.3.4', deps)).status).toBe(200)
  })

  it('counts wrong passwords separately from RSVP submissions', async () => {
    for (let i = 0; i < 5; i++) {
      const rsvp = { fullName: 'Nimal', phone: `07712345${60 + i}`, attending: false, side: 'groom' }
      expect((await handleRsvp(rsvp, '1.2.3.4', { db })).status).toBe(201)
    }
    expect((await adminRsvps(auth(PASSWORD), '1.2.3.4', deps)).status).toBe(200)
  })

  it('refuses everyone with 500 when ADMIN_PASSWORD is not set', async () => {
    const result = await checkAdmin(auth(''), freshIp(), { db, adminPassword: undefined })
    expect(result).toMatchObject({ ok: false, result: { status: 500 } })
  })
})

describe('adminRsvps', () => {
  it('REQ-33 / REQ-34: totals count attending guests and rows come newest first', async () => {
    await insert({ name: 'Bride yes 3', side: 'bride', guests: 3, updatedMinutesAgo: 40 })
    await insert({ name: 'Groom yes 2', side: 'groom', guests: 2, updatedMinutesAgo: 5 })
    await insert({ name: 'Groom yes 1', side: 'groom', guests: 1, updatedMinutesAgo: 20 })
    await insert({ name: 'Bride no', side: 'bride', attending: false, updatedMinutesAgo: 1 })

    const result = await adminRsvps(auth(PASSWORD), freshIp(), deps)

    expect(result.status).toBe(200)
    if (!('rsvps' in result.body)) throw new Error('expected data')
    expect(result.body.totals).toEqual({ families: 3, guests: 6, bride: 3, groom: 3 })
    expect(result.body.rsvps.map((r) => r.fullName)).toEqual(['Bride no', 'Groom yes 2', 'Groom yes 1', 'Bride yes 3'])
  })

  it('REQ-33: every column comes back, with ISO times', async () => {
    await insert({ name: 'නිමල් පෙරේරා', wish: 'Hello, "friends"', approved: true })
    const result = await adminRsvps(auth(PASSWORD), freshIp(), deps)
    if (!('rsvps' in result.body)) throw new Error('expected data')
    const [row] = result.body.rsvps
    expect(row).toMatchObject({
      fullName: 'නිමල් පෙරේරා',
      attending: true,
      guestCount: 1,
      side: 'bride',
      wish: 'Hello, "friends"',
      wishApproved: true,
    })
    expect(row.phone).toMatch(/^\+94\d{9}$/)
    expect(new Date(row.createdAt).toISOString()).toBe(row.createdAt)
    expect(new Date(row.updatedAt).toISOString()).toBe(row.updatedAt)
  })

  it('REQ-33: zero totals when nobody has replied', async () => {
    const result = await adminRsvps(auth(PASSWORD), freshIp(), deps)
    expect(result.body).toEqual({ rsvps: [], totals: { families: 0, guests: 0, bride: 0, groom: 0 } })
  })
})

describe('setWishApproval', () => {
  const patch = (id: string | null, body: unknown) => setWishApproval(auth(PASSWORD), freshIp(), id, body, deps)

  it('REQ-35: approve then hide sets and clears approval, leaving updated_at unchanged', async () => {
    const id = await insert({ wish: 'Congratulations!', updatedMinutesAgo: 30 })
    const before = await stored(id)

    expect(await patch(String(id), { approved: true, wish: 'Congratulations!' })).toEqual({ status: 200, body: { id, approved: true } })
    expect(await stored(id)).toEqual({ wish_approved: true, updated_at: before.updated_at })

    expect(await patch(String(id), { approved: false, wish: 'Congratulations!' })).toEqual({ status: 200, body: { id, approved: false } })
    expect(await stored(id)).toEqual({ wish_approved: false, updated_at: before.updated_at })
  })

  it.each(['999', '0', 'abc', '99999999999', null])('REQ-35: unknown id %j responds 404', async (id) => {
    expect((await patch(id, { approved: true, wish: 'A wish' })).status).toBe(404)
  })

  it('REQ-35: an RSVP with no wish responds 404 and is not changed', async () => {
    const id = await insert({ wish: null })
    expect((await patch(String(id), { approved: true, wish: 'A wish' })).status).toBe(404)
    expect((await stored(id)).wish_approved).toBe(false)
  })

  it.each([true, false])(
    'REQ-35: approved %s on a wish the guest has since rewritten responds 409 and changes nothing',
    async (approved) => {
      const id = await insert({ wish: 'The new, unread wish', approved: !approved, updatedMinutesAgo: 30 })
      const before = await stored(id)

      expect(await patch(String(id), { approved, wish: 'The old wish the couple read' })).toEqual({
        status: 409,
        body: { error: WISH_CHANGED },
      })
      expect(await stored(id)).toEqual(before)
    },
  )

  it.each([{ approved: 'true', wish: 'A wish' }, { approved: 1, wish: 'A wish' }, { approved: true }, { approved: true, wish: 5 }, {}, null, 'yes'])(
    'REQ-35: body %j responds 400 and changes nothing',
    async (body) => {
      const id = await insert({ wish: 'A wish' })
      expect((await patch(String(id), body)).status).toBe(400)
      expect((await stored(id)).wish_approved).toBe(false)
    },
  )
})
