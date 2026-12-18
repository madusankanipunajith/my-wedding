/**
 * The wedding as a calendar event, in Sri Lanka time with `TZID=Asia/Colombo`. All maths is on UTC
 * fields shifted by +05:30, never `Date` local time, so the guest's own time zone never enters.
 */
import type { SiteContent } from '../content.js'
import { SRI_LANKA_OFFSET_MS } from './wedding-time.js'

export const TIME_ZONE = 'Asia/Colombo'
const DEFAULT_LENGTH_MS = 6 * 3_600_000
const UID = 'madhusanka-madhumadhavi-wedding@my-wedding-brown-delta.vercel.app'

export interface WeddingEvent {
  /** Sri Lanka wall-clock times, "YYYYMMDDTHHMMSS". */
  start: string
  end: string
  title: string
  location: string | null
}

/** "2027-04-10T04:00:00.000Z" → "20270410T040000". */
function compact(iso: string): string {
  return iso.slice(0, 19).replace(/[-:]/g, '')
}

export function weddingEvent(
  site: Pick<SiteContent, 'groom' | 'bride' | 'weddingDateTime' | 'venue' | 'schedule'>,
): WeddingEvent | null {
  if (!site.weddingDateTime) return null
  const startMs = Date.parse(site.weddingDateTime)
  if (Number.isNaN(startMs)) return null

  const wallStart = new Date(startMs + SRI_LANKA_OFFSET_MS).toISOString()
  const start = compact(wallStart)
  const fallbackEnd = compact(new Date(startMs + SRI_LANKA_OFFSET_MS + DEFAULT_LENGTH_MS).toISOString())
  const last = site.schedule?.at(-1)?.time.trim()
  const lastMatch = last ? /^(\d{2}):(\d{2})$/.exec(last.padStart(5, '0')) : null
  const scheduledEnd = lastMatch ? `${start.slice(0, 9)}${lastMatch[1]}${lastMatch[2]}00` : null
  const end = scheduledEnd && scheduledEnd > start ? scheduledEnd : fallbackEnd

  const venue = site.venue
  const location = venue ? [venue.name, venue.address].map((part) => part.trim()).filter(Boolean).join(', ') : null

  return { start, end, title: `${site.groom.name} & ${site.bride.name}'s Wedding`, location: location || null }
}

/** RFC 5545 text: backslashes, semicolons, commas and newlines escaped. */
function escapeText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** RFC 5545 folds lines longer than 75 octets onto continuation lines that start with a space. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const parts: string[] = []
  let current = ''
  let size = 0
  for (const char of line) {
    const charSize = new TextEncoder().encode(char).length
    const limit = parts.length === 0 ? 75 : 74
    if (size + charSize > limit) {
      parts.push(current)
      current = ''
      size = 0
    }
    current += char
    size += charSize
  }
  parts.push(current)
  return parts.join('\r\n ')
}

export function buildIcs(event: WeddingEvent, now: Date = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Madhusanka & Madhumadhavi//Wedding invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    `TZID:${TIME_ZONE}`,
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:+0530',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${UID}`,
    `DTSTAMP:${compact(now.toISOString())}Z`,
    `DTSTART;TZID=${TIME_ZONE}:${event.start}`,
    `DTEND;TZID=${TIME_ZONE}:${event.end}`,
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.location ? [`LOCATION:${escapeText(event.location)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

export function googleCalendarUrl(event: WeddingEvent): string {
  const params = [
    'action=TEMPLATE',
    `text=${encodeURIComponent(event.title)}`,
    `dates=${event.start}/${event.end}`,
    `ctz=${TIME_ZONE}`,
    ...(event.location ? [`location=${encodeURIComponent(event.location)}`] : []),
  ]
  return `https://calendar.google.com/calendar/render?${params.join('&')}`
}