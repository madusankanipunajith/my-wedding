import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef, useState, type ReactNode } from 'react'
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

/**
 * The script word in `accent-ink` above a `display-md` subtitle in `primary`. Once the subtitle has
 * faded in, a honey drop drips beneath it, and again each time the title comes back into view
 * (none under reduced motion).
 */
export function SectionTitle({ id, script, subtitle }: SectionTitleProps) {
  const reduced = useReducedMotion()
  const view = { once: true, amount: 0.2 } as const
  const title = useRef<HTMLDivElement>(null)
  const inView = useInView(title, { amount: 0.2 })
  const [subtitleShown, setSubtitleShown] = useState(false)
  const [drips, setDrips] = useState(0)

  // A fresh drip each time the shown title (re)enters view.
  const ready = inView && subtitleShown
  const [wasReady, setWasReady] = useState(ready)
  if (ready !== wasReady) {
    setWasReady(ready)
    if (ready) setDrips((n) => n + 1)
  }

  return (
    <div ref={title} className="relative mb-11 text-center">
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
        onAnimationComplete={() => setSubtitleShown(true)}
      >
        {subtitle}
      </motion.p>
      {!reduced && <HoneyDrop key={drips} falling={drips > 0} />}
    </div>
  )
}

/** The brand's honey drop (7 × 9 px, the hero cue's shape): forms, swells, drips 24 px and fades. */
function HoneyDrop({ falling }: { falling: boolean }) {
  return (
    <motion.span
      aria-hidden
      data-honey-drop
      className="pointer-events-none absolute top-full left-1/2 -ml-[3.5px] block h-[9px] w-[7px] rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-accent"
      initial={{ opacity: 0, scale: 0, y: 0 }}
      animate={falling ? { opacity: [0, 1, 1, 0], scale: [0, 1, 1, 1], y: [0, 0, 0, 24] } : undefined}
      transition={{ duration: 1.2, delay: 0.3, times: [0, 0.3, 0.45, 1], ease: ease.inOutSilk }}
    />
  )
}
