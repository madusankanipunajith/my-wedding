import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type FormEvent } from 'react'
import { ease } from '../../lib/motion'
import { LIMITS, MESSAGES, rsvpErrors, type RsvpField } from '../../lib/rsvp'
import { ChipGroup } from './ChipGroup'
import { Field, Underline } from './Field'
import { HoneyDrops } from './HoneyDrops'
import type { RsvpValues } from './rsvpValues'
import { Stepper } from './Stepper'
import { submitRsvp, type RsvpPayload } from './submitRsvp'

interface RsvpFormProps {
  values: RsvpValues
  onChange: (values: RsvpValues) => void
  onAccepted: () => void
}

const ATTENDING = [
  { value: 'yes', label: 'Joyfully yes' },
  { value: 'no', label: 'Sadly no' },
] as const

const SIDES = [
  { value: 'bride', label: 'Bride' },
  { value: 'groom', label: 'Groom' },
] as const

const IDS: Record<RsvpField, string> = {
  fullName: 'rsvp-name',
  phone: 'rsvp-phone',
  attending: 'rsvp-attending',
  guestCount: 'rsvp-guests',
  side: 'rsvp-side',
  wish: 'rsvp-wish',
}

const errorId = (field: RsvpField) => `${IDS[field]}-error`

function focusField(field: RsvpField) {
  const el = document.getElementById(IDS[field])
  if (!el) return
  if (el.matches('input, textarea')) el.focus()
  else el.querySelector<HTMLElement>('[tabindex="0"], button:not([aria-disabled="true"])')?.focus()
}

function toPayload(v: RsvpValues): Partial<RsvpPayload> {
  return {
    fullName: v.fullName,
    phone: v.phone,
    attending: v.attending === null ? undefined : v.attending === 'yes',
    guestCount: v.guestCount,
    side: v.side ?? undefined,
    wish: v.wish,
    website: v.website,
  }
}

