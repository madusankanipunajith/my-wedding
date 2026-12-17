import type { ApiResult } from './admin-auth.js'
import type { Db } from './db.js'

export interface PublicWish {
  name: string
  wish: string
}

const APPROVED_WISHES = `
  SELECT full_name AS name, wish FROM rsvps
  WHERE wish_approved AND wish IS NOT NULL
  ORDER BY updated_at DESC, id DESC`

/** The public wall: only approved wishes, and only the name and text of each. */
export async function listApprovedWishes({ db }: { db: Db }): Promise<ApiResult<{ wishes: PublicWish[] }>> {
  const rows = await db.query<{ name: string; wish: string }>(APPROVED_WISHES)
  return { status: 200, body: { wishes: rows.map(({ name, wish }) => ({ name, wish })) } }
}
