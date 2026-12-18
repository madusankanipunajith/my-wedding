import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { MusicButtonView } from '../music/MusicButton'
import { Intro } from './Intro'

describe('intro gate (REQ-01)', () => {
  const html = renderToStaticMarkup(createElement(Intro, { onDone: () => {} }))
  const video = html.match(/<video[^>]*>/)?.[0] ?? ''

  it('is one button labelled "Open the invitation" holding the seal, names and tap label', () => {
    const gate = html.match(/<button[^>]*aria-label="Open the invitation"[^>]*>([\s\S]*?)<\/button>/)
    expect(gate).not.toBeNull()
    expect(html.match(/aria-label="Open the invitation"/g)).toHaveLength(1)
    expect(gate![1]).toContain('/brand/seal-mm.svg')
    expect(gate![1]).toContain('Madhusanka &amp; Madhumadhavi')
    expect(gate![1]).toContain('Tap to begin')
    expect(gate![0]).not.toContain('disabled=""')
  })

  it('preloads the muted, inline film with its poster', () => {
    expect(video).toContain('src="/intro/ballet-pirouette.mp4"')
    expect(video).toContain('poster="/intro/ballet-poster.jpg"')
    expect(video).toMatch(/\smuted(=""|\s|>)/)
    expect(video).toMatch(/\splaysInline(=""|\s|>)/i)
    expect(video).toContain('preload="auto"')
  })

  it('has no music URL anywhere in the markup (REQ-40)', () => {
    expect(html).not.toContain('placeholder-chime')
    expect(html).not.toContain('/audio/')
    expect(html).not.toMatch(/<audio/)
  })

  it('renders 11 clouds and keeps "Skip intro" out of reach until the tap', () => {
    expect(html.match(/<img[^>]*src="\/intro\/cloud-\d\.png"/g)).toHaveLength(11)
    expect(html).toMatch(/<button[^>]*inert=""[^>]*>Skip intro<\/button>/)
  })

  it('keeps the seal and tap label still under reduced motion', () => {
    expect(html).toMatch(/animate-breathe[^"]*motion-reduce:animate-none/)
    expect(html).toMatch(/animate-tap-pulse[^"]*motion-reduce:animate-none/)
  })
})

describe('music button (REQ-06, REQ-07)', () => {
  const view = (state: Parameters<typeof MusicButtonView>[0]['state']) =>
    renderToStaticMarkup(createElement(MusicButtonView, { state, onToggle: () => {} }))

  it.each(['idle', 'failed'] as const)('renders nothing while the music is %s', (state) => {
    expect(view(state)).toBe('')
  })

  it('is pressed and shows three bars while playing', () => {
    const html = view('playing')
    expect(html).toContain('aria-label="Background music"')
    expect(html).toContain('aria-pressed="true"')
    expect(html.match(/animate-eq/g)).toHaveLength(3)
    expect(html).not.toContain('seal-mm.svg')
  })

  it('is not pressed and shows the seal with a slash while muted', () => {
    const html = view('muted')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('/brand/seal-mm.svg')
    expect(html).toContain('-rotate-45')
    expect(html).not.toContain('animate-eq')
  })

  it('is a 48 px round button, clear of the safe areas', () => {
    const html = view('playing')
    expect(html).toContain('size-12')
    expect(html).toContain('rounded-full')
    expect(html).toContain('env(safe-area-inset-bottom)')
    expect(html).toContain('env(safe-area-inset-right)')
  })
})
