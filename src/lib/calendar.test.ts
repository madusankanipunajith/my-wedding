import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SiteContent } from '../content.js'
import { buildIcs, googleCalendarUrl, weddingEvent } from './calendar.js'

const site: Pick<SiteContent, 'groom' | 'bride' | 'weddingDateTime' | 'venue' | 'schedule'> = {
  groom: { name: 'Madhusanka', fullName: null, parents: null },
  bride: { name: 'Madhumadhavi', fullName: null, parents: null },
  weddingDateTime: '2027-04-10T09:30:00+05:30',
  venue: { name: 'Avenra Gardens', town: 'Negombo', address: 'Negombo, Sri Lanka', mapsUrl: 'https://maps.example' },
  schedule: [
    { time: '09:30', event: 'Arrival & welcome' },
    { time: '10:15', event: 'Poruwa ceremony' },
    { time: '16:30', event: 'Going-away' },
  ],
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('weddingEvent', () => {
  it('runs from the wedding time to the last schedule item, in Sri Lanka time', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles')
    expect(weddingEvent(site)).toEqual({
      start: '20270410T093000',
      end: '20270410T163000',
      title: "Madhusanka & Madhumadhavi's Wedding",
      location: 'Avenra Gardens, Negombo, Sri Lanka',
    })
  })

  it('ends 6 hours after the start without a schedule', () => {
    expect(weddingEvent({ ...site, schedule: null })?.end).toBe('20270410T153000')
    expect(weddingEvent({ ...site, schedule: [] })?.end).toBe('20270410T153000')
  })

  it('falls back to 6 hours when the last schedule time is not after the start', () => {
    expect(weddingEvent({ ...site, schedule: [{ time: '08:00', event: 'Getting ready' }] })?.end).toBe(
      '20270410T153000',
    )
  })

  it('crosses midnight for a late start without a schedule', () => {
    expect(weddingEvent({ ...site, weddingDateTime: '2027-04-10T20:00:00+05:30', schedule: null })?.end).toBe(
      '20270411T020000',
    )
  })

  it('has no location without a venue', () => {
    expect(weddingEvent({ ...site, venue: null })?.location).toBeNull()
  })

  it('is null without a date', () => {
    expect(weddingEvent({ ...site, weddingDateTime: null })).toBeNull()
    expect(weddingEvent({ ...site, weddingDateTime: 'soon' })).toBeNull()
  })
})

describe('buildIcs', () => {
  const event = weddingEvent(site)!
  const ics = buildIcs(event, new Date('2026-12-18T07:10:00Z'))

  it('uses CRLF line endings throughout', () => {
    expect(ics.endsWith('\r\n')).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
  })

  it('describes the event in Asia/Colombo', () => {
    const lines = ics.split('\r\n')
    expect(lines).toContain("SUMMARY:Madhusanka & Madhumadhavi's Wedding")
    expect(lines).toContain('DTSTART;TZID=Asia/Colombo:20270410T093000')
    expect(lines).toContain('DTEND;TZID=Asia/Colombo:20270410T163000')
    expect(lines).toContain('LOCATION:Avenra Gardens\\, Negombo\\, Sri Lanka')
    expect(lines).toContain('DTSTAMP:20261218T071000Z')
    expect(lines.filter((line) => line.startsWith('UID:'))).toHaveLength(1)
  })

  it('declares the Asia/Colombo time zone at +0530', () => {
    expect(ics).toContain(
      'BEGIN:VTIMEZONE\r\nTZID:Asia/Colombo\r\nBEGIN:STANDARD\r\nDTSTART:19700101T000000\r\nTZOFFSETFROM:+0530\r\nTZOFFSETTO:+0530',
    )
    expect(ics.indexOf('END:VTIMEZONE')).toBeLessThan(ics.indexOf('BEGIN:VEVENT'))
  })

  it('escapes semicolons and folds long lines', () => {
    const long = buildIcs({ ...event, location: `Hall; ${'Garden Road, '.repeat(8)}Negombo` })
    expect(long).toContain('LOCATION:Hall\\; Garden Road\\,')
    expect(long.split('\r\n').every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true)
    expect(long).toMatch(/\r\n /)
  })

  it('leaves the location out without a venue', () => {
    expect(buildIcs({ ...event, location: null })).not.toContain('LOCATION')
  })
})

describe('googleCalendarUrl', () => {
  it('pre-fills the same event', () => {
    const url = googleCalendarUrl(weddingEvent(site)!)
    expect(url.startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE&')).toBe(true)
    expect(url).toContain('dates=20270410T093000/20270410T163000')
    expect(url).toContain('ctz=Asia/Colombo')
    expect(url).toContain("text=Madhusanka%20%26%20Madhumadhavi's%20Wedding")
    expect(url).toContain('location=Avenra%20Gardens%2C%20Negombo%2C%20Sri%20Lanka')
    const params = new URL(url).searchParams
    expect(params.get('text')).toBe("Madhusanka & Madhumadhavi's Wedding")
    expect(params.get('ctz')).toBe('Asia/Colombo')
  })
})
