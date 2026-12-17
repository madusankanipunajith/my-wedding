import { neonDb } from './_lib/db.js'
import { respond } from './_lib/respond.js'
import { listApprovedWishes } from './_lib/wishes-handler.js'

export function GET(): Promise<Response> {
  return respond('wishes', () => listApprovedWishes({ db: neonDb() }))
}
