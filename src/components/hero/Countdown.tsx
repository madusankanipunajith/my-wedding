import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { countdownState, countdownTicks, type CountdownState } from '../../lib/wedding-time'
import { ease } from '../../lib/motion'
import { useNow } from './useNow'

const UNITS = ['Days', 'Hours', 'Minutes', 'Seconds'] as const
const DASH = '–'

const tileClass =
  'rounded-md border border-border bg-surface shadow-[0_14px_30px_rgba(122,78,29,0.12)]'

/** Four tiles counting down to the wedding, or the message that replaces them once it has begun. */
export function Countdown({ weddingIso }: { weddingIso: string | null }) {
  const now = useNow((at) => countdownTicks(countdownState(at, weddingIso)))
  const state = countdownState(now, weddingIso)

  if (state.kind === 'today' || state.kind === 'married') {
    return (
      <p className={`${tileClass} mx-auto w-fit px-8 py-4 font-display text-display-md font-medium text-primary`}>
        {state.kind === 'today' ? 'Today is the day' : 'Just married'}
      </p>
    )
  }

  const values = tileValues(state)
  return (
    <div className="flex justify-center gap-2 sm:gap-2.5" aria-hidden={state.kind === 'tbd' || undefined}>
      {UNITS.map((unit, i) => (
        <div key={unit} className={`${tileClass} w-[clamp(64px,21.5vw,96px)] pt-3 pb-2.5`}>
          <span className="sr-only">
            {values[i]} {unit}
          </span>
          <Digits value={values[i]} />
          <span aria-hidden className="label-caps mt-1 block indent-[0.28em] whitespace-nowrap text-ink-muted">
            {unit}
          </span>
        </div>
      ))}
    </div>
  )
}

function tileValues(state: CountdownState): string[] {
  if (state.kind !== 'counting') return UNITS.map(() => DASH)
  return [state.days, state.hours, state.minutes, state.seconds].map((n) => String(n).padStart(2, '0'))
}

/** Each digit rolls on its own: the old one up and out, the new one up and in. */
function Digits({ value }: { value: string }) {
  const reduced = useReducedMotion()
  const transition = { duration: reduced ? 0 : 0.4, ease: ease.outSoft }
  const chars = [...value]

  return (
    <span aria-hidden className="flex h-[1em] justify-center overflow-hidden font-display text-countdown-digit font-medium text-primary">
      {chars.map((char, i) => (
        <span key={chars.length - i} className="inline-grid">
          <AnimatePresence initial={false}>
            <motion.span
              key={char}
              className="[grid-area:1/1]"
              initial={{ y: '100%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-100%' }}
              transition={transition}
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}
