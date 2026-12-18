import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { reveal, revealDistance, stagger } from '../../lib/motion'
import { Section, SectionTitle } from '../Section'
import { fetchWishes, type Wish } from './fetchWishes'
import { useMediaQuery } from './useMediaQuery'
import { useWishSlideshow } from './useWishSlideshow'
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

const cardActive =
  'opacity-100 scale-100 shadow-[0_0_0_1px_rgba(212,162,76,.35),0_14px_34px_rgba(201,139,139,.28)] wish-light-on'
const cardInactive = 'opacity-62 scale-96'

/**
 * Phone layout: one native scroll-snap row that moves under the guest's finger, wheel or arrow keys, and also
 * glides to the next wish every 5 s (see `useWishSlideshow`). The card at the start edge is highlighted;
 * dots and a pause/play button sit below, outside the region, so using them never holds the row.
 */
export function SwipeRow({ wishes }: { wishes: Wish[] }) {
  const reduced = useReducedMotion() ?? false
  const row = useRef<HTMLUListElement>(null)
  const region = useRef<HTMLDivElement>(null)
  const slideshow = useWishSlideshow({ row, region, count: wishes.length, reduced })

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
    <>
      <motion.div
        ref={region}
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
          className="scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-px-gutter -mt-4 -mb-6 px-gutter pt-5 pb-12"
        >
          {wishes.map((wish, i) => (
            <li
              key={i}
              className={`wish-light relative w-[85%] shrink-0 snap-start rounded-lg transition-[opacity,scale,box-shadow] duration-500 ease-out-soft motion-reduce:transition-[opacity,box-shadow] ${i === slideshow.active ? cardActive : cardInactive}`}
            >
              <WishCard wish={wish} className="h-full" />
            </li>
          ))}
        </ul>
      </motion.div>
      {wishes.length >= 2 && <WishNav count={wishes.length} reduced={reduced} {...slideshow} />}
    </>
  )
}

type WishNavProps = {
  count: number
  reduced: boolean
  active: number
  paused: boolean
  running: boolean
  cycle: number
  togglePause: () => void
  goTo: (i: number) => void
}

/** Progress dots (a tab list that jumps to each wish) and the pause/play button, hidden under reduced motion. */
export function WishNav({ count, reduced, active, paused, running, cycle, togglePause, goTo }: WishNavProps) {
  return (
    <div className="flex items-center justify-center gap-3">
      <div role="tablist" aria-label="Wishes" className="flex items-center gap-2">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Wish ${i + 1} of ${count}`}
            onClick={() => goTo(i)}
            className="grid min-h-12 min-w-6 cursor-pointer place-items-center border-0 bg-transparent p-0"
          >
            <span
              className={`relative block h-[9px] overflow-hidden rounded-full border border-accent transition-[width,background-color] duration-400 ease-out-soft ${
                i === active ? 'w-7 bg-accent/25' : i < active ? 'w-[9px] bg-accent/35' : 'w-[9px] bg-transparent'
              }`}
            >
              {i === active && (
                <span
                  key={cycle}
                  className={`absolute inset-0 origin-left bg-accent ${reduced ? 'scale-x-100' : 'animate-wish-fill'}`}
                  style={reduced ? undefined : { animationPlayState: running ? 'running' : 'paused' }}
                />
              )}
            </span>
          </button>
        ))}
      </div>
      {!reduced && (
        <button
          type="button"
          aria-pressed={paused}
          aria-label={paused ? 'Play the wishes slideshow' : 'Pause the wishes slideshow'}
          onClick={togglePause}
          className="grid size-12 cursor-pointer place-items-center rounded-full border border-border bg-transparent p-0 text-xs text-primary"
        >
          <span aria-hidden="true">{paused ? '\u25B6\uFE0E' : '\u275A\u275A'}</span>
        </button>
      )}
    </div>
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
