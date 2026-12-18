import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { SectionTitle } from './Section'

vi.mock('motion/react', async (original) => ({
  ...(await original<typeof import('motion/react')>()),
  useReducedMotion: () => true,
}))

it('shows the title but no honey drop under reduced motion', () => {
  const html = renderToStaticMarkup(createElement(SectionTitle, { script: 'Wishes', subtitle: 'Love from our people' }))
  expect(html).toContain('Love from our people')
  expect(html).not.toContain('data-honey-drop')
})
