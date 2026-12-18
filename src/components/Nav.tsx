import { useEffect, useState } from 'react'
import { content, type SiteContent } from '../content'
import { shownSections } from '../lib/sections'

/** Scrolling down this far below the hero (or below the last turn upwards) slides the bar away. */
const HIDE_AFTER_PX = 80

/**
 * Hidden while any of the hero is in view; slides in once it leaves, away on scrolling down 80 px,
 * and back on scrolling up. At most 64 px tall, so `scroll-mt-16` keeps section titles clear of it.
 */
export function Nav({ site = content, inert }: { site?: Pick<SiteContent, 'gallery'>; inert?: boolean }) {
  const shown = useNavShown()

  return (
    <nav
      aria-label="Sections"
      inert={inert}
      className={`fixed inset-x-0 top-0 z-20 flex h-16 items-center gap-3.5 border-b border-border bg-surface/90 pr-2 pl-[max(16px,env(safe-area-inset-left))] transition-transform duration-250 ease-out-soft focus-within:translate-y-0 motion-reduce:transition-none ${
        shown ? 'translate-y-0' : '-translate-y-[110%]'
      }`}
    >
      <a href="#top" aria-label="Back to the top" className="grid size-12 shrink-0 place-items-center">
        <img src="/brand/seal-mm.svg" alt="" width={34} height={34} className="size-[34px]" />
      </a>
      <ul className="scrollbar-none m-0 flex min-w-0 list-none gap-1 overflow-x-auto p-0 md:mx-auto md:gap-3">
        {shownSections(site).map((section) => (
          <li key={section.id} className="shrink-0">
            <a
              href={`#${section.id}`}
              className="inline-flex min-h-12 items-center px-2 text-[11px] font-medium tracking-[0.2em] whitespace-nowrap text-ink-muted uppercase no-underline hover:text-primary"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function useNavShown(): boolean {
  const [heroVisible, setHeroVisible] = useState(true)
  const [hiddenByScroll, setHiddenByScroll] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    /** Where the current run of scrolling down began: the hero's exit or the last turn upwards. */
    let downFrom = last
    let up = false
    let heroInView = true

    const hero = document.getElementById('top')
    const observer = hero
      ? new IntersectionObserver(([entry]) => {
          heroInView = entry.isIntersecting
          setHeroVisible(heroInView)
          if (!heroInView) {
            downFrom = window.scrollY
            setHiddenByScroll(false)
          }
        })
      : null
    if (hero) observer?.observe(hero)

    function onScroll() {
      const y = window.scrollY
      if (y < last) {
        up = true
        downFrom = y
      } else if (y > last) {
        up = false
      }
      last = y
      if (!heroInView) setHiddenByScroll(!up && y - downFrom >= HIDE_AFTER_PX)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer?.disconnect()
    }
  }, [])

  return !heroVisible && !hiddenByScroll
}
