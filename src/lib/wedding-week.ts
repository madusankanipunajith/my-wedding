/**
 * Calendar helpers in Sri Lanka time (UTC+05:30), by the same UTC arithmetic as `wedding-time.ts`:
 * the guest's own time zone never enters.
 */
import { SRI_LANKA_OFFSET_MS } from './wedding-time.js'

const DAY_MS = 86_400_000

export interface WeddingWeek {
  /** Monday to Sunday as Sri Lanka dates, "YYYY-MM-DD". */
  dates: string[]
  /** Index of the wedding day in `dates`. */
  weddingIndex: number
}

/** The wedding instant shifted to Sri Lanka wall-clock time, so its UTC fields read as Sri Lanka time. */
function sriLankaWallClock(iso: string | null): Date | null {
  if (!iso) return null
  const ms = Date.parse(iso)
  return Number.isNaN(ms) ? null : new Date(ms + SRI_LANKA_OFFSET_MS)
}

/** The Monday-to-Sunday week holding the wedding's Sri Lanka date; null without a valid date. */
export function weekOf(iso: string | null): WeddingWeek | null {
  const wall = sriLankaWallClock(iso)
  if (!wall) return null
  const weddingIndex = (wall.getUTCDay() + 6) % 7
  const monday = wall.getTime() - weddingIndex * DAY_MS
  const dates = Array.from({ length: 7 }, (_, i) => new Date(monday + i * DAY_MS).toISOString().slice(0, 10))
  return { dates, weddingIndex }
}

/** The wedding's Sri Lanka year, e.g. "2027"; null without a valid date. */
export function weddingYear(iso: string | null): string | null {
  const wall = sriLankaWallClock(iso)
  return wall ? String(wall.getUTCFullYear()) : null
}

/** "16:30" → "4.30 PM", the way Sri Lankan invitations write times. */
export function formatTime(time: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim())
  if (!match) return time
  const hours = Number(match[1])
  const hour12 = hours % 12 === 0 ? 12 : hours % 12
  return `${hour12}.${match[2]} ${hours < 12 ? 'AM' : 'PM'}`
}
