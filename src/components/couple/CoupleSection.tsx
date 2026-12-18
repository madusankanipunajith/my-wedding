import { motion, useReducedMotion, type Variants } from 'motion/react'
import { content, type Person, type SiteContent } from '../../content'
import { duration, ease, reveal, revealDistance, stagger } from '../../lib/motion'
import { photoPreviews } from '../../photos.generated'
import { SealOrnament } from '../SealOrnament'
import { Section, SectionTitle } from '../Section'

export function CoupleSection({ site = content }: { site?: Pick<SiteContent, 'groom' | 'bride'> }) {
  const reduced = useReducedMotion() ?? false
  const rise = (index: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : revealDistance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { ...reveal, delay: index * stagger },
  })

  return (
    <Section id="couple" labelledBy="couple-title">
      <SectionTitle id="couple-title" script="The Couple" subtitle="Two names, one beginning" />
      <CouplePhoto alt={`${site.groom.name} and ${site.bride.name}`} reduced={reduced} />
      <div className="mt-[34px] grid justify-items-center gap-[18px] sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-7">
        <motion.div className="max-w-[340px] text-center sm:justify-self-end" {...rise(0)}>
          <PersonName person={site.groom} relation="son" />
        </motion.div>
        <SealOrnament />
        <motion.div className="max-w-[340px] text-center sm:justify-self-start" {...rise(1)}>
          <PersonName person={site.bride} relation="daughter" />
        </motion.div>
      </div>
    </Section>
  )
}

function PersonName({ person, relation }: { person: Person; relation: 'son' | 'daughter' }) {
  const parents = person.parents?.trim()
  return (
    <>
      <h3 className="font-display text-display-lg font-medium text-primary">{person.name}</h3>
      {parents && (
        <p className="mt-1 text-sm text-ink-muted">
          Beloved {relation} of {parents}
        </p>
      )}
    </>
  )
}

const frame: Variants = { hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.3 } } }
const uncover: Variants = {
  hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
  shown: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: duration.slow, ease: ease.outSoft } },
}
const settle: Variants = {
  hidden: { scale: 1.08 },
  shown: { scale: 1, transition: { duration: duration.slow, ease: ease.outSoft } },
}

/** The arch-shaped couple photo, uncovered from the bottom up while it settles from 1.08 to 1. */
function CouplePhoto({ alt, reduced }: { alt: string; reduced: boolean }) {
  return (
    <motion.div
      className="mx-auto aspect-[3/4] w-[min(86vw,440px)] rounded-[999px_999px_16px_16px] shadow-card"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
      variants={reduced ? { hidden: { opacity: 0 }, shown: { opacity: 1, transition: reveal } } : frame}
    >
      <motion.div
        className="size-full overflow-hidden rounded-[999px_999px_16px_16px] bg-surface-alt bg-cover bg-[50%_25%]"
        style={{ backgroundImage: `url(${photoPreviews.couple})` }}
        variants={reduced ? undefined : uncover}
      >
        <motion.img
          src="/photos/couple.webp"
          alt={alt}
          width={864}
          height={1152}
          loading="lazy"
          decoding="async"
          className="size-full object-cover object-[50%_25%]"
          variants={reduced ? undefined : settle}
        />
      </motion.div>
    </motion.div>
  )
}
