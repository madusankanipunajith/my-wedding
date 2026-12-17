import { adminRsvps } from '../_lib/admin-handlers.js'
import { neonDb } from '../_lib/db.js'
import { respond } from '../_lib/respond.js'
import { clientIp } from '../_lib/rsvp-handler.js'

export function GET(request: Request): Promise<Response> {
  return respond('admin rsvps', () =>
    adminRsvps(request.headers, clientIp(request.headers), {
      db: neonDb(),
      adminPassword: process.env.ADMIN_PASSWORD,
    }),
  )
}
