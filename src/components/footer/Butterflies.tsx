import { motion, useInView, useReducedMotion } from 'motion/react'
import { useId, useState, type ReactNode, type RefObject } from 'react'
import { BUTTERFLIES, flight, type ButterflySpec } from './butterflyFlight'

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
  const [landed, setLanded] = useState(false)
  const path = flight(spec.side)
  const last = path.x.length - 1
  const resting = { x: path.x[last], y: path.y[last], rotate: path.rotate[last], opacity: 1 }
  const wings: Wings = reduced ? 'folded' : landed ? 'folding' : flying ? 'beating' : 'open'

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
              ease: 'linear',
              times: path.times,
              opacity: { duration: path.duration, ease: 'linear', times: [0, 0.1, 1] },
            }
      }
      onAnimationComplete={() => flying && setLanded(true)}
    >
      <ButterflySvg wings={wings} />
    </motion.span>
  )
}

type Wings = 'open' | 'beating' | 'folding' | 'folded'

const WING_ORIGIN = { transformOrigin: '12px 11px' }

function wingStyle(wings: Wings) {
  if (wings === 'folding') return { ...WING_ORIGIN, scale: '0.3 1', transition: 'scale 400ms var(--ease-out-soft)' }
  if (wings === 'folded') return { ...WING_ORIGIN, scale: '0.3 1' }
  return WING_ORIGIN
}

/** A 24 × 20 butterfly seen from above: two wings of an upper and lower lobe each, a body and two antennae. */
function ButterflySvg({ wings }: { wings: Wings }) {
  const gradient = `butterfly-wing-${useId()}`
  const fill = `url(#${gradient})`
  const wingClass = wings === 'beating' ? 'animate-wing-beat' : undefined

  return (
    <svg viewBox="0 0 24 20" width="100%" className="block overflow-visible">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-wax-light)" />
          <stop offset="1" stopColor="var(--color-highlight-soft)" />
        </linearGradient>
      </defs>
      <g className={wingClass} style={wingStyle(wings)}>
        <path d="M11.4 9.5C9.5 4.8 5.6 1.6 2.1 1.4 0.2 1.3-0.3 3.4 0.6 5.6 1.7 8.4 5.4 10.5 11.4 10.6Z" fill={fill} />
        <path d="M11.4 11.2C7.2 11.1 3.6 12.6 3.1 15.3 2.8 17.4 4.4 18.9 6.4 18.3 8.8 17.6 10.8 14.8 11.5 12.2Z" fill={fill} />
      </g>
      <g className={wingClass} style={wingStyle(wings)}>
        <path d="M12.6 9.5C14.5 4.8 18.4 1.6 21.9 1.4 23.8 1.3 24.3 3.4 23.4 5.6 22.3 8.4 18.6 10.5 12.6 10.6Z" fill={fill} />
        <path d="M12.6 11.2C16.8 11.1 20.4 12.6 20.9 15.3 21.2 17.4 19.6 18.9 17.6 18.3 15.2 17.6 13.2 14.8 12.5 12.2Z" fill={fill} />
      </g>
      <rect x="11.25" y="6.5" width="1.5" height="10" rx="0.75" fill="var(--color-accent-ink)" />
      <path
        d="M11.6 7C11.2 4.8 10.2 3.2 8.8 2.4M12.4 7C12.8 4.8 13.8 3.2 15.2 2.4"
        fill="none"
        stroke="var(--color-accent-ink)"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
