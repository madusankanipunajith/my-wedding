import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { DWELL_MS, isRunning, nearestIndex, nextIndex, startsFreshCountdown } from './slideshow'

const SETTLE_MS = 120

type Options = {
  row: RefObject<HTMLElement | null>
  region: RefObject<HTMLElement | null>
  count: number
  reduced: boolean
}

type Row = Pick<HTMLElement, 'children' | 'scrollLeft' | 'scrollTo' | 'dispatchEvent'>

function cardOffsets(row: Pick<HTMLElement, 'children'>): number[] {
  const cards = Array.from(row.children) as HTMLElement[]
  const first = cards[0]
  return first ? cards.map((card) => card.offsetLeft - first.offsetLeft) : []
}

/** Brings card `i` to the start edge; the scroll-settle listener then marks it active. */
export function scrollToCard(row: Row, i: number, reduced: boolean) {
  const left = cardOffsets(row)[i]
  if (left === undefined) return
  if (Math.abs(row.scrollLeft - left) < 1) {
    row.dispatchEvent(new Event('scroll'))
    return
  }
  row.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' })
}

/**
 * Phone wishes slideshow: one countdown that advances the row every `DWELL_MS`, held while the row is touched,
 * keyboard-focused, under half on screen, in a hidden tab, paused or under reduced motion.
 * `cycle` goes up whenever a fresh countdown starts, so the progress fill can restart from empty.
 */
export function useWishSlideshow({ row, region, count, reduced }: Options) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [touching, setTouching] = useState(false)
  const [focused, setFocused] = useState(false)
  const [inView, setInView] = useState(false)
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  const [cycle, setCycle] = useState(0)

  const running = isRunning({ count, reduced, paused, touching, focused, inView, tabVisible })
  const runningRef = useRef(running)
  useEffect(() => {
    runningRef.current = running
  }, [running])

  // Every release (hold ends, play pressed) starts a fresh countdown.
  const [wasRunning, setWasRunning] = useState(running)
  if (running !== wasRunning) {
    setWasRunning(running)
    if (startsFreshCountdown(wasRunning, running)) setCycle((c) => c + 1)
  }

  // Whatever moved the row (timer, dot, swipe, arrow keys), the card that settles at the start edge becomes active.
  useEffect(() => {
    const el = row.current
    if (!el || count < 2) return
    let settle = 0
    const onScroll = () => {
      clearTimeout(settle)
      settle = window.setTimeout(() => {
        setActive(nearestIndex(cardOffsets(el), el.scrollLeft))
        if (runningRef.current) setCycle((c) => c + 1)
      }, SETTLE_MS)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(settle)
      el.removeEventListener('scroll', onScroll)
    }
  }, [row, count])

  // Touch events keep the hold through a native pan, which cancels pointer events as soon as it starts.
  useEffect(() => {
    const el = row.current
    if (!el || count < 2) return
    const press = () => setTouching(true)
    const release = () => setTouching(false)
    el.addEventListener('touchstart', press, { passive: true })
    el.addEventListener('pointerdown', press)
    window.addEventListener('touchend', release)
    window.addEventListener('touchcancel', release)
    window.addEventListener('pointerup', release)
    return () => {
      el.removeEventListener('touchstart', press)
      el.removeEventListener('pointerdown', press)
      window.removeEventListener('touchend', release)
      window.removeEventListener('touchcancel', release)
      window.removeEventListener('pointerup', release)
    }
  }, [row, count])

  // Only keyboard focus holds the row; a tap also focuses the region but is covered by the touch hold.
  useEffect(() => {
    const el = region.current
    if (!el || count < 2) return
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Element
      let keyboard = true
      try {
        keyboard = target.matches(':focus-visible')
      } catch {
        // Browsers without :focus-visible treat every focus as a hold.
      }
      setFocused(keyboard)
    }
    const onFocusOut = (event: FocusEvent) => {
      if (!el.contains(event.relatedTarget as Node | null)) setFocused(false)
    }
    el.addEventListener('focusin', onFocusIn)
    el.addEventListener('focusout', onFocusOut)
    return () => {
      el.removeEventListener('focusin', onFocusIn)
      el.removeEventListener('focusout', onFocusOut)
    }
  }, [region, count])

  useEffect(() => {
    const el = row.current
    if (!el || count < 2 || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.5), { threshold: 0.5 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [row, count])

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const goTo = (i: number) => {
    if (row.current) scrollToCard(row.current, i, reduced)
  }

  useEffect(() => {
    const el = row.current
    if (!running || !el) return
    const timer = setTimeout(() => scrollToCard(el, nextIndex(active, count), reduced), DWELL_MS)
    return () => clearTimeout(timer)
  }, [row, running, active, cycle, count, reduced])

  const togglePause = useCallback(() => setPaused((p) => !p), [])

  return { active: Math.min(active, Math.max(count - 1, 0)), paused, running, cycle, togglePause, goTo }
}
