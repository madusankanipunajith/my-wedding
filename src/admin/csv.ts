import type { AdminRsvp } from '../lib/admin'

const HEADER = ['Name', 'Phone', 'Attending', 'Guests', 'Side', 'Wish', 'Wish approved', 'Created', 'Last updated']

/** Sri Lanka keeps UTC+5:30 all year, so a fixed offset is exact. */
const COLOMBO_OFFSET_MS = 330 * 60_000

/** `2026-12-17 22:41` in Sri Lanka time. */
export function formatColombo(iso: string): string {
  const shifted = new Date(new Date(iso).getTime() + COLOMBO_OFFSET_MS).toISOString()
  return `${shifted.slice(0, 10)} ${shifted.slice(11, 16)}`
}

/** Stops spreadsheets from reading guest-typed text as a formula. */
const guard = (text: string) => (/^[=@+-]/.test(text) ? `'${text}` : text)

const quote = (cell: string) => `"${cell.replaceAll('"', '""')}"`

const yesNo = (value: boolean) => (value ? 'Yes' : 'No')

/** `="+94…"` makes Excel and Google Sheets show the text as stored instead of a number without its `+`. */
const asText = (value: string) => `="${value.replaceAll('"', '""')}"`

/** UTF-8 CSV with a byte-order mark so Excel keeps Sinhala and Tamil intact; every field quoted. */
export function rsvpsToCsv(rsvps: readonly AdminRsvp[]): string {
  const rows = rsvps.map((r) => [
    guard(r.fullName),
    asText(r.phone),
    yesNo(r.attending),
    String(r.guestCount),
    r.side === 'bride' ? 'Bride' : 'Groom',
    guard(r.wish ?? ''),
    r.wish === null ? '' : yesNo(r.wishApproved),
    formatColombo(r.createdAt),
    formatColombo(r.updatedAt),
  ])
  return '\uFEFF' + [HEADER, ...rows].map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n'
}

export function downloadCsv(rsvps: readonly AdminRsvp[], now = new Date()): void {
  const blob = new Blob([rsvpsToCsv(rsvps)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `rsvps-${formatColombo(now.toISOString()).slice(0, 10)}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
