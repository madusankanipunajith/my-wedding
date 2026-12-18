import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { ease } from '../lib/motion'
import { useMediaQuery } from './wishes/useMediaQuery'

/** Over the whole pass through the viewport the seal lags the scroll by 0.15 of a screen height. */
const PARALLAX = 0.15

/** The 56 px wax seal; it rotates in from −8° with a scale spring. Under reduced motion it only fades in. */
export function SealOrnament() {
  const reduced = useReducedMotion()
  return (
    <motion.img
      src="/brand/seal-mm.svg"
      alt=""
      aria-hidden
      width={56}
      height={56}
      className="block size-14 drop-shadow-[0_6px_8px_rgba(0,0,0,0.15)]"
      initial={reduced ? { opacity: 0 } : { opacity: 0, rotate: -8, scale: 0.6 }}
      whileInView={{ opacity: 1, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{
        opacity: { duration: 0.4, ease: ease.outSoft },
        rotate: { duration: 0.7, ease: ease.outSoft },
        scale: { type: 'spring', stiffness: 260, damping: 16 },
      }}
    />
  )
}

/** A seal straddling the boundary between two sections, drifting slower than the scroll from 768 px. */
export function SectionSeal() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const wide = useMediaQuery('(min-width: 768px)')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, (p) => (p - 0.5) * PARALLAX * window.innerHeight)

  return (
    <div ref={ref} aria-hidden className="relative z-10 -my-7 flex justify-center">
      <motion.div style={wide && !reduced ? { y } : undefined}>
        <SealOrnament />
      </motion.div>
    </div>
  )
}
