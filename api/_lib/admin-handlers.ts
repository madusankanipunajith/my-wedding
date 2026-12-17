import type { AdminRsvp, AdminRsvpsBody, AdminTotals } from '../../src/lib/admin.js'
import type { Side } from '../../src/lib/rsvp.js'
import { checkAdmin, type AdminDeps, type ApiResult } from './admin-auth.js'

interface RsvpRow extends Record<string, unknown> {
  id: number
  full_name: string
  phone: string
  attending: boolean
  guest_count: number
  side: Side
  wish: string | null
  wish_approved: boolean
  created_at: Date | string
  updated_at: Date | string
}

const ALL_RSVPS = 'SELECT * FROM rsvps ORDER BY updated_at DESC, id DESC'

const TOTALS = `
  SELECT
    count(*) FILTER (WHERE attending)::int AS families,
    coalesce(sum(guest_count) FILTER (WHERE attending), 0)::int AS guests,
    coalesce(sum(guest_count) FILTER (WHERE attending AND side = 'bride'), 0)::int AS bride,
    coalesce(sum(guest_count) FILTER (WHERE attending AND side = 'groom'), 0)::int AS groom
  FROM rsvps`

/** Never touches `updated_at`: approving is the couple's act, not the guest's. */
const SET_APPROVAL = 'UPDATE rsvps SET wish_approved = $2 WHERE id = $1 AND wish = $3 RETURNING id'

const HAS_WISH = 'SELECT 1 FROM rsvps WHERE id = $1 AND wish IS NOT NULL'

const NOT_FOUND = { status: 404, body: { error: 'Wish not found' } } as const

export const WISH_CHANGED = 'This wish changed — reload to see it'

const iso = (value: Date | string) => new Date(value).toISOString()

function toAdminRsvp(row: RsvpRow): AdminRsvp {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    attending: row.attending,
    guestCount: row.guest_count,
    side: row.side,
    wish: row.wish,
    wishApproved: row.wish_approved,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  }
}

export async function adminRsvps(
  headers: Headers,
  ip: string,
  deps: AdminDeps,
): Promise<ApiResult<AdminRsvpsBody | { error: string }>> {
  const auth = await checkAdmin(headers, ip, deps)
  if (!auth.ok) return auth.result

  const [rows, [totals]] = await Promise.all([
    deps.db.query<RsvpRow>(ALL_RSVPS),
    deps.db.query<AdminTotals & Record<string, unknown>>(TOTALS),
  ])
  const { families, guests, bride, groom } = totals
  return { status: 200, body: { rsvps: rows.map(toAdminRsvp), totals: { families, guests, bride, groom } } }
}

export async function setWishApproval(
  headers: Headers,
  ip: string,
  id: string | null,
  body: unknown,
  deps: AdminDeps,
): Promise<ApiResult<{ id: number; approved: boolean } | { error: string }>> {
  const auth = await checkAdmin(headers, ip, deps)
  if (!auth.ok) return auth.result

  const fields = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
  const { approved, wish } = fields
  if (typeof approved !== 'boolean') return { status: 400, body: { error: '"approved" must be true or false' } }
  if (typeof wish !== 'string') return { status: 400, body: { error: '"wish" must be the wish text you read' } }

  if (!id || !/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2_147_483_647) return NOT_FOUND
  const rows = await deps.db.query<{ id: number }>(SET_APPROVAL, [Number(id), approved, wish])
  if (rows.length) return { status: 200, body: { id: rows[0].id, approved } }
  const exists = await deps.db.query(HAS_WISH, [Number(id)])
  return exists.length ? { status: 409, body: { error: WISH_CHANGED } } : NOT_FOUND
}
