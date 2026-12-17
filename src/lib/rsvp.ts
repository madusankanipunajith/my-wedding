export const LIMITS = {
  nameMax: 100,
  wishMax: 500,
  guestsMin: 1,
  guestsMax: 8,
} as const

export type Side = 'bride' | 'groom'

export type RsvpField = 'fullName' | 'phone' | 'attending' | 'guestCount' | 'side' | 'wish'

export interface RsvpValue {
  fullName: string
  phone: string
  attending: boolean
  guestCount: number
  side: Side
  wish: string | null
}

export interface FieldError {
  field: RsvpField
  message: string
}

export type RsvpValidation = { ok: true; value: RsvpValue } | ({ ok: false } & FieldError)

export const MESSAGES = {
  fullName: 'Please enter your full name',
  fullNameLong: `Please keep your name to ${LIMITS.nameMax} characters`,
  phone: 'Please enter a valid phone number',
  attending: 'Please tell us if you can attend',
  guestCount: `Please choose ${LIMITS.guestsMin} to ${LIMITS.guestsMax} guests`,
  side: 'Please choose bride or groom',
  wish: `Please keep your wish to ${LIMITS.wishMax} characters`,
  rateLimited: 'Too many attempts — please try again in a few minutes.',
  sendFailed: "Couldn't send — please try again",
} as const

/**
 * A number without a country code is read as Sri Lankan: "0", "+94" or "+940" then 9 digits
 * becomes "+94XXXXXXXXX". Any other "+" then 8–15 digits is kept. Everything else is invalid.
 */
export function normalizePhone(raw: string): string | null {
  const compact = raw.replace(/[\s\-()]/g, '')
  const local = /^(?:0|\+940?)(\d{9})$/.exec(compact)
  if (local) return `+94${local[1]}`
  if (/^\+\d{8,15}$/.test(compact)) return compact
  return null
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input)
}

function readText(input: Record<string, unknown>, key: string): string {
  const v = input[key]
  return typeof v === 'string' ? v.trim() : ''
}

/** Every failing field, in form order. */
export function rsvpErrors(input: unknown): FieldError[] {
  const body = isRecord(input) ? input : {}
  const errors: FieldError[] = []

  const fullName = readText(body, 'fullName')
  if (!fullName) errors.push({ field: 'fullName', message: MESSAGES.fullName })
  else if (fullName.length > LIMITS.nameMax) errors.push({ field: 'fullName', message: MESSAGES.fullNameLong })

  const phone = readText(body, 'phone')
  if (!phone || normalizePhone(phone) === null) errors.push({ field: 'phone', message: MESSAGES.phone })

  const attending = body.attending
  if (typeof attending !== 'boolean') errors.push({ field: 'attending', message: MESSAGES.attending })

  if (attending === true) {
    const count = body.guestCount
    if (
      typeof count !== 'number' ||
      !Number.isInteger(count) ||
      count < LIMITS.guestsMin ||
      count > LIMITS.guestsMax
    ) {
      errors.push({ field: 'guestCount', message: MESSAGES.guestCount })
    }
  }

  if (body.side !== 'bride' && body.side !== 'groom') errors.push({ field: 'side', message: MESSAGES.side })

  const wish = body.wish
  if (wish !== undefined && wish !== null && (typeof wish !== 'string' || wish.trim().length > LIMITS.wishMax)) {
    errors.push({ field: 'wish', message: MESSAGES.wish })
  }

  return errors
}

export function validateRsvp(input: unknown): RsvpValidation {
  const [first] = rsvpErrors(input)
  if (first) return { ok: false, ...first }

  const body = input as Record<string, unknown>
  const attending = body.attending as boolean
  const wish = readText(body, 'wish')
  return {
    ok: true,
    value: {
      fullName: readText(body, 'fullName'),
      phone: normalizePhone(readText(body, 'phone')) as string,
      attending,
      guestCount: attending ? (body.guestCount as number) : 0,
      side: body.side as Side,
      wish: wish || null,
    },
  }
}
