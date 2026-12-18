import { motion, useReducedMotion, useScroll } from 'motion/react'
import { useRef } from 'react'
import { content, type Milestone, type SiteContent } from '../../content'
import { reveal } from '../../lib/motion'
import { storyMilestones } from '../../lib/story'
import { Section, SectionTitle } from '../Section'

/** Fires at the same 75% line the spine's head reaches. */
const AT_SPINE_HEAD = { once: true, margin: '0px 0px -25% 0px' } as const
const SLIDE = 40

export function StorySection({ site = content }: { site?: Pick<SiteContent, 'milestones' | 'weddingDateTime'> }) {
  const timeline = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({ target: timeline, offset: ['start 75%', 'end 75%'] })
  const milestones = storyMilestones(site)

  return (
    <Section id="story" band labelledBy="story-title">
      <SectionTitle id="story-title" script="Our Story" subtitle="Sweeter with every chapter" />
      {/* Clips the cards' sideways slide at the screen edge, so it never adds a horizontal scroll. */}
      <div className="-mx-gutter overflow-x-clip px-gutter md:-mx-gutter-desktop md:px-gutter-desktop">
        <ol ref={timeline} className="relative mx-auto max-w-[760px] pl-[34px] md:pl-0">
          <motion.li
            aria-hidden
            className="absolute inset-y-0 left-[10px] w-0.5 origin-top bg-accent md:left-[calc(50%-1px)]"
            style={{ scaleY: reduced ? 1 : scrollYProgress }}
          />
          {milestones.map((milestone, i) => (
            <MilestoneItem key={i} milestone={milestone} right={i % 2 === 0} reduced={reduced} />
          ))}
        </ol>
      </div>
    </Section>
  )
}

interface ItemProps {
  milestone: Milestone
  /** From 768 px, which side of the centred spine the card sits on. */
  right: boolean
  reduced: boolean
}

function MilestoneItem({ milestone, right, reduced }: ItemProps) {
  const side = right ? 'md:ml-[50%] md:pl-11 md:text-left' : 'md:w-1/2 md:pr-11 md:text-right'
  const dot = right ? 'md:-left-1.5' : 'md:right-[-6px] md:left-auto'

  return (
    <li className={`relative mb-11 last:mb-0 ${side}`}>
      <motion.span
        aria-hidden
        className={`absolute top-2 -left-[29px] size-3 rounded-full border-2 border-accent bg-surface ${dot}`}
        initial={reduced ? { opacity: 0 } : { scale: 0 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={AT_SPINE_HEAD}
        transition={reduced ? reveal : { type: 'spring', stiffness: 420, damping: 14, delay: 0.1 }}
      />
      <motion.div
        initial={{ opacity: 0, x: reduced ? 0 : right ? SLIDE : -SLIDE }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={reveal}
      >
        {milestone.date && <p className="label-caps text-accent-ink">{milestone.date}</p>}
        <h3 className="mt-1 font-display text-2xl leading-tight font-medium text-primary">{milestone.title}</h3>
        <p className="mt-2 max-w-[46ch] text-ink md:inline-block">{milestone.text}</p>
        {milestone.photo && (
          <img
            src={milestone.photo}
            alt=""
            loading="lazy"
            decoding="async"
            className={`mt-4 block aspect-[4/3] w-full max-w-[320px] rounded-md object-cover ${right ? '' : 'md:ml-auto'}`}
          />
        )}
      </motion.div>
    </li>
  )
}
