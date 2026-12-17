import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeEach, describe, expect, it } from 'vitest'
import type { Db } from './db.js'
import { listApprovedWishes } from './wishes-handler.js'

const schema = readFileSync(new URL('../../db/schema.sql', import.meta.url), 'utf8')

let pg: PGlite
let db: Db

beforeEach(async () => {
  pg = new PGlite()
  await pg.exec(schema)
  db = {
    query: async <T extends Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await pg.query<T>(text, params)).rows,
  }
})

let phone = 771000000
async function insert(name: string, wish: string | null, approved: boolean, updatedMinutesAgo = 0) {
  await pg.query(
    `INSERT INTO rsvps (full_name, phone, attending, guest_count, side, wish, wish_approved, updated_at)
     VALUES ($1, $2, true, 1, 'bride', $3, $4, now() - make_interval(mins => $5))`,
    [name, `+94${++phone}`, wish, approved, updatedMinutesAgo],
  )
}

describe('listApprovedWishes', () => {
  it('REQ-28: returns only the approved wish, with only name and wish keys', async () => {
    await insert('Nimal Perera', 'Wishing you every happiness', true)
    await insert('Kasun Silva', 'Not yet approved', false)

    const result = await listApprovedWishes({ db })

    expect(result).toEqual({
      status: 200,
      body: { wishes: [{ name: 'Nimal Perera', wish: 'Wishing you every happiness' }] },
    })
    expect(Object.keys(result.body.wishes[0]).sort()).toEqual(['name', 'wish'])
  })

  it('REQ-28: an approved RSVP without a wish is not listed', async () => {
    await insert('No Wish', null, true)
    expect((await listApprovedWishes({ db })).body.wishes).toEqual([])
  })

  it('REQ-29: orders approved wishes by updated_at, newest first', async () => {
    await insert('Oldest', 'one', true, 30)
    await insert('Newest', 'three', true, 1)
    await insert('Middle', 'two', true, 10)

    const { wishes } = (await listApprovedWishes({ db })).body
    expect(wishes.map((w) => w.name)).toEqual(['Newest', 'Middle', 'Oldest'])
  })

  it('REQ-30: returns an empty list when nothing is approved', async () => {
    expect(await listApprovedWishes({ db })).toEqual({ status: 200, body: { wishes: [] } })
  })
})
