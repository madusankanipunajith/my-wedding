import { useAnimate } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { content } from '../../content'
import { ease } from '../../lib/motion'
import { startMusic } from '../../lib/music'
import { startHeroReveal } from '../hero/heroReveal'
import { CLOUDS, cloudImage, cloudsDue, cloudTransform } from './clouds'

/**
 * gate: waiting for the tap. film: curtains parting and film playing, "Skip intro" shown.
 * clouds: rolling in. parting: background transparent, clouds parting onto the hero.
 * leaving: the whole overlay fading out (skip or reduced motion).
 */
type Stage = 'gate' | 'film' | 'clouds' | 'parting' | 'leaving'

/** Milliseconds, measured from docs/design/intro-mock.html. */
const CONTENT_OUT = 300
const CURTAINS = 1400
const FILM_IN = 500
const FILM_WATCHDOG = 4000
const COVERED = 1700
const HERO_HANDOVER = 450
const PART = 1500
const FADE_OUT = 400
/** Seconds of playback. */
const TITLES_OUT = 3

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const filmBackdrop = 'radial-gradient(60% 75% at 50% 38%, #FCEEDB, #F0D9C2 55%, #E4C6AB)'
const filmVignette =
  'linear-gradient(rgba(255,248,238,.9), rgba(255,248,238,.55) 14%, transparent 26%), radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(255,248,238,.5))'
/** Near-`wax-dark` backing under the gate's lines, so cream text keeps AA contrast over the light folds. */
const gateShade =
  'radial-gradient(ellipse 380px 30% at 50% 58%, color-mix(in srgb, var(--color-wax-dark) 92%, transparent) 62%, transparent)'
const fogGradient = 'radial-gradient(circle at 50% 55%, #fff, var(--color-surface) 75%)'

