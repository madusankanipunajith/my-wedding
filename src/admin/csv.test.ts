import { describe, expect, it } from 'vitest'
import type { AdminRsvp } from '../lib/admin'
import { formatColombo, rsvpsToCsv } from './csv'

const base: AdminRsvp = {
  id: 1,
  fullName: 'නිමල් පෙරේරා',
  phone: '+94771234567',
  attending: true,
  guestCount: 3,
  side: 'bride',
  wish: 'Love, "always"\nand =forever',
  wishApproved: true,
  createdAt: '2026-12-17T10:00:00.000Z',
  updatedAt: '2026-12-17T17:11:00.000Z',
}

/** Splits CSV text into rows of cells, honouring quotes, so tests check structure rather than strings. */
function parse(csv: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i]
    if (quoted) {
      if (ch === '"' && csv[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\r' && csv[i + 1] === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
      i++
    } else cell += ch
  }
  return rows
}

describe('rsvpsToCsv', () => {
  it('REQ-36: starts with a BOM and a nine-column header, one row per RSVP', () => {
    const csv = rsvpsToCsv([base, { ...base, id: 2, phone: '+94770000000', wish: null, wishApproved: false }])
    expect(csv.startsWith('\uFEFF"Name",')).toBe(true)
    const rows = parse(csv.slice(1))
    expect(rows[0]).toEqual([
      'Name',
      'Phone',
      'Attending',
      'Guests',
      'Side',
      'Wish',
      'Wish approved',
      'Created',
      'Last updated',
    ])
    expect(rows).toHaveLength(3)
    expect(rows.every((r) => r.length === 9)).toBe(true)
  })

  it('REQ-36: keeps Sinhala, commas, quotes and newlines intact and the phone unchanged', () => {
    const [, row] = parse(rsvpsToCsv([base]).slice(1))
    expect(row).toEqual([
      'නිමල් පෙරේරා',
      '="+94771234567"',
      'Yes',
      '3',
      'Bride',
      'Love, "always"\nand =forever',
      'Yes',
      '2026-12-17 15:30',
      '2026-12-17 22:41',
    ])
  })

  it('REQ-36: quotes every field and doubles inner quotes', () => {
    const csv = rsvpsToCsv([base])
    expect(csv).toContain('"=""+94771234567"""')
    expect(csv).toContain('"Love, ""always""\nand =forever"')
  })

  it.each(['=SUM(A1)', '@cmd', '-1+1', '+94 call me'])('REQ-36: guards text starting with %j', (text) => {
    const [, row] = parse(rsvpsToCsv([{ ...base, fullName: text, wish: text }]).slice(1))
    expect(row[0]).toBe(`'${text}`)
    expect(row[5]).toBe(`'${text}`)
    expect(row[1]).toBe('="+94771234567"')
  })

  it('leaves wish approval blank and shows No for a declining RSVP without a wish', () => {
    const [, row] = parse(
      rsvpsToCsv([{ ...base, attending: false, guestCount: 0, side: 'groom', wish: null, wishApproved: false }]).slice(1),
    )
    expect(row.slice(2, 7)).toEqual(['No', '0', 'Groom', '', ''])
  })
})

describe('formatColombo', () => {
  it('shows Sri Lanka time across a date boundary', () => {
    expect(formatColombo('2026-12-17T20:00:00.000Z')).toBe('2026-12-18 01:30')
  })
})
