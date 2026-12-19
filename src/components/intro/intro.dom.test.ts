// @vitest-environment happy-dom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'
import { startMusic } from '../../lib/music'
import { Intro } from './Intro'

vi.mock('../../lib/music', () => ({ startMusic: vi.fn() }))

const globals = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
globals.IS_REACT_ACT_ENVIRONMENT = true
// happy-dom's partial Web Animations API breaks Motion's native path; without it Motion animates in JS.
delete (Element.prototype as Partial<Element>).animate

const sleep = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

let root: Root
let host: HTMLDivElement
let play: Mock<() => Promise<void>>
let onDone: Mock<() => void>

function stubReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: reduced && query.includes('prefers-reduced-motion: reduce'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

async function render() {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(async () => root.render(createElement(Intro, { onDone })))
}

const panels = () => [...host.querySelectorAll<HTMLElement>('.curtain-velvet')]
const gateLayer = () => panels()[0].parentElement!
const openButton = () => [...host.querySelectorAll('button')].find((b) => b.textContent === 'Open invitation')!
const clouds = () => [...host.querySelectorAll<HTMLImageElement>('img[src^="/intro/cloud-"]')]
const titles = () => [...host.querySelectorAll('p')].find((p) => p.textContent === 'Two hearts, one dance')!.parentElement!
const fog = () => clouds()[0].parentElement!.querySelector<HTMLElement>(':scope > div')!

async function click(el: Element) {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}

beforeEach(() => {
  vi.mocked(startMusic).mockClear()
  onDone = vi.fn<() => void>()
  play = vi.fn(() => Promise.resolve())
  HTMLMediaElement.prototype.play = play as unknown as HTMLMediaElement['play']
  HTMLMediaElement.prototype.pause = vi.fn()
  stubReducedMotion(false)
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
})

describe('intro gate behaviour (REQ-54)', () => {
  it('gives the "Open invitation" button keyboard focus when the gate appears', async () => {
    await render()
    expect(document.activeElement).toBe(openButton())
  })

  it('opens from a tap on a curtain panel, once only', async () => {
    await render()
    await click(panels()[1])
    expect(startMusic).toHaveBeenCalledTimes(1)
    expect(play).toHaveBeenCalledTimes(1)

    await click(openButton())
    await click(panels()[0])
    expect(startMusic).toHaveBeenCalledTimes(1)
    expect(play).toHaveBeenCalledTimes(1)
  })

  it('covers the clouds behind the curtains when the film fails, and parts only once the curtains are open', async () => {
    play.mockImplementation(() => Promise.reject(new Error('blocked')))
    await render()
    const tappedAt = performance.now()
    await click(panels()[0])

    await sleep(800)
    for (const cloud of clouds()) expect(cloud.style.opacity).toBe('1')
    expect(fog().style.opacity).toBe('1')
    expect(gateLayer().classList.contains('hidden')).toBe(false)

    await sleep(Math.max(0, 1300 - (performance.now() - tappedAt)))
    expect(gateLayer().classList.contains('hidden')).toBe(false)
    expect(Number(titles().style.opacity || 0)).toBe(0)
    expect(onDone).not.toHaveBeenCalled()

    await sleep(Math.max(0, 1700 - (performance.now() - tappedAt)))
    expect(gateLayer().classList.contains('hidden')).toBe(true)
    expect(onDone).not.toHaveBeenCalled()

    await sleep(Math.max(0, 3100 - (performance.now() - tappedAt)))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it('crossfades out under reduced motion without the film or moving the curtains', async () => {
    stubReducedMotion(true)
    await render()
    const tappedAt = performance.now()
    await click(openButton())
    expect(startMusic).toHaveBeenCalledTimes(1)
    expect(play).not.toHaveBeenCalled()

    const transforms = new Set<string>()
    while (performance.now() - tappedAt < 200) {
      for (const panel of panels()) transforms.add(panel.style.transform)
      await sleep(50)
    }
    expect(onDone).not.toHaveBeenCalled()
    await sleep(Math.max(0, 550 - (performance.now() - tappedAt)))
    for (const panel of panels()) transforms.add(panel.style.transform)
    expect([...transforms]).toEqual([''])
    expect(onDone).toHaveBeenCalledTimes(1)
  })
})
