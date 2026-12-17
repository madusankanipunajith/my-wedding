import { neonDb } from './_lib/db.js'
import { clientIp, handleRsvp } from './_lib/rsvp-handler.js'

export async function POST(request: Request): Promise<Response> {
  let body: unknown = null
  try {
    body = await request.json()
  } catch {
    // An unreadable body falls through to validation, which rejects it with 400.
  }

  try {
    const result = await handleRsvp(body, clientIp(request.headers), { db: neonDb() })
    return Response.json(result.body, { status: result.status })
  } catch (error) {
    console.error('rsvp failed', error)
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
