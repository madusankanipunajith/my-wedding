import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { content, placeholder, type ScheduleItem, type SiteContent } from '../../content'
import { weddingEvent } from '../../lib/calendar'
import { reveal, revealDistance, stagger } from '../../lib/motion'
import { formatTime, weekOf } from '../../lib/wedding-week'
import { formatWeddingDate } from '../../lib/wedding-time'
import { Section, SectionTitle } from '../Section'
import { VenueCard } from './VenueCard'
import { WeekStrip } from './WeekStrip'

/** The map starts loading when the section is within this distance of the screen. */
const NEAR_MARGIN = '600px 0px'

type DetailsContent = Pick<
  SiteContent,
  'groom' | 'bride' | 'weddingDateTime' | 'venue' | 'schedule' | 'dressCode'
>

export function DetailsSection({ site = content }: { site?: DetailsContent }) {
  const near = useNearScreen('details')
  const week = weekOf(site.weddingDateTime)
  const date = formatWeddingDate(site.weddingDateTime)
  const dressCode = site.dressCode?.trim()

  return (
    <Section id="details" labelledBy="details-title">
      <SectionTitle id="details-title" script="Wedding Details" subtitle="Save the day" />
      <div className="grid gap-[22px] md:grid-cols-2 md:items-start">
        <Card index={0}>
          <p className="label-caps text-accent-ink">The day</p>
          <p className="mt-2 font-display text-display-md font-medium text-primary">{date ?? placeholder('Date')}</p>
          {week && <WeekStrip week={week} />}
          {site.schedule?.length ? (
            <Schedule items={site.schedule} />
          ) : (
            <p className="mt-4 text-ink-muted">{placeholder('Schedule')}</p>
          )}
        </Card>
        <Card index={1}>
          <VenueCard venue={site.venue} event={weddingEvent(site)} near={near} />
        </Card>
      </div>
      {dressCode && (
        <p className="mt-8 text-center">
          <span className="label-caps text-accent-ink">Dress code</span>
          <span className="ml-3 font-display text-xl font-medium text-ink">{dressCode}</span>
        </p>
      )}
    </Section>
  )
}

function Card({ index, children }: { index: number; children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="min-w-0 rounded-lg border border-border bg-surface p-6 shadow-card"
      initial={{ opacity: 0, y: reduced ? 0 : revealDistance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...reveal, delay: index * stagger }}
    >
      {children}
    </motion.div>
  )
}

/** Time · gold dot on a hairline · event and optional note. */
function Schedule({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mt-4">
      {items.map((item, i) => {
        const first = i === 0
        const last = i === items.length - 1
        return (
          <li key={i} className="grid grid-cols-[5.75rem_12px_1fr] gap-x-3">
            <span className="label-caps pt-[5px] whitespace-nowrap text-accent-ink">{formatTime(item.time)}</span>
            <span aria-hidden className="relative flex justify-center">
              {!(first && last) && (
                <span
                  className={`absolute w-px bg-accent/50 ${first ? 'top-3 bottom-0' : last ? 'top-0 h-3' : 'inset-y-0'}`}
                />
              )}
              <span className="relative mt-[10px] size-[7px] rounded-full bg-accent" />
            </span>
            <div className={last ? '' : 'pb-4'}>
              <p className="font-display text-[20px] leading-snug font-medium text-ink">{item.event}</p>
              {item.note && <p className="text-sm text-ink-muted">{item.note}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** True once the element with `id` has come within `NEAR_MARGIN` of the screen; stays true. */
function useNearScreen(id: string): boolean {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = document.getElementById(id)
    if (!el || near) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: NEAR_MARGIN },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [id, near])
  return near
}
