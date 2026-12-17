import type { ApiResult } from './admin-auth.js'

const NO_STORE = { 'cache-control': 'no-store' }

/** Runs a handler and answers with its JSON, never cached; an exception becomes a logged 500. */
export async function respond(label: string, run: () => Promise<ApiResult>): Promise<Response> {
  try {
    const result = await run()
    return Response.json(result.body, { status: result.status, headers: NO_STORE })
  } catch (error) {
    console.error(`${label} failed`, error)
    return Response.json({ error: 'Something went wrong' }, { status: 500, headers: NO_STORE })
  }
}