export function RsvpForm({ values, onChange, onAccepted }: RsvpFormProps) {
  const reduced = useReducedMotion()
  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)
  const [errors, setErrors] = useState<Partial<Record<RsvpField, string>>>({})
  const [shakes, setShakes] = useState<Partial<Record<RsvpField, number>>>({})
  const [formError, setFormError] = useState<string | null>(null)

  function update<K extends keyof RsvpValues>(key: K, value: RsvpValues[K]) {
    const next = { ...values, [key]: value }
    if (key === 'attending' && value === 'yes' && values.attending !== 'yes') next.guestCount = LIMITS.guestsMin
    onChange(next)
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key as RsvpField]
        return next
      })
    }
  }

  function showFieldErrors(list: { field: RsvpField; message: string }[]) {
    setErrors(Object.fromEntries(list.map((e) => [e.field, e.message])))
    setShakes((prev) => {
      const next = { ...prev }
      for (const { field } of list) next[field] = (next[field] ?? 0) + 1
      return next
    })
    focusField(list[0].field)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sendingRef.current) return

    const payload = toPayload(values)
    const invalid = rsvpErrors(payload)
    if (invalid.length) {
      setFormError(null)
      showFieldErrors(invalid)
      return
    }

    sendingRef.current = true
    setSending(true)
    setFormError(null)
    const outcome = await submitRsvp(payload as RsvpPayload)
    sendingRef.current = false
    setSending(false)

    if (outcome.kind === 'accepted') onAccepted()
    else if (outcome.kind === 'field') showFieldErrors([outcome])
    else setFormError(outcome.kind === 'rateLimited' ? MESSAGES.rateLimited : MESSAGES.sendFailed)
  }

  const describe = (field: RsvpField, extra?: string) =>
    [errors[field] ? errorId(field) : null, extra].filter(Boolean).join(' ') || undefined

  const field = (name: RsvpField) => ({
    error: errors[name],
    errorId: errorId(name),
    shakeToken: shakes[name] ?? 0,
  })

  const wishLeft = LIMITS.wishMax - values.wish.length

  return (
    <form noValidate onSubmit={onSubmit} aria-label="RSVP">
      <Field label="Full name" htmlFor={IDS.fullName} {...field('fullName')}>
        <Underline invalid={!!errors.fullName}>
          {(className) => (
            <input
              id={IDS.fullName}
              className={className}
              autoComplete="name"
              maxLength={LIMITS.nameMax}
              value={values.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              aria-invalid={!!errors.fullName || undefined}
              aria-describedby={describe('fullName')}
              required
            />
          )}
        </Underline>
      </Field>

      <Field
        label="Phone"
        htmlFor={IDS.phone}
        {...field('phone')}
        footer={
          <p id="rsvp-phone-hint" className="mt-1.5 text-sm text-ink-muted">
            Numbers outside Sri Lanka start with +
          </p>
        }
      >
        <Underline invalid={!!errors.phone}>
          {(className) => (
            <input
              id={IDS.phone}
              className={className}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => update('phone', e.target.value)}
              aria-invalid={!!errors.phone || undefined}
              aria-describedby={describe('phone', 'rsvp-phone-hint')}
              required
            />
          )}
        </Underline>
      </Field>

      <Field label="Will you attend?" labelId="rsvp-attending-label" {...field('attending')}>
        <ChipGroup
          id={IDS.attending}
          labelId="rsvp-attending-label"
          options={ATTENDING}
          value={values.attending}
          onChange={(v) => update('attending', v)}
          invalid={!!errors.attending}
          describedBy={describe('attending')}
        />
      </Field>

      <AnimatePresence initial={false}>
        {values.attending === 'yes' && (
          <motion.div
            key="guests"
            className="-mx-1.5 overflow-hidden px-1.5"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.3, ease: ease.outSoft }}
          >
            <div className="pt-1.5">
              <Field label="Number of guests" labelId="rsvp-guests-label" {...field('guestCount')}>
                <Stepper
                  id={IDS.guestCount}
                  labelId="rsvp-guests-label"
                  value={values.guestCount}
                  min={LIMITS.guestsMin}
                  max={LIMITS.guestsMax}
                  onChange={(v) => update('guestCount', v)}
                  describedBy={describe('guestCount')}
                />
              </Field>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Field label="Guest of" labelId="rsvp-side-label" {...field('side')}>
        <ChipGroup
          id={IDS.side}
          labelId="rsvp-side-label"
          options={SIDES}
          value={values.side}
          onChange={(v) => update('side', v)}
          invalid={!!errors.side}
          describedBy={describe('side')}
        />
      </Field>

      <Field
        label="A wish for us (optional)"
        htmlFor={IDS.wish}
        {...field('wish')}
        footer={
          <p id="rsvp-wish-count" className="mt-1.5 text-right text-sm text-ink-muted">
            {wishLeft} of {LIMITS.wishMax} characters left
          </p>
        }
      >
        <Underline invalid={!!errors.wish}>
          {(className) => (
            <textarea
              id={IDS.wish}
              className={`${className} resize-y`}
              rows={3}
              maxLength={LIMITS.wishMax}
              value={values.wish}
              onChange={(e) => update('wish', e.target.value)}
              aria-invalid={!!errors.wish || undefined}
              aria-describedby={describe('wish', 'rsvp-wish-count')}
            />
          )}
        </Underline>
      </Field>

      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="rsvp-website">Website</label>
        <input
          id="rsvp-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => update('website', e.target.value)}
        />
      </div>

      {formError && (
        <p role="alert" className="mb-3 text-center text-sm text-error">
          {formError}
        </p>
      )}

      <button
        type="submit"
        aria-busy={sending || undefined}
        className="label-caps relative inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-7 text-on-primary transition-[translate,scale,box-shadow] duration-200 after:absolute after:inset-x-0 after:top-full after:h-1 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97] motion-reduce:translate-none! motion-reduce:scale-none!"
      >
        {sending ? (
          <>
            <HoneyDrops />
            <span className="sr-only">Sending</span>
          </>
        ) : (
          'Send RSVP'
        )}
      </button>
    </form>
  )
}
