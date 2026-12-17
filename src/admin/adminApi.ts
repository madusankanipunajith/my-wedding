import { ADMIN_PASSWORD_HEADER, type AdminRsvpsBody } from '../lib/admin'

export type Failure = { kind: 'wrong' } | { kind: 'limited' } | { kind: 'failed' }

export type RsvpsOutcome = { kind: 'ok'; data: AdminRsvpsBody } | Failure

export type ApprovalOutcome = { kind: 'ok' } | { kind: 'changed' } | Failure

const SESSION_KEY = 'madhu-admin-password'

/** sessionStorage lives only as long as the tab. */
export const session = {
  get: () => sessionStorage.getItem(SESSION_KEY),
  set: (password: string) => sessionStorage.setItem(SESSION_KEY, password),
  clear: () => sessionStorage.removeItem(SESSION_KEY),
}

interface CallInit {
  method?: string
  headers?: Record<string, string>
  body?: string
}

async function call(
  password: string,
  url: string,
  init: CallInit = {},
): Promise<Response | Failure | { kind: 'changed' }> {
  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: { ...init.headers, [ADMIN_PASSWORD_HEADER]: password },
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    })
  } catch {
    return { kind: 'failed' }
  }
  if (response.status === 401) return { kind: 'wrong' }
  if (response.status === 429) return { kind: 'limited' }
  if (response.status === 409) return { kind: 'changed' }
  if (!response.ok) return { kind: 'failed' }
  return response
}

function isRsvpsBody(data: unknown): data is AdminRsvpsBody {
  return typeof data === 'object' && data !== null && Array.isArray((data as AdminRsvpsBody).rsvps)
}

export async function fetchRsvps(password: string): Promise<RsvpsOutcome> {
  const response = await call(password, '/api/admin/rsvps')
  if (!(response instanceof Response)) return response.kind === 'changed' ? { kind: 'failed' } : response
  const data: unknown = await response.json().catch(() => null)
  return isRsvpsBody(data) ? { kind: 'ok', data } : { kind: 'failed' }
}

/** `wish` is the text the couple read; the API refuses with 409 if the guest has rewritten it since. */
export async function setApproval(
  password: string,
  id: number,
  approved: boolean,
  wish: string,
): Promise<ApprovalOutcome> {
  const response = await call(password, `/api/admin/wishes/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ approved, wish }),
  })
  return response instanceof Response ? { kind: 'ok' } : response
}
