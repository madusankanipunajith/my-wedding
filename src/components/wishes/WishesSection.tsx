import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { reveal, revealDistance, stagger } from '../../lib/motion'
import { Section, SectionTitle } from '../Section'
import { fetchWishes, type Wish } from './fetchWishes'
import { useMediaQuery } from './useMediaQuery'
import { WishCard, WishSkeleton } from './WishCard'

const PAGE = 6
const TIMEOUT_MS = 20_000

type State = { kind: 'loading' } | { kind: 'ready'; wishes: Wish[] } | { kind: 'failed' }

export function WishesSection() {
  const [state, setState] = useState<State>({ kind: 'loading' })
  const desktop = useMediaQuery('(min-width: 768px)')

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    fetchWishes(controller.signal).then((outcome) => {
      clearTimeout(timer)
      if (cancelled) return
      setState(outcome.kind === 'ok' ? { kind: 'ready', wishes: outcome.wishes } : { kind: 'failed' })
    })
    return () => {
      cancelled = true
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  if (state.kind === 'failed') return null

  return (
    <Section id="wishes" labelledBy="wishes-title">
      <SectionTitle id="wishes-title" script="Wishes" subtitle="Love from our people" />
      {state.kind === 'loading' ? (
        <Skeletons desktop={desktop} />
      ) : state.wishes.length === 0 ? (
        <EmptyWall />
      ) : desktop ? (
        <Masonry wishes={state.wishes} />
      ) : (
        <SwipeRow wishes={state.wishes} />
      )}
    </Section>
  )
}

function Skeletons({ desktop }: { desktop: boolean }) {
  return (
    <div aria-busy="true" className={desktop ? 'grid grid-cols-3 gap-5' : 'flex gap-4 overflow-hidden'}>
      <span className="sr-only">Loading wishes</span>
      {[0, 1, 2].map((i) => (
        <WishSkeleton key={i} className={desktop ? '' : 'w-[85%] shrink-0'} />
      ))}
    </div>
  )
}

function EmptyWall() {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="mx-auto max-w-text text-center"
      initial={{ opacity: 0, y: reduced ? 0 : revealDistance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reveal}
    >
      <p className="font-display text-quote font-medium text-ink italic">Be the first to leave a wish</p>
      <a
        href="#rsvp"
        className="label-caps mt-6 inline-flex min-h-12 items-center justify-center rounded-full border border-accent px-7 text-primary transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:translate-none!"
      >
        Leave a wish
      </a>
    </motion.div>
  )
}

/** Phone layout: one native scroll-snap row. It moves only under the guest's finger, wheel or arrow keys. */
function SwipeRow({ wishes }: { wishes: Wish[] }) {
  const reduced = useReducedMotion()
  const row = useRef<HTMLUListElement>(null)

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const el = row.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    event.preventDefault()
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0')
    el.scrollBy({ left: event.key === 'ArrowRight' ? step : -step, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <motion.div
      role="region"
      aria-label="Wishes from our guests, swipe or use the arrow keys to see more"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="-mx-gutter rounded-lg"
      initial={{ opacity: 0, y: reduced ? 0 : revealDistance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={reveal}
    >
      <ul
        ref={row}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-gutter px-gutter pt-1 pb-6"
      >
        {wishes.map((wish, i) => (
          <li key={i} className="w-[85%] shrink-0 snap-start">
            <WishCard wish={wish} className="h-full" />
          </li>
        ))}
      </ul>
    </motion.div>
  )
}

/** Desktop layout: CSS columns, six at a time. */
function Masonry({ wishes }: { wishes: Wish[] }) {
  const reduced = useReducedMotion()
  const [visible, setVisible] = useState(PAGE)
  const shown = wishes.slice(0, visible)

  return (
    <>
      <ul className="columns-2 gap-5 lg:columns-3">
        {shown.map((wish, i) => (
          <motion.li
            key={i}
            className="mb-5 break-inside-avoid"
            initial={{ opacity: 0, y: reduced ? 0 : revealDistance }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ ...reveal, delay: (i % PAGE) * stagger }}
          >
            <WishCard wish={wish} />
          </motion.li>
        ))}
      </ul>
      {visible < wishes.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + PAGE)}
            className="label-caps inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-accent bg-transparent px-7 text-primary transition-[translate,scale,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97] motion-reduce:translate-none! motion-reduce:scale-none!"
          >
            Show more
          </button>
        </div>
      )}
    </>
  )
}
