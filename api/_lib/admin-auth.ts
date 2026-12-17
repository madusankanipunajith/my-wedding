import { createHash, timingSafeEqual } from 'node:crypto'
import { ADMIN_PASSWORD_HEADER } from '../../src/lib/admin.js'
import type { Db } from './db.js'
import { RATE_LIMIT_MESSAGE } from './rsvp-handler.js'

export const ADMIN_LIMIT = { maxWrong: 5, windowMinutes: 10 } as const

export const WRONG_PASSWORD = 'Wrong password'

export interface AdminDeps {
  db: Db
  /** `process.env.ADMIN_PASSWORD`, passed in so tests never touch the environment. */
  adminPassword: string | undefined
}

export interface ApiResult<B = unknown> {
  status: number
  body: B
}

export type AdminCheck = { ok: true } | { ok: false; result: ApiResult<{ error: string }> }

const COUNT_WRONG = `
  SELECT count(*)::int AS n FROM admin_attempts
  WHERE ip = $1 AND at > now() - make_interval(mins => $2)`

const LOG_WRONG = 'INSERT INTO admin_attempts (ip) VALUES ($1)'

const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest()

/** Compares SHA-256 digests so neither the content nor the length of the password leaks through timing. */
function matches(given: string | null, expected: string): boolean {
  return given !== null && timingSafeEqual(digest(given), digest(expected))
}

/** Only wrong attempts are logged, so a limited IP stays limited even with the right password. */
export async function checkAdmin(headers: Headers, ip: string, { db, adminPassword }: AdminDeps): Promise<AdminCheck> {
  if (!adminPassword) {
    console.error('ADMIN_PASSWORD is not set')
    return { ok: false, result: { status: 500, body: { error: 'Something went wrong' } } }
  }

  const [{ n }] = await db.query<{ n: number }>(COUNT_WRONG, [ip, ADMIN_LIMIT.windowMinutes])
  if (n >= ADMIN_LIMIT.maxWrong) return { ok: false, result: { status: 429, body: { error: RATE_LIMIT_MESSAGE } } }

  if (!matches(headers.get(ADMIN_PASSWORD_HEADER), adminPassword)) {
    await db.query(LOG_WRONG, [ip])
    return { ok: false, result: { status: 401, body: { error: WRONG_PASSWORD } } }
  }
  return { ok: true }
}
