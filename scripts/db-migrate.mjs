// Applies db/schema.sql to Neon. Run with `npm run db:migrate` (loads .env.local).
import { readFile } from 'node:fs/promises'
import { neon } from '@neondatabase/serverless'

const url = process.env.STORAGE_DATABASE_URL_UNPOOLED
if (!url) {
  console.error('STORAGE_DATABASE_URL_UNPOOLED is not set. Run `npx vercel env pull .env.local` first.')
  process.exit(1)
}

const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')
const firstCodeLine = (statement) =>
  statement
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith('--'))

const statements = schema
  .split(';')
  .map((s) => s.trim())
  .filter(firstCodeLine)

const sql = neon(url)
for (const statement of statements) {
  await sql.query(statement)
  console.log(`ok  ${firstCodeLine(statement)}`)
}

const tables = await sql.query(
  `SELECT table_name FROM information_schema.tables
   WHERE table_schema = 'public' AND table_name IN ('rsvps', 'rsvp_attempts', 'admin_attempts') ORDER BY table_name`,
)
console.log(`tables: ${tables.map((t) => t.table_name).join(', ')}`)
