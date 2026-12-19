import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useId, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { BUTTERFLIES, LANDING, flight, flightSeconds, phases, type ButterflySpec, type Phase } from './butterflyFlight'

interface Props {
  /** The footer; the flight starts when half of it is first in view. */
  footerRef: RefObject<HTMLElement | null>
  /** The seal. */
  children: ReactNode
  /** Overrides the user's reduced-motion setting (tests). */
  reduced?: boolean
}

/** Two butterflies that fly in once and land on the footer seal. Under reduced motion they are already resting. */
export function Butterflies({ footerRef, children, reduced: reducedProp }: Props) {
  const prefersReduced = useReducedMotion()
  const reduced = reducedProp ?? prefersReduced ?? false
  const inView = useInView(footerRef, { amount: 0.5, once: true })

  return (
    <div className="relative mx-auto size-[76px]">
      {children}
      {BUTTERFLIES.map((spec) => (
        <FlyingButterfly key={spec.side} spec={spec} reduced={reduced} flying={inView && !reduced} />
      ))}
    </div>
  )
}

function FlyingButterfly({ spec, reduced, flying }: { spec: ButterflySpec; reduced: boolean; flying: boolean }) {
  const [phase, setPhase] = useState<Phase>('waiting')
  const path = flight(spec.side)
  const last = path.x.length - 1
  const resting = { x: path.x[last], y: path.y[last], rotate: path.rotate[last], opacity: 1 }
  const flightShare = flightSeconds(spec.side) / path.duration

  useEffect(() => {
    if (!flying) return
    const timers = phases(spec.side).map(({ phase, at }) => setTimeout(() => setPhase(phase), at))
    return () => timers.forEach(clearTimeout)
  }, [flying, spec.side])

  const wings: Phase = reduced ? 'resting' : flying && phase === 'waiting' ? 'beating' : phase

  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute block"
      style={{ width: spec.span, ...spec.spot }}
      initial={reduced ? resting : { x: path.x[0], y: path.y[0], rotate: path.rotate[0], opacity: 0 }}
      animate={reduced ? resting : flying ? { x: path.x, y: path.y, rotate: path.rotate, opacity: [0, 1, 1] } : undefined}
      transition={
        reduced
          ? { duration: 0 }
          : {
              duration: path.duration,
              ease: path.ease,
              times: path.times,
              opacity: { duration: path.duration, ease: 'linear', times: [0, 0.1 * flightShare, 1] },
            }
      }
    >
      <ButterflySvg wings={wings} />
    </motion.span>
  )
}

const FOLDED = 80

const WING_CLASS: Partial<Record<Phase, string>> = {
  beating: 'animate-wing-beat',
  hovering: 'animate-wing-hover',
  flutter: 'animate-wing-flutter',
}

function wingStyle(wings: Phase, dir: 1 | -1): CSSProperties {
  const open = wings === 'waiting' || wings === 'beating' || wings === 'hovering'
  return {
    '--wing-dir': dir,
    transform: `rotateY(${open ? 0 : dir * FOLDED}deg)`,
    ...(wings === 'folding' && { transition: `transform ${LANDING.fold * 1000}ms var(--ease-out-soft)` }),
  } as CSSProperties
}

const UPPER_LEFT = 'M11.4 9.5C9.5 4.8 5.6 1.6 2.1 1.4 0.2 1.3-0.3 3.4 0.6 5.6 1.7 8.4 5.4 10.5 11.4 10.6Z'
const LOWER_LEFT = 'M11.4 11.2C7.2 11.1 3.6 12.6 3.1 15.3 2.8 17.4 4.4 18.9 6.4 18.3 8.8 17.6 10.8 14.8 11.5 12.2Z'
const UPPER_RIGHT = 'M12.6 9.5C14.5 4.8 18.4 1.6 21.9 1.4 23.8 1.3 24.3 3.4 23.4 5.6 22.3 8.4 18.6 10.5 12.6 10.6Z'
const LOWER_RIGHT = 'M12.6 11.2C16.8 11.1 20.4 12.6 20.9 15.3 21.2 17.4 19.6 18.9 17.6 18.3 15.2 17.6 13.2 14.8 12.5 12.2Z'

/**
 * A 24 × 20 butterfly seen from above. Each wing is its own element hinged at the body line (x = 12) and swings
 * about it in 3D; the body and antennae sit in a top layer.
 */
function ButterflySvg({ wings }: { wings: Phase }) {
  const gradient = `butterfly-wing-${useId()}`
  const fill = `url(#${gradient})`
  const wingClass = WING_CLASS[wings] ? ` ${WING_CLASS[wings]}` : ''

  return (
    <span className="relative block aspect-[24/20] w-full perspective-[60px]">
      <span className={`absolute inset-y-0 left-0 block w-1/2 origin-right${wingClass}`} style={wingStyle(wings, 1)}>
        <svg viewBox="0 0 12 20" width="100%" height="100%" className="block overflow-visible">
          <path d={UPPER_LEFT} fill={fill} />
          <path d={LOWER_LEFT} fill={fill} />
        </svg>
      </span>
      <span className={`absolute inset-y-0 right-0 block w-1/2 origin-left${wingClass}`} style={wingStyle(wings, -1)}>
        <svg viewBox="12 0 12 20" width="100%" height="100%" className="block overflow-visible">
          <path d={UPPER_RIGHT} fill={fill} />
          <path d={LOWER_RIGHT} fill={fill} />
        </svg>
      </span>
      <svg viewBox="0 0 24 20" width="100%" height="100%" className="absolute inset-0 block overflow-visible">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-wax-light)" />
            <stop offset="1" stopColor="var(--color-highlight-soft)" />
          </linearGradient>
        </defs>
        <rect x="11.25" y="6.5" width="1.5" height="10" rx="0.75" fill="var(--color-accent-ink)" />
        <path
          d="M11.6 7C11.2 4.8 10.2 3.2 8.8 2.4M12.4 7C12.8 4.8 13.8 3.2 15.2 2.4"
          fill="none"
          stroke="var(--color-accent-ink)"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
