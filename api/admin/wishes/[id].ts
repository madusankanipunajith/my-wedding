import { setWishApproval } from '../../_lib/admin-handlers.js'
import { neonDb } from '../../_lib/db.js'
import { respond } from '../../_lib/respond.js'
import { clientIp } from '../../_lib/rsvp-handler.js'

/** Vercel passes the `[id]` segment as `?id=`; the last path segment is the fallback. */
function wishId(url: string): string | null {
  const { searchParams, pathname } = new URL(url)
  return searchParams.get('id') ?? (decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '') || null)
}

export async function PATCH(request: Request): Promise<Response> {
  let body: unknown = null
  try {
    body = await request.json()
  } catch {
    // An unreadable body is rejected with 400 by the handler.
  }

  return respond('admin wish approval', () =>
    setWishApproval(request.headers, clientIp(request.headers), wishId(request.url), body, {
      db: neonDb(),
      adminPassword: process.env.ADMIN_PASSWORD,
    }),
  )
}
