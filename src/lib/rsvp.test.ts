import { describe, expect, it } from 'vitest'
import { LIMITS, normalizePhone, rsvpErrors, validateRsvp } from './rsvp.js'

const valid = {
  fullName: '  Nimal Perera ',
  phone: '077 123 4567',
  attending: true,
  guestCount: 3,
  side: 'bride',
  wish: 'Congratulations!',
}

describe('normalizePhone', () => {
  it.each([
    ['077 123 4567', '+94771234567'],
    ['+94 77 123 4567', '+94771234567'],
    ['(077) 123-4567', '+94771234567'],
    ['0771234567', '+94771234567'],
    ['+94 077 123 4567', '+94771234567'],
    ['+940771234567', '+94771234567'],
    ['(+94) 077-123-4567', '+94771234567'],
    ['+44 20 7946 0958', '+442079460958'],
    ['+12345678', '+12345678'],
    ['+123456789012345', '+123456789012345'],
  ])('%s → %s', (raw, expected) => {
    expect(normalizePhone(raw)).toBe(expected)
  })

  it.each(['0771234', '+1234567', 'abc', '', '771234567', '94771234567', '+1234567890123456', '077 123 45678'])(
    'rejects %j',
    (raw) => {
      expect(normalizePhone(raw)).toBeNull()
    },
  )
})

describe('validateRsvp', () => {
  it('accepts an attending RSVP and trims text', () => {
    expect(validateRsvp(valid)).toEqual({
      ok: true,
      value: {
        fullName: 'Nimal Perera',
        phone: '+94771234567',
        attending: true,
        guestCount: 3,
        side: 'bride',
        wish: 'Congratulations!',
      },
    })
  })

  it('stores a guest count of 0 when not attending, whatever was sent', () => {
    const result = validateRsvp({ ...valid, attending: false, guestCount: 5 })
    expect(result.ok && result.value.guestCount).toBe(0)
  })

  it('ignores an out-of-range count when not attending', () => {
    expect(validateRsvp({ ...valid, attending: false, guestCount: 99 }).ok).toBe(true)
  })

  it.each([undefined, null, '', '   '])('stores wish %j as null', (wish) => {
    const result = validateRsvp({ ...valid, wish })
    expect(result.ok && result.value.wish).toBeNull()
  })

  it.each(['0771234', '+1234567', 'abc', ''])('rejects phone %j', (phone) => {
    expect(validateRsvp({ ...valid, phone })).toMatchObject({ ok: false, field: 'phone' })
  })

  it.each([0, 9, 2.5, '3', undefined])('rejects guest count %j when attending', (guestCount) => {
    expect(validateRsvp({ ...valid, guestCount })).toMatchObject({ ok: false, field: 'guestCount' })
  })

  it.each([LIMITS.guestsMin, LIMITS.guestsMax])('accepts guest count %i', (guestCount) => {
    expect(validateRsvp({ ...valid, guestCount }).ok).toBe(true)
  })

  it('rejects a missing side', () => {
    const noSide: Partial<typeof valid> = { ...valid }
    delete noSide.side
    expect(validateRsvp(noSide)).toMatchObject({ ok: false, field: 'side' })
  })

  it('rejects an unknown side', () => {
    expect(validateRsvp({ ...valid, side: 'both' })).toMatchObject({ ok: false, field: 'side' })
  })

  it('rejects a missing attending answer', () => {
    expect(validateRsvp({ ...valid, attending: 'yes' })).toMatchObject({ ok: false, field: 'attending' })
  })

  it('accepts a 500-character wish and rejects 501', () => {
    expect(validateRsvp({ ...valid, wish: 'a'.repeat(500) }).ok).toBe(true)
    expect(validateRsvp({ ...valid, wish: 'a'.repeat(501) })).toMatchObject({ ok: false, field: 'wish' })
  })

  it('rejects an empty or over-long name', () => {
    expect(validateRsvp({ ...valid, fullName: '  ' })).toMatchObject({ ok: false, field: 'fullName' })
    expect(validateRsvp({ ...valid, fullName: 'a'.repeat(101) })).toMatchObject({ ok: false, field: 'fullName' })
  })

  it('rejects a body that is not an object', () => {
    expect(validateRsvp(null)).toMatchObject({ ok: false, field: 'fullName' })
    expect(validateRsvp([valid])).toMatchObject({ ok: false })
  })
})

describe('rsvpErrors', () => {
  it('lists every empty required field in form order', () => {
    expect(rsvpErrors({}).map((e) => e.field)).toEqual(['fullName', 'phone', 'attending', 'side'])
  })

  it('reports name and side together', () => {
    expect(rsvpErrors({ ...valid, fullName: '', side: undefined }).map((e) => e.field)).toEqual(['fullName', 'side'])
  })
})
