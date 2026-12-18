import { motion, useReducedMotion, type Variants } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ease } from '../../lib/motion'
import type { WeddingWeek } from '../../lib/wedding-week'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const BEAT_AFTER_MS = 1600
const HEART =
  'M12 20.6C12 20.6 2.6 14.9 2.6 8.8 2.6 6 4.8 3.8 7.5 3.8c1.9 0 3.5 1.1 4.5 2.7 1-1.6 2.6-2.7 4.5-2.7 2.7 0 4.9 2.2 4.9 5 0 6.1-9.4 11.8-9.4 11.8z'

const drawn = { pathLength: 1, fillOpacity: 0.9 }
const draw: Variants = {
  hidden: { pathLength: 0, fillOpacity: 0 },
  shown: {
    ...drawn,
    transition: {
      pathLength: { duration: 1.1, delay: 0.3, ease: ease.inOutSilk },
      fillOpacity: { duration: 0.8, delay: 1.2, ease: ease.inOutSilk },
    },
  },
}
const still: Variants = { hidden: drawn, shown: drawn }

/**
 * The wedding week, Monday first, with the day inside a heart that draws itself, fills, then beats.
 * Decorative: the date is written out above it.
 */
export function WeekStrip({ week }: { week: WeddingWeek }) {
  const reduced = useReducedMotion() ?? false
  const [beating, setBeating] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function onEnter() {
    if (reduced || timer.current !== undefined) return
    timer.current = window.setTimeout(() => setBeating(true), BEAT_AFTER_MS)
  }

  return (
    <motion.div
      aria-hidden
      className="mt-2.5 mb-[22px] grid grid-cols-7 gap-1 text-center"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
      onViewportEnter={onEnter}
    >
      {DAYS.map((day) => (
        <span key={day} className="text-[10px] tracking-[0.14em] text-ink-muted uppercase">
          {day}
        </span>
      ))}
      {week.dates.map((date, i) => {
        const day = Number(date.slice(8))
        if (i !== week.weddingIndex) {
          return (
            <span key={date} className="font-display text-[22px] leading-[2] font-medium">
              {day}
            </span>
          )
        }
        return (
          <span
            key={date}
            data-wedding-day
            className="relative isolate font-display text-[22px] leading-[2] font-semibold text-primary"
          >
            {day}
            <svg
              viewBox="0 0 24 24"
              className={`absolute top-[54%] left-1/2 -z-10 size-[58px] -translate-x-1/2 -translate-y-1/2 overflow-visible ${
                beating && !reduced ? 'animate-heartbeat motion-reduce:animate-none' : ''
              }`}
            >
              <motion.path
                d={HEART}
                className="fill-highlight-soft stroke-highlight"
                strokeWidth={1.3}
                strokeLinejoin="round"
                variants={reduced ? still : draw}
              />
            </svg>
          </span>
        )
      })}
    </motion.div>
  )
}
