import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { content, placeholder } from '../../content'
import { ease, reveal, revealDistance } from '../../lib/motion'
import { Section, SectionTitle } from '../Section'
import { RsvpForm } from './RsvpForm'
import { RsvpThanks } from './RsvpThanks'
import { emptyRsvp, type RsvpValues } from './rsvpValues'

export function RsvpSection() {
  const reduced = useReducedMotion()
  const [values, setValues] = useState<RsvpValues>(emptyRsvp)
  const [accepted, setAccepted] = useState(false)

  const subtitle = content.rsvpDeadline ? `Kindly reply by ${content.rsvpDeadline}` : placeholder('Deadline')
  const firstName = values.fullName.trim().split(/\s+/)[0]

  return (
    <Section id="rsvp" band labelledBy="rsvp-title">
      <SectionTitle id="rsvp-title" script="RSVP" subtitle={subtitle} />
      <motion.div
        className="relative mx-auto max-w-card overflow-hidden rounded-lg border border-border bg-surface p-6 shadow-card"
        initial={{ opacity: 0, y: reduced ? 0 : revealDistance }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={reveal}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={accepted ? 'thanks' : 'form'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: ease.outSoft }}
          >
            {accepted ? (
              <RsvpThanks
                firstName={firstName}
                attending={values.attending === 'yes'}
                onEdit={() => setAccepted(false)}
              />
            ) : (
              <RsvpForm values={values} onChange={setValues} onAccepted={() => setAccepted(true)} />
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </Section>
  )
}
