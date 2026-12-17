import { MESSAGES, validateRsvp } from '../../src/lib/rsvp.js'
import type { Db } from './db.js'

export const RATE_LIMIT = { maxAttempts: 5, windowMinutes: 10 } as const

export const RATE_LIMIT_MESSAGE = MESSAGES.rateLimited

export interface RsvpDeps {
  db: Db
}

export interface RsvpResult {
  status: number
  body: { ok: true } | { error: string; field?: string }
}

const LOG_AND_COUNT_ATTEMPTS = `
  WITH logged AS (INSERT INTO rsvp_attempts (ip) VALUES ($1) RETURNING 1)
  SELECT (SELECT count(*) FROM logged)::int
       + (SELECT count(*) FROM rsvp_attempts
          WHERE ip = $1 AND at > now() - make_interval(mins => $2))::int AS attempts`

const UPSERT_RSVP = `
  INSERT INTO rsvps (full_name, phone, attending, guest_count, side, wish)
  VALUES ($1, $2, $3, $4, $5, $6)
  ON CONFLICT (phone) DO UPDATE SET
    full_name = EXCLUDED.full_name, attending = EXCLUDED.attending,
    guest_count = EXCLUDED.guest_count, side = EXCLUDED.side, wish = EXCLUDED.wish,
    wish_approved = CASE WHEN rsvps.wish IS NOT DISTINCT FROM EXCLUDED.wish
                         THEN rsvps.wish_approved ELSE false END,
    updated_at = now()
  RETURNING (xmax = 0) AS inserted`

function filledHoneypot(body: unknown): boolean {
  if (typeof body !== 'object' || body === null) return false
  const website = (body as Record<string, unknown>).website
  return typeof website === 'string' && website.trim() !== ''
}

export async function handleRsvp(body: unknown, ip: string, { db }: RsvpDeps): Promise<RsvpResult> {
  if (filledHoneypot(body)) return { status: 201, body: { ok: true } }

  const [{ attempts }] = await db.query<{ attempts: number }>(LOG_AND_COUNT_ATTEMPTS, [
    ip,
    RATE_LIMIT.windowMinutes,
  ])
  if (attempts > RATE_LIMIT.maxAttempts) return { status: 429, body: { error: RATE_LIMIT_MESSAGE } }

  const result = validateRsvp(body)
  if (!result.ok) return { status: 400, body: { error: result.message, field: result.field } }

  const v = result.value
  const [{ inserted }] = await db.query<{ inserted: boolean }>(UPSERT_RSVP, [
    v.fullName,
    v.phone,
    v.attending,
    v.guestCount,
    v.side,
    v.wish,
  ])
  return { status: inserted ? 201 : 200, body: { ok: true } }
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown'
}
