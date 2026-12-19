import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { MusicButtonView } from '../music/MusicButton'
import { Intro } from './Intro'

describe('intro gate (REQ-01, REQ-54)', () => {
  const html = renderToStaticMarkup(createElement(Intro, { onDone: () => {} }))
  const video = html.match(/<video[^>]*>/)?.[0] ?? ''

  it('draws two velvet curtain panels, each with a gold inner trim', () => {
    const panels = html.match(/<div[^>]*class="curtain-velvet[^"]*"[^>]*>(.*?)<\/div>/g) ?? []
    expect(panels).toHaveLength(2)
    expect(panels[0]).toContain('left-0 w-1/2 origin-left')
    expect(panels[1]).toContain('right-0 w-1/2 origin-right')
    for (const panel of panels) expect(panel).toMatch(/w-\[3px\] bg-accent/)
  })

  it('shows seal B at most 150 px wide, then the three lines in order, in seal-letter cream', () => {
    const seal = html.match(/<img[^>]*src="\/brand\/seal-mm.svg"[^>]*>/)?.[0] ?? ''
    expect(seal).toContain('w-[min(36vw,150px)]')
    const order = [
      '/brand/seal-mm.svg',
      'You&#x27;re invited',
      'Madhusanka &amp; Madhumadhavi',
      'Request the honour of your presence',
      'Open invitation',
      'Tap to begin',
    ].map((text) => html.indexOf(text))
    expect(order.every((at) => at >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(html).toMatch(/<p class="label-caps[^"]*">You&#x27;re invited<\/p>/)
    expect(html).toMatch(/<p class="font-script[^"]*">Madhusanka &amp; Madhumadhavi<\/p>/)
    expect(html).toMatch(/<p class="font-display[^"]*italic[^"]*">Request the honour of your presence<\/p>/)
    expect(html).toMatch(/class="[^"]*text-seal-letter[^"]*"/)
  })

  it('has one enabled, 48 px "Open invitation" pill in surface, accent and primary', () => {
    const buttons = html.match(/<button[^>]*>Open invitation<\/button>/g) ?? []
    expect(buttons).toHaveLength(1)
    const [button] = buttons
    expect(button).not.toContain('disabled=""')
    expect(button).toContain('type="button"')
    for (const cls of ['label-caps', 'min-h-12', 'rounded-full', 'border-accent', 'bg-surface', 'text-primary']) {
      expect(button).toContain(cls)
    }
  })

  it('opens from a tap anywhere on the curtains, not just the button', () => {
    expect(html).toMatch(/<div class="absolute inset-0 z-\[3\] cursor-pointer[^"]*"><div[^>]*curtain-velvet/)
  })

  it('animates only the seal and the hint before the tap (INV-2)', () => {
    expect(html.match(/(?<!:)animate-[\w-]+/g)).toEqual(['animate-breathe', 'animate-tap-pulse'])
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
    expect(html).toMatch(/<button[^>]*min-h-12[^>]*>Skip intro<\/button>/)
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
