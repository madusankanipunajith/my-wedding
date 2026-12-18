import { motion, useReducedMotion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { content, placeholder } from '../../content'
import { ease, reveal, revealDistance } from '../../lib/motion'
import { formatWeddingDate } from '../../lib/wedding-time'
import { photoPreviews } from '../../photos.generated'
import { Countdown } from './Countdown'
import { HeroNames } from './HeroNames'
import { useHeroRevealStarted } from './heroReveal'

/** Must match the `[@media(min-aspect-ratio:1/1)]` variant used for the one-line names and previews. */
const WIDE_CROP = '(min-aspect-ratio: 1/1)'
const BAND_START = 3.1
const BAND_STAGGER = 0.09

const textShadow = '[text-shadow:0_1px_14px_var(--color-surface)]'

/** Cream fades over the sky and the bottom band; they keep the text readable without covering faces. */
const shade = [
  'linear-gradient(color-mix(in srgb, var(--color-surface) 80%, transparent), color-mix(in srgb, var(--color-surface) 50%, transparent) 26%, transparent 46%)',
  'linear-gradient(transparent 62%, color-mix(in srgb, var(--color-surface) 82%, transparent) 84%, var(--color-surface))',
].join(', ')

export function Hero() {
  const started = useHeroRevealStarted()
  const reduced = useReducedMotion() ?? false
  const town = content.venue?.town.trim()

  return (
    <section id="top" tabIndex={-1} aria-labelledby="hero-names" className="pb-16 text-center outline-none">
      <div className="relative h-[88svh] min-h-[520px] overflow-hidden bg-surface-alt">
        <HeroPhoto started={started} reduced={reduced} />
        <div aria-hidden className="absolute inset-0" style={{ background: shade }} />

        <div
          className={`relative z-[1] px-gutter pt-[clamp(56px,9svh,96px)] [@media(min-aspect-ratio:1/1)]:pt-11 ${textShadow}`}
        >
          <p className="label-caps mb-3.5 text-accent-ink">Together with their families</p>
          <HeroNames groom={content.groom.name} bride={content.bride.name} started={started} reduced={reduced} />
        </div>

        <div className={`absolute inset-x-0 bottom-16 z-[1] px-gutter ${textShadow}`}>
          <Rise index={0} started={started} reduced={reduced}>
            <p className="label-caps text-accent-ink">are getting married</p>
          </Rise>
          <Rise index={1} started={started} reduced={reduced}>
            <p className="mt-1 font-display text-display-md font-medium text-primary">
              {formatWeddingDate(content.weddingDateTime) ?? placeholder('Date')}
            </p>
          </Rise>
          <Rise index={2} started={started} reduced={reduced}>
            <p className="mt-0.5 text-sm text-ink">{town || placeholder('Venue')}</p>
          </Rise>
        </div>
      </div>

      <Rise index={3} started={started} reduced={reduced} className={`relative z-[2] -mt-9 px-3 ${textShadow}`}>
        <Countdown weddingIso={content.weddingDateTime} />
      </Rise>
      <Rise index={4} started={started} reduced={reduced}>
        <ScrollCue />
      </Rise>
    </section>
  )
}

/**
 * The tall crop is only cut top and bottom on screens wider than 9:16 (tablets in portrait); framing
 * it from 20% keeps the faces below the three-line names there. The wide crop frames from 70%.
 */
function HeroPhoto({ started, reduced }: { started: boolean; reduced: boolean }) {
  const [loaded, setLoaded] = useState(false)
  const settled = started || reduced

  return (
    <>
      {[
        { url: photoPreviews['hero-tall'], className: 'bg-[50%_20%] [@media(min-aspect-ratio:1/1)]:hidden' },
        { url: photoPreviews['hero-wide'], className: 'hidden bg-[50%_70%] [@media(min-aspect-ratio:1/1)]:block' },
      ].map(({ url, className }) => (
        <div
          key={url}
          aria-hidden
          className={`absolute inset-0 scale-110 bg-cover blur-xl transition-opacity duration-500 ${className} ${loaded ? 'opacity-0' : ''}`}
          style={{ backgroundImage: `url(${url})` }}
        />
      ))}
      <picture>
        <source media={WIDE_CROP} srcSet="/photos/hero-wide.webp" type="image/webp" />
        <motion.img
          src="/photos/hero-tall.webp"
          alt={`${content.groom.name} and ${content.bride.name}`}
          fetchPriority="high"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className="absolute inset-0 size-full object-cover object-[50%_20%] [@media(min-aspect-ratio:1/1)]:object-[50%_70%]"
          style={{ transformOrigin: '50% 60%' }}
          initial={{ scale: reduced ? 1 : 1.12 }}
          animate={{ scale: settled ? 1 : 1.12 }}
          transition={{ duration: 7, ease: ease.outSoft }}
        />
      </picture>
    </>
  )
}

interface RiseProps {
  index: number
  started: boolean
  reduced: boolean
  className?: string
  children: ReactNode
}

/** The band and countdown rise in from 3.1 s, 90 ms apart; under reduced motion they fade in at once, without moving. */
function Rise({ index, started, reduced, className, children }: RiseProps) {
  const hidden = { opacity: 0, y: reduced ? 0 : revealDistance }
  return (
    <motion.div
      className={className}
      initial={hidden}
      animate={started ? { opacity: 1, y: 0 } : hidden}
      transition={{ ...reveal, delay: (reduced ? 0 : BAND_START) + index * BAND_STAGGER }}
    >
      {children}
    </motion.div>
  )
}

/** A gold hairline with a honey drop dripping down it. */
function ScrollCue() {
  return (
    <div aria-hidden className="relative mx-auto mt-[34px] h-[46px] w-px bg-linear-to-b from-accent to-transparent">
      <span className="absolute top-0 -left-[3px] h-[9px] w-[7px] animate-honey-drip rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-accent motion-reduce:animate-none" />
    </div>
  )
}
