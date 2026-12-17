import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { ease } from '../lib/motion'

interface SectionProps {
  id: string
  band?: boolean
  labelledBy?: string
  children: ReactNode
}

/** Content section: `band` uses the warmer `surface-alt` background so sections alternate. */
export function Section({ id, band = false, labelledBy, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`scroll-mt-16 px-gutter py-section md:px-gutter-desktop md:py-section-desktop ${band ? 'bg-surface-alt' : 'bg-surface'}`}
    >
      <div className="mx-auto max-w-content">{children}</div>
    </section>
  )
}

interface SectionTitleProps {
  id?: string
  script: string
  subtitle: string
}

/** The script word in `accent-ink` above a `display-md` subtitle in `primary`. */
export function SectionTitle({ id, script, subtitle }: SectionTitleProps) {
  const reduced = useReducedMotion()
  const view = { once: true, amount: 0.2 } as const

  return (
    <div className="mb-11 text-center">
      <motion.h2
        id={id}
        className="font-script text-script-section font-normal text-accent-ink"
        initial={reduced ? { opacity: 0 } : { opacity: 0, letterSpacing: '0.08em' }}
        whileInView={reduced ? { opacity: 1 } : { opacity: 1, letterSpacing: '0em' }}
        viewport={view}
        transition={{ duration: reduced ? 0.4 : 0.9, ease: ease.outSoft }}
      >
        {script}
      </motion.h2>
      <motion.p
        className="mt-1.5 font-display text-display-md font-medium text-primary"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={view}
        transition={{ duration: reduced ? 0.4 : 0.9, delay: 0.15, ease: ease.outSoft }}
      >
        {subtitle}
      </motion.p>
    </div>
  )
}
