import { placeholder, type Venue } from '../../content'
import { buildIcs, googleCalendarUrl, type WeddingEvent } from '../../lib/calendar'
import { useMediaQuery } from '../wishes/useMediaQuery'

/** Saves the event as `madhu-wedding.ics`; phones hand it to their calendar app. */
function downloadIcs(event: WeddingEvent) {
  const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'madhu-wedding.ics'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const button =
  'label-caps inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-7 text-center no-underline transition-[translate,scale,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.97] motion-reduce:translate-none! motion-reduce:scale-none!'
const primary = `${button} border-0 bg-primary text-on-primary`
const ghost = `${button} border border-accent bg-transparent text-primary`

interface VenueCardProps {
  venue: Venue | null
  event: WeddingEvent | null
  /** True once the details section has come near the screen; the map only loads then. */
  near: boolean
}

export function VenueCard({ venue, event, near }: VenueCardProps) {
  const desktop = useMediaQuery('(min-width: 768px)')
  const query = venue ? [venue.name, venue.address].filter(Boolean).join(', ') : ''

  return (
    <>
      <p className="label-caps text-accent-ink">The venue</p>
      {venue ? (
        <>
          <h3 className="mt-2 font-display text-[28px] leading-tight font-medium text-primary">{venue.name}</h3>
          <p className="text-ink-muted">{venue.address}</p>
          {desktop && (
            <div className="mt-[18px] aspect-video overflow-hidden rounded-md bg-surface-alt">
              {near && (
                <iframe
                  title={`Map of ${venue.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="size-full border-0"
                />
              )}
            </div>
          )}
        </>
      ) : (
        <p className="mt-2 font-display text-display-md font-medium text-primary">{placeholder('Venue')}</p>
      )}
      {(venue || event) && (
        <div className="mt-[18px] flex flex-wrap gap-2.5">
          {venue && (
            <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer" className={primary}>
              Open in Google Maps
            </a>
          )}
          {event && (
            <>
              <button type="button" onClick={() => downloadIcs(event)} className={ghost}>
                Add to calendar
              </button>
              <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={ghost}>
                Google Calendar
              </a>
            </>
          )}
        </div>
      )}
    </>
  )
}