/**
 * Full-screen intro over the already-rendered page: the velvet curtain gate, the ballet film, then
 * clouds that part onto the hero reveal. The only trigger for the hero reveal on the public page.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const [stage, setStage] = useState<Stage>('gate')
  const openButton = useRef<HTMLButtonElement>(null)
  const gateContent = useRef<HTMLDivElement>(null)
  const leftCurtain = useRef<HTMLDivElement>(null)
  const rightCurtain = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const titles = useRef<HTMLDivElement>(null)
  const clouds = useRef<(HTMLImageElement | null)[]>([])
  const fog = useRef<HTMLDivElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  /** `stopped` halts the film timeline (skip or unmount); `unmounted` also halts the fade-out. */
  const run = useRef({
    started: false,
    stopped: false,
    unmounted: false,
    filmFailed: false,
    cloudsStarted: false,
    openedAt: 0,
    raf: 0,
    watchdog: 0,
  })

  useEffect(() => {
    const r = run.current
    r.stopped = false
    r.unmounted = false
    const html = document.documentElement
    history.scrollRestoration = 'manual'
    window.scrollTo({ top: 0, behavior: 'instant' })
    html.style.overflow = 'hidden'
    html.style.scrollbarGutter = 'stable'
    // The fixed overlay cannot cover a desktop scrollbar gutter; paint it like the curtains' outer fold.
    html.style.backgroundColor = 'var(--color-wax-dark)'
    // React sets only the `muted` property; the attribute keeps inline playback allowed everywhere.
    if (video.current) video.current.defaultMuted = true
    openButton.current?.focus({ preventScroll: true, focusVisible: false })
    return () => {
      r.stopped = true
      r.unmounted = true
      cancelAnimationFrame(r.raf)
      clearTimeout(r.watchdog)
      html.style.overflow = ''
      html.style.scrollbarGutter = ''
      html.style.backgroundColor = ''
    }
  }, [])

  function eachCloud(callback: (el: HTMLImageElement, poses: (typeof CLOUDS)[number], index: number) => void) {
    clouds.current.forEach((el, i) => el && callback(el, CLOUDS[i], i))
  }

  /** Synchronous up to both `play()` calls: iOS only honours playback started in the gesture's task. */
  function open() {
    const r = run.current
    if (r.started) return
    r.started = true
    r.openedAt = performance.now()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const v = video.current
    if (!reduced && v) {
      const from = v.currentTime
      v.play().catch(() => {
        r.filmFailed = true
      })
      r.watchdog = window.setTimeout(() => {
        if (v.currentTime === from) r.filmFailed = true
      }, FILM_WATCHDOG)
    }
    startMusic(content.music)

    if (reduced) {
      document.documentElement.style.backgroundColor = ''
      startHeroReveal()
      void fadeOut()
    } else {
      setStage('film')
      void playFilm()
    }
  }

  async function playFilm() {
    const r = run.current
    const curtains = { duration: CURTAINS / 1000, ease: ease.inOutSilk }
    animate(gateContent.current!, { opacity: 0 }, { duration: CONTENT_OUT / 1000, ease: ease.outSoft })
    animate(leftCurtain.current!, { x: '-100%', scaleX: 0.3 }, curtains)
    animate(rightCurtain.current!, { x: '100%', scaleX: 0.3 }, curtains)
    animate(film.current!, { opacity: [0, 1] }, { duration: 0.9, ease: 'easeOut' })
    animate(titles.current!, { opacity: [0, 1], y: [12, 0] }, { duration: 0.9, delay: 0.9, ease: ease.outSoft })
    void wait(CURTAINS).then(() => {
      document.documentElement.style.backgroundColor = ''
    })
    await wait(FILM_IN)
    if (r.stopped) return
    skip.current?.focus({ preventScroll: true, focusVisible: false })
    if (r.filmFailed) return coverAndPart()
    watchFilm()
  }

  /**
   * Polls from `FILM_IN` until the clouds are due. The parting curtains stay above the clouds (`z-[3]`),
   * and the clouds take `COVERED` ms to roll in, longer than the curtains' `CURTAINS`.
   */
  function watchFilm() {
    const r = run.current
    const v = video.current!
    let titlesOut = false
    const tick = () => {
      if (r.stopped) return
      if (r.filmFailed) return void coverAndPart()
      if (cloudsDue(v.duration, v.currentTime, v.ended)) return void rollClouds()
      if (!titlesOut && v.currentTime >= TITLES_OUT) {
        titlesOut = true
        animate(titles.current!, { opacity: 0, y: -8 }, { duration: 0.8, ease: ease.outSoft })
      }
      r.raf = requestAnimationFrame(tick)
    }
    tick()
  }

  async function rollClouds() {
    const r = run.current
    if (r.cloudsStarted) return
    r.cloudsStarted = true
    setStage('clouds')
    eachCloud((el, [start, cover], i) => {
      animate(
        el,
        { transform: [cloudTransform(start), cloudTransform(cover)], opacity: [0, 1] },
        { duration: 1.2, delay: i * 0.04, ease: ease.outSoft },
      )
    })
    animate(titles.current!, { opacity: 0 }, { duration: 0.6, delay: 0.3, ease: ease.outSoft })
    animate(film.current!, { opacity: 0, filter: ['blur(0px)', 'blur(6px)'] }, { duration: 0.9, delay: 0.7, ease: ease.outSoft })
    animate(fog.current!, { opacity: [0, 0.12, 1] }, { duration: 1.4, delay: 0.3, times: [0, 0.7, 1], ease: ease.outSoft })
    await wait(COVERED)
    if (r.stopped) return
    void part()
  }

  /**
   * Film failure: the clouds and fog jump to covering the screen behind the curtains, then part once
   * the curtains are open. Ignored once the clouds have started.
   */
  async function coverAndPart() {
    const r = run.current
    if (r.cloudsStarted) return
    r.cloudsStarted = true
    eachCloud((el, [, cover]) => {
      el.style.transform = cloudTransform(cover)
      el.style.opacity = '1'
    })
    fog.current!.style.opacity = '1'
    animate(titles.current!, { opacity: 0 }, { duration: 0 })
    await wait(Math.max(0, CURTAINS - (performance.now() - r.openedAt)))
    if (r.stopped) return
    void part()
  }

  async function part() {
    const r = run.current
    video.current?.pause()
    setStage('parting')
    eachCloud((el, [, cover, parted]) => {
      animate(
        el,
        { transform: [cloudTransform(cover), cloudTransform(parted)], opacity: [1, 0] },
        { duration: PART / 1000, ease: ease.inOutSilk },
      )
    })
    animate(fog.current!, { opacity: [1, 0] }, { duration: 1.1, ease: 'easeIn' })
    await wait(HERO_HANDOVER)
    if (r.stopped) return
    startHeroReveal()
    await wait(PART - HERO_HANDOVER)
    if (r.stopped) return
    onDone()
  }

  /** Skip and reduced motion: the whole overlay fades out. The music is left alone. */
  async function fadeOut() {
    const r = run.current
    r.stopped = true
    cancelAnimationFrame(r.raf)
    video.current?.pause()
    setStage('leaving')
    animate(scope.current, { opacity: [1, 0] }, { duration: FADE_OUT / 1000, ease: 'linear' })
    await wait(FADE_OUT)
    if (r.unmounted) return
    startHeroReveal()
    onDone()
  }

  const parting = stage === 'parting'
  const skipShown = stage === 'film'

  return (
    <div
      ref={scope}
      className={`fixed inset-0 z-50 touch-none overflow-hidden overscroll-none ${parting ? '' : 'bg-surface'}`}
    >
      <div
        ref={film}
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-[#EAD2BC] opacity-0 ${parting ? 'hidden' : ''}`}
      >
        <div className="absolute inset-0" style={{ background: filmBackdrop }} />
        <video
          ref={video}
          className="intro-film"
          src="/intro/ballet-pirouette.mp4"
          poster="/intro/ballet-poster.jpg"
          muted
          playsInline
          preload="auto"
          onError={() => {
            run.current.filmFailed = true
          }}
        />
        <div className="absolute inset-0" style={{ background: filmVignette }} />
      </div>

      <div ref={titles} aria-hidden className="pointer-events-none absolute inset-x-0 top-[7vh] z-[1] text-center opacity-0">
        <p className="font-script text-[clamp(36px,9vw,64px)] leading-none text-primary [text-shadow:0_2px_18px_rgba(255,248,238,0.9)]">
          Two hearts, one dance
        </p>
        <span className="label-caps mt-2.5 block text-accent-ink">Our wedding invitation</span>
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-0 z-[2]">
        {CLOUDS.map(([start], i) => (
          <img
            key={i}
            ref={(el) => {
              clouds.current[i] = el
            }}
            src={cloudImage(i)}
            alt=""
            className="absolute top-1/2 left-1/2 w-[clamp(320px,82vw,860px)] max-w-none opacity-0 drop-shadow-[0_18px_24px_rgba(122,78,29,0.14)] will-change-[transform,opacity]"
            style={{ transform: cloudTransform(start) }}
          />
        ))}
        <div ref={fog} className="absolute inset-0 opacity-0" style={{ background: fogGradient }} />
      </div>

      <div
        onClick={open}
        className={`absolute inset-0 z-[3] cursor-pointer overflow-hidden ${stage === 'gate' ? '' : 'pointer-events-none'} ${parting ? 'hidden' : ''}`}
      >
        <div
          ref={leftCurtain}
          aria-hidden
          className="curtain-velvet absolute inset-y-0 left-0 w-1/2 origin-left will-change-transform"
        >
          <div className="absolute inset-y-0 right-0 w-[3px] bg-accent" />
        </div>
        <div
          ref={rightCurtain}
          aria-hidden
          className="curtain-velvet absolute inset-y-0 right-0 w-1/2 origin-right will-change-transform"
        >
          <div className="absolute inset-y-0 left-0 w-[3px] bg-accent" />
        </div>
        <div
          ref={gateContent}
          className="relative grid size-full place-content-center justify-items-center gap-3 p-6 text-center text-seal-letter [text-shadow:0_1px_12px_var(--color-wax-dark)]"
          style={{ background: gateShade }}
        >
          <img
            src="/brand/seal-mm.svg"
            alt=""
            width={150}
            height={150}
            className="h-auto w-[min(36vw,150px)] animate-breathe drop-shadow-[0_12px_16px_rgba(60,20,20,0.35)] motion-reduce:animate-none"
          />
          <p className="label-caps mt-1">You&apos;re invited</p>
          <p className="font-script text-[clamp(34px,8vw,48px)] leading-[1.1]">
            {content.groom.name} &amp; {content.bride.name}
          </p>
          <p className="font-display text-[clamp(17px,4.4vw,20px)] leading-snug font-medium italic">
            Request the honour of your presence
          </p>
          <button
            ref={openButton}
            type="button"
            disabled={stage !== 'gate'}
            onClick={open}
            className="label-caps mt-3 min-h-12 cursor-pointer rounded-full border border-accent bg-surface px-7 text-primary [text-shadow:none] disabled:cursor-default"
          >
            Open invitation
          </button>
          <p className="label-caps">
            <span className="inline-block animate-tap-pulse motion-reduce:animate-none">
              <span aria-hidden>♪ </span>Tap to begin
            </span>
          </p>
        </div>
      </div>

      <button
        ref={skip}
        type="button"
        onClick={() => void fadeOut()}
        inert={!skipShown}
        className={`label-caps absolute right-[max(16px,env(safe-area-inset-right))] bottom-[max(18px,env(safe-area-inset-bottom))] z-[4] min-h-12 cursor-pointer px-4 py-3 tracking-[0.2em] text-ink-muted transition-opacity duration-400 ${skipShown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        Skip intro
      </button>
    </div>
  )
}
