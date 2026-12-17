import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { ease } from '../../lib/motion'

interface RsvpThanksProps {
  firstName: string
  attending: boolean
  onEdit: () => void
}

const PETALS = [
  { x: -120, drift: -30, delay: 0, size: 10 },
  { x: -70, drift: 20, delay: 0.12, size: 8 },
  { x: -25, drift: -15, delay: 0.05, size: 11 },
  { x: 20, drift: 25, delay: 0.2, size: 9 },
  { x: 65, drift: -20, delay: 0.08, size: 10 },
  { x: 110, drift: 15, delay: 0.16, size: 8 },
  { x: 0, drift: 30, delay: 0.26, size: 7 },
]

export function RsvpThanks({ firstName, attending, onEdit }: RsvpThanksProps) {
  const reduced = useReducedMotion()
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <div className="relative py-6 text-center">
      {!reduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
          {PETALS.map((p, i) => (
            <motion.span
              key={i}
              className={`absolute block rounded-[60%_40%_60%_40%] ${i % 2 ? 'bg-highlight' : 'bg-highlight-soft'}`}
              style={{ width: p.size, height: p.size * 1.4 }}
              initial={{ x: p.x, y: 0, opacity: 0, rotate: 0 }}
              animate={{ x: p.x + p.drift, y: -220, opacity: [0, 1, 1, 0], rotate: p.drift * 4 }}
              transition={{ duration: 1.5, delay: 0.5 + p.delay, ease: ease.outSoft }}
            />
          ))}
        </div>
      )}

      <svg viewBox="0 0 56 56" className="mx-auto size-14" aria-hidden="true">
        <motion.circle
          cx="28"
          cy="28"
          r="26"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="1.5"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, ease: ease.inOutSilk }}
        />
        <motion.path
          d="M17 29 l7 7 l15 -16"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.45, ease: ease.inOutSilk }}
        />
      </svg>

      <h3
        ref={heading}
        tabIndex={-1}
        className="mt-5 font-display text-display-md font-medium text-primary outline-none"
      >
        Thank you, {firstName}!
      </h3>
      <p className="mx-auto mt-2 max-w-text text-ink">
        {attending ? "We can't wait to celebrate with you" : "You'll be missed — thank you for letting us know"}
      </p>
      <button
        type="button"
        onClick={onEdit}
        className="label-caps relative mt-8 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-accent bg-transparent px-7 text-primary transition-[translate,scale,box-shadow] duration-200 after:absolute after:inset-x-0 after:top-full after:h-1 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97] motion-reduce:translate-none! motion-reduce:scale-none!"
      >
        Change my reply
      </button>
    </div>
  )
}
