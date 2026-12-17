import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Db } from './db.js'

const schema = readFileSync(new URL('../../db/schema.sql', import.meta.url), 'utf8')
const PASSWORD = 'correct-horse-16'

let pg: PGlite
let db: Db

vi.mock('./db.js', () => ({ neonDb: () => db }))

const { GET: getWishes } = await import('../wishes.js')
const { GET: getRsvps } = await import('../admin/rsvps.js')
const { PATCH: patchWish } = await import('../admin/wishes/[id].js')

beforeEach(async () => {
  pg = new PGlite()
  await pg.exec(schema)
  db = {
    query: async <T extends Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await pg.query<T>(text, params)).rows,
  }
  vi.stubEnv('ADMIN_PASSWORD', PASSWORD)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

async function insertWish(): Promise<number> {
  const { rows } = await pg.query<{ id: number }>(
    `INSERT INTO rsvps (full_name, phone, attending, guest_count, side, wish)
     VALUES ('Nimal', '+94771234567', true, 2, 'bride', 'Congratulations!') RETURNING id`,
  )
  return rows[0].id
}

const headers = (password: string) => ({ 'x-admin-password': password, 'x-forwarded-for': '7.7.7.7' })

describe('route wrappers', () => {
  it('PATCH reads the id from the path and GET /api/wishes then shows the wish, never cached', async () => {
    const id = await insertWish()

    const patched = await patchWish(
      new Request(`https://example.test/api/admin/wishes/${id}`, {
        method: 'PATCH',
        headers: headers(PASSWORD),
        body: JSON.stringify({ approved: true, wish: 'Congratulations!' }),
      }),
    )
    expect(patched.status).toBe(200)
    expect(patched.headers.get('cache-control')).toBe('no-store')

    const wall = await getWishes()
    expect(wall.headers.get('cache-control')).toBe('no-store')
    expect(await wall.json()).toEqual({ wishes: [{ name: 'Nimal', wish: 'Congratulations!' }] })
  })

  it('PATCH reads the id from ?id= as Vercel passes dynamic segments', async () => {
    const id = await insertWish()
    const response = await patchWish(
      new Request(`https://example.test/api/admin/wishes/[id]?id=${id}`, {
        method: 'PATCH',
        headers: headers(PASSWORD),
        body: JSON.stringify({ approved: true, wish: 'Congratulations!' }),
      }),
    )
    expect(response.status).toBe(200)
  })

  it('PATCH with an unreadable body responds 400', async () => {
    const id = await insertWish()
    const response = await patchWish(
      new Request(`https://example.test/api/admin/wishes/${id}`, {
        method: 'PATCH',
        headers: headers(PASSWORD),
        body: 'not json',
      }),
    )
    expect(response.status).toBe(400)
  })

  it('GET /api/admin/rsvps refuses a wrong password with 401 and no data', async () => {
    await insertWish()
    const response = await getRsvps(new Request('https://example.test/api/admin/rsvps', { headers: headers('nope') }))
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'Wrong password' })
  })

  it('GET /api/admin/rsvps answers 500 when ADMIN_PASSWORD is missing', async () => {
    vi.stubEnv('ADMIN_PASSWORD', '')
    const response = await getRsvps(new Request('https://example.test/api/admin/rsvps', { headers: headers(PASSWORD) }))
    expect(response.status).toBe(500)
  })
})
