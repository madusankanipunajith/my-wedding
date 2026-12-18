import { afterEach, describe, expect, it, vi } from 'vitest'
import { countdownState, countdownTicks, formatWeddingDate } from './wedding-time.js'

const WEDDING = '2027-04-10T09:30:00+05:30'
const weddingMs = Date.parse(WEDDING)

/** An instant given as Sri Lanka wall-clock time. */
const sl = (local: string) => Date.parse(`${local}+05:30`)

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('countdownState', () => {
  it('counts down days, hours, minutes and seconds to the wedding', () => {
    const now = weddingMs - (((3 * 24 + 4) * 60 + 5) * 60 + 6) * 1000
    expect(countdownState(now, WEDDING)).toEqual({ kind: 'counting', days: 3, hours: 4, minutes: 5, seconds: 6 })
  })

  it('gives the same result whatever the guest time zone', () => {
    const now = weddingMs - 123_456_789
    vi.stubEnv('TZ', 'Europe/London')
    const londonOffset = new Date(now).getTimezoneOffset()
    const london = countdownState(now, WEDDING)
    vi.stubEnv('TZ', 'Asia/Tokyo')
    expect(new Date(now).getTimezoneOffset()).not.toBe(londonOffset)
    const tokyo = countdownState(now, WEDDING)
    vi.stubEnv('TZ', 'America/Los_Angeles')
    const losAngeles = countdownState(now, WEDDING)
    expect(london.kind).toBe('counting')
    expect(tokyo).toEqual(london)
    expect(losAngeles).toEqual(london)
  })

  describe.each(['Europe/London', 'Asia/Tokyo', 'Pacific/Honolulu'])('with the guest in %s', (tz) => {
    it('keeps ticking with 0 days before the time on the wedding day', () => {
      vi.stubEnv('TZ', tz)
      expect(countdownState(sl('2027-04-10T08:00:00'), WEDDING)).toEqual({
        kind: 'counting',
        days: 0,
        hours: 1,
        minutes: 30,
        seconds: 0,
      })
    })

    it('shows "today" once the time passes on the wedding day', () => {
      vi.stubEnv('TZ', tz)
      expect(countdownState(weddingMs, WEDDING)).toEqual({ kind: 'today' })
      expect(countdownState(sl('2027-04-10T10:00:00'), WEDDING)).toEqual({ kind: 'today' })
      expect(countdownState(sl('2027-04-10T23:59:59'), WEDDING)).toEqual({ kind: 'today' })
    })

    it('shows "married" from midnight Sri Lanka time the next day', () => {
      vi.stubEnv('TZ', tz)
      const nextDay = sl('2027-04-11T00:00:00')
      expect(nextDay).toBe(Date.parse('2027-04-10T18:30:00Z'))
      expect(countdownState(nextDay, WEDDING)).toEqual({ kind: 'married' })
      expect(countdownState(nextDay - 1, WEDDING)).toEqual({ kind: 'today' })
    })
  })

  it('is "tbd" when there is no wedding date', () => {
    expect(countdownState(Date.now(), null)).toEqual({ kind: 'tbd' })
    expect(countdownState(Date.now(), 'not a date')).toEqual({ kind: 'tbd' })
  })
})

describe('countdownTicks', () => {
  it('keeps the clock running through the wedding day, so an open page turns to "married" at midnight', () => {
    const tick = (at: number) => countdownTicks(countdownState(at, WEDDING))
    const lastSecondOfDay = sl('2027-04-10T23:59:59')
    expect(tick(weddingMs - 1000)).toBe(true)
    expect(tick(lastSecondOfDay)).toBe(true)
    expect(countdownState(lastSecondOfDay + 1000, WEDDING)).toEqual({ kind: 'married' })
    expect(tick(lastSecondOfDay + 1000)).toBe(false)
  })

  it('does not run without a date', () => {
    expect(countdownTicks(countdownState(Date.now(), null))).toBe(false)
  })
})

describe('formatWeddingDate', () => {
  it('formats the Sri Lanka calendar date', () => {
    vi.stubEnv('TZ', 'Pacific/Honolulu')
    expect(formatWeddingDate(WEDDING)).toBe('10 April 2027')
    expect(formatWeddingDate('2027-04-10T01:00:00+05:30')).toBe('10 April 2027')
  })

  it('is null without a date', () => {
    expect(formatWeddingDate(null)).toBeNull()
  })
})
