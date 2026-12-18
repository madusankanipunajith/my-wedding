import type { Milestone, SiteContent } from '../content.js'
import { weddingYear } from './wedding-week.js'

/** Shown until the couple writes their own; only "Forever begins" gets a date label, the wedding year. */
const TEMPLATES: Omit<Milestone, 'date' | 'photo'>[] = [
  { title: 'How we met', text: 'Two paths crossed, and a conversation meant to be short never really ended.' },
  {
    title: 'The first "Madhu" moment',
    text: 'We laughed when we noticed our names begin with the same sweet word.',
  },
  { title: 'The proposal', text: 'One question, one answer, and a lot of happy tears.' },
  { title: 'Forever begins', text: "And now we'd love you to be there." },
]

export function storyMilestones(site: Pick<SiteContent, 'milestones' | 'weddingDateTime'>): Milestone[] {
  if (site.milestones?.length) return site.milestones
  const year = weddingYear(site.weddingDateTime)
  return TEMPLATES.map((template, i) => ({
    ...template,
    date: i === TEMPLATES.length - 1 ? year : null,
    photo: null,
  }))
}
