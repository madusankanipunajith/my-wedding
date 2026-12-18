import { describe, expect, it } from 'vitest'
import { storyMilestones } from './story.js'

describe('storyMilestones', () => {
  it('shows the four templates without year labels until the date is set', () => {
    expect(storyMilestones({ milestones: null, weddingDateTime: null })).toEqual([
      {
        title: 'How we met',
        text: 'Two paths crossed, and a conversation meant to be short never really ended.',
        date: null,
        photo: null,
      },
      {
        title: 'The first "Madhu" moment',
        text: 'We laughed when we noticed our names begin with the same sweet word.',
        date: null,
        photo: null,
      },
      { title: 'The proposal', text: 'One question, one answer, and a lot of happy tears.', date: null, photo: null },
      { title: 'Forever begins', text: "And now we'd love you to be there.", date: null, photo: null },
    ])
  })

  it('labels "Forever begins" with the wedding year once the date is set', () => {
    const milestones = storyMilestones({ milestones: null, weddingDateTime: '2027-04-10T09:30:00+05:30' })
    expect(milestones.map((m) => m.date)).toEqual([null, null, null, '2027'])
  })

  it("uses the couple's own milestones when supplied", () => {
    const own = [{ date: '2019', title: 'Colombo', text: 'Where it began.', photo: '/photos/us.webp' }]
    expect(storyMilestones({ milestones: own, weddingDateTime: null })).toBe(own)
  })
})
