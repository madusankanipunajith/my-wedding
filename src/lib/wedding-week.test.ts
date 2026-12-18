import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatTime, weddingYear, weekOf } from './wedding-week.js'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('weekOf', () => {
  it('lists Monday 5 to Sunday 11 April with the 10th marked', () => {
    expect(weekOf('2027-04-10T09:30:00+05:30')).toEqual({
      dates: ['2027-04-05', '2027-04-06', '2027-04-07', '2027-04-08', '2027-04-09', '2027-04-10', '2027-04-11'],
      weddingIndex: 5,
    })
  })

  it('uses the Sri Lanka date when UTC is still on the day before', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles')
    expect(weekOf('2027-04-12T00:30:00+05:30')).toEqual({
      dates: ['2027-04-12', '2027-04-13', '2027-04-14', '2027-04-15', '2027-04-16', '2027-04-17', '2027-04-18'],
      weddingIndex: 0,
    })
  })

  it('puts a Sunday wedding last and crosses month ends', () => {
    const week = weekOf('2027-05-02T10:00:00+05:30')
    expect(week?.dates[0]).toBe('2027-04-26')
    expect(week?.weddingIndex).toBe(6)
  })

  it('is null without a valid date', () => {
    expect(weekOf(null)).toBeNull()
    expect(weekOf('soon')).toBeNull()
  })
})

describe('weddingYear', () => {
  it('reads the Sri Lanka year', () => {
    expect(weddingYear('2027-04-10T09:30:00+05:30')).toBe('2027')
    expect(weddingYear('2027-01-01T00:10:00+05:30')).toBe('2027')
  })

  it('is null without a date', () => {
    expect(weddingYear(null)).toBeNull()
  })
})

describe('formatTime', () => {
  it.each([
    ['16:30', '4.30 PM'],
    ['09:30', '9.30 AM'],
    ['12:00', '12.00 PM'],
    ['00:15', '12.15 AM'],
  ])('%s → %s', (time, expected) => {
    expect(formatTime(time)).toBe(expected)
  })
})
