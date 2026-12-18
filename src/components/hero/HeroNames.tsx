import { motion } from 'motion/react'
import { ease } from '../../lib/motion'

/** The negative insets leave room for the Great Vibes swashes, so the write-in never clips them. */
const HIDDEN = { clipPath: 'inset(-30% 100% -30% -10%)', filter: 'blur(4px)' }
const SHOWN = { clipPath: 'inset(-30% -10% -30% -10%)', filter: 'blur(0px)' }

interface HeroNamesProps {
  groom: string
  bride: string
  /** The reveal has started. */
  started: boolean
  reduced: boolean
}

/**
 * Three lines on the tall crop, one line on the wide crop (same media query as the photo source).
 * One line is about 11.5 em wide, so on wide screens the size also scales with the width to fit.
 */
export function HeroNames({ groom, bride, started, reduced }: HeroNamesProps) {
  const show = started || reduced
  const writeIn = (delay: number, duration: number) => ({ duration, delay, ease: ease.inOutSilk })

  return (
    <h1
      id="hero-names"
      className="flex flex-col items-center font-script text-[clamp(50px,13.5vw,84px)] leading-[1.02] font-normal text-primary [@media(min-aspect-ratio:1/1)]:flex-row [@media(min-aspect-ratio:1/1)]:justify-center [@media(min-aspect-ratio:1/1)]:text-[clamp(40px,7.8vw,84px)] [@media(min-aspect-ratio:1/1)]:gap-[0.25em]"
    >
      <motion.span
        className="inline-block px-[0.18em]"
        initial={reduced ? SHOWN : HIDDEN}
        animate={show ? SHOWN : HIDDEN}
        transition={writeIn(0.3, 1.4)}
      >
        {groom}
      </motion.span>{' '}
      <motion.span
        className="inline-block px-[0.18em] text-[0.62em] text-accent-ink"
        initial={reduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
        animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.6, delay: 1.5, ease: [0.34, 1.56, 0.64, 1] }}
      >
        &amp;
      </motion.span>{' '}
      <motion.span
        className="inline-block px-[0.18em]"
        initial={reduced ? SHOWN : HIDDEN}
        animate={show ? SHOWN : HIDDEN}
        transition={writeIn(1.8, 1.5)}
      >
        {bride}
      </motion.span>
    </h1>
  )
}
