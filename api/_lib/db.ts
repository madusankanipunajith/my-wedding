import { neon } from '@neondatabase/serverless'

export interface Db {
  query<T extends Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>
}

let shared: Db | undefined

/** Neon over HTTP with the pooled connection string. Server-only: never import from `src/`. */
export function neonDb(): Db {
  if (shared) return shared
  const url = process.env.STORAGE_DATABASE_URL
  if (!url) throw new Error('STORAGE_DATABASE_URL is not set')
  const sql = neon(url)
  shared = {
    query: async <T extends Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await sql.query(text, params)) as T[],
  }
  return shared
}
