/**
 * Countdown to the wedding in Sri Lanka time (UTC+05:30). Pure UTC arithmetic: the guest's
 * own time zone never enters, so every guest sees the same remaining time.
 */
export const SRI_LANKA_OFFSET_MS = 330 * 60_000

export type CountdownState =
  | { kind: 'tbd' }
  | { kind: 'counting'; days: number; hours: number; minutes: number; seconds: number }
  | { kind: 'today' }
  | { kind: 'married' }

/** The Sri Lanka calendar date of an instant, as "YYYY-MM-DD". */
function sriLankaDate(ms: number): string {
  return new Date(ms + SRI_LANKA_OFFSET_MS).toISOString().slice(0, 10)
}

function parseWedding(weddingIso: string | null): number | null {
  if (!weddingIso) return null
  const ms = Date.parse(weddingIso)
  return Number.isNaN(ms) ? null : ms
}

export function countdownState(nowMs: number, weddingIso: string | null): CountdownState {
  const weddingMs = parseWedding(weddingIso)
  if (weddingMs === null) return { kind: 'tbd' }
  if (nowMs < weddingMs) {
    const total = Math.floor((weddingMs - nowMs) / 1000)
    return {
      kind: 'counting',
      days: Math.floor(total / 86_400),
      hours: Math.floor((total % 86_400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60,
    }
  }
  return sriLankaDate(nowMs) === sriLankaDate(weddingMs) ? { kind: 'today' } : { kind: 'married' }
}

/** The clock keeps running on the day itself, so an open page turns to "married" at Sri Lanka midnight. */
export function countdownTicks(state: CountdownState): boolean {
  return state.kind === 'counting' || state.kind === 'today'
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** The wedding date as Sri Lankans read it, e.g. "10 April 2027"; null when there is no valid date. */
export function formatWeddingDate(weddingIso: string | null): string | null {
  const weddingMs = parseWedding(weddingIso)
  return weddingMs === null ? null : dateFormat.format(new Date(weddingMs + SRI_LANKA_OFFSET_MS))
}
