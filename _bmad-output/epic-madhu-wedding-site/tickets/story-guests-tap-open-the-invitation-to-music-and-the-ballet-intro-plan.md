---
title: 'Guests tap open the invitation to music and the ballet intro'
type: feature
ticket: '4'
created: '2026-12-18'
status: built
baseline_revision: '2c50f9710a35f75e5b13c683b50df35169b984a7'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-guests-tap-open-the-invitation-to-music-and-the-ballet-intro.md
  - docs/DESIGN.md
  - docs/design/intro-mock.html
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-08, REQ-40; INV-2, INV-3, INV-4, INV-5

**Problem:** Guests land straight on the hero with no intro, no music and no ceremony, and the hero reveal fires on page load.

**Approach:** Add a full-screen intro overlay above the already-rendered page. It shows a wax-seal gate whose single tap starts the film and the music, then the clouds roll in and part onto story 3's hero reveal, which is now triggered only from the intro. Add a persistent music button and a generated placeholder chime loop. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:** INV-2 (before the tap only the seal breathes and the label pulses; no sound; the music file is not requested); INV-3 (the page renders behind the intro from the start); INV-4 (tokens, fonts and the `ease-out-soft`/`ease-in-out-silk` motion values from `docs/DESIGN.md`; behaviour, timings and cloud positions ported from `docs/design/intro-mock.html`); INV-5 (the gate, "Skip intro" and the music button are each ≥ 48 px). Honour `prefers-reduced-motion`. Store nothing about past visits.

**Never:** Change the hero's look or reveal timings, the RSVP section, the wishes wall and slider, `/admin` or the API. Build nothing from story 5 (nav, footer, couple section, Open Graph image, favicon). Add no audio, animation or router library beyond Motion.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-01 | Gate markup | intro rendered, nothing tapped | one button labelled "Open the invitation"; `<video>` with `muted`, `playsinline`, `preload="auto"` and the poster; no music URL anywhere in the markup | — |
| REQ-02 | Cloud timing | duration 6 s at 4.6 s; duration 6 s at 4.61 s (1.39 s left); duration 4 s at 2.6 s; `ended` true | due; due; due; due | — |
| REQ-02 | Cloud timing | duration 6 s at 4.5 s (1.5 s left); duration 6 s at 4.59 s (1.41 s left); duration `NaN` | not due; not due; not due | — |
| REQ-02 | Cloud path | each of the 11 clouds | start → cover → part transforms match the mock's table | — |
| REQ-06 | Music fails | `play()` rejects, or an `error` event fires | music state `failed`; the button renders nothing | — |
| REQ-07 | Toggle | playing → press → press | `muted` (`aria-pressed` false, seal with slash) → `playing` (`aria-pressed` true, bars) | — |
| REQ-02 | Double start | `startMusic` called twice | one `Audio`, one source node; second call ignored | — |

</frozen-after-approval>

## Code Map

- `src/App.tsx` -- remove the `startHeroReveal()` mount effect. Render `<Intro>` and `<MusicButton>` beside `<main>`. `<main>` and `<footer>` get `inert` while the intro is open.
- `src/components/hero/heroReveal.ts` -- `startHeroReveal()` is idempotent. Call it from the intro. Update its doc comment ("the page calls it on load today").
- `src/components/hero/Hero.tsx` -- root is `<section id="top">`. The only allowed edit is `tabIndex={-1}` plus `outline-none` on that root, so focus can return there without a ring. Before the reveal it shows the kicker, with the photo and names in their pre-reveal state.
- `src/content.ts` -- `SiteContent`. Add `music: string`, set to `'/audio/placeholder-chime.wav'`.
- `src/index.css` -- tokens and `@theme` keyframes (pattern: `--animate-honey-drip`). Add the breathe, pulse and eq animations here.
- `src/lib/motion.ts` -- `ease.outSoft`, `ease.inOutSilk`.
- `docs/design/intro-mock.html` -- lines 24–53 (intro CSS: gate, film framing and feather mask, vignette, titles, clouds, fog, skip), 70–76 (music button and eq bars), 240–281 (markup), 486–582 (timeline, the `CLOUDS` table at 535–548, `tf()` at 548, the `finish()` fallbacks). Port the behaviour. Two places where the story differs from the mock: skip starts the hero reveal *after* its 400 ms fade, and a film failure goes straight to the clouds *parting*.
- `docs/design/mock-assets/` -- `ballet-pirouette.mp4`, `ballet-poster.jpg`, `cloud-1..3.png`. Copy them to `public/intro/` and keep the sources, so the mock keeps working (story 3 did the same with the photos).
- `public/brand/seal-mm.svg` -- 49 KB, already served. Use it as an `<img>` (only scaled as a whole, never animated inside).
- `scripts/build-photos.mjs` -- pattern for a deterministic generator script with committed output.
- `src/components/wishes/wishNav.test.ts` -- pattern for static-markup tests (`renderToStaticMarkup`, node environment).

## Tasks & Acceptance

**Execution:**
- [x] `public/intro/` -- copy the film, poster and three clouds.
- [x] `scripts/build-music.mjs`, `package.json` (`"music"` script), `public/audio/placeholder-chime.wav` -- deterministic, pure-Node generator for a soft, seamless chime loop. Run it and commit the output.
- [x] `src/content.ts` -- the `music` field.
- [x] `src/components/intro/clouds.ts` -- `CLOUDS_BEFORE_END = 1.4`, the 11-cloud table, `cloudTransform()`, `cloudsDue(duration, currentTime, ended)`.
- [x] `src/lib/music.ts` -- external store (pattern: `heroReveal.ts`) with `startMusic(src)` (must be called synchronously inside the tap), `toggleMusic()`, `useMusicState()` returning `idle | playing | muted | failed`.
- [x] `src/components/intro/Intro.tsx` -- overlay, gate, film, titles, clouds, fog, skip, reduced-motion path, scroll lock, `onDone`.
- [x] `src/components/music/MusicButton.tsx` -- fixed bottom right, safe-area aware, hidden unless `playing`/`muted`.
- [x] `src/App.tsx`, `src/components/hero/heroReveal.ts`, `src/index.css` -- the wiring and keyframes described above.
- [x] `src/components/intro/clouds.test.ts`, `src/components/intro/intro.test.ts`, `src/lib/music.test.ts` -- every matrix row: the pure cloud logic; static markup of the gate and the music button; `music.ts` with stubbed `Audio` and `AudioContext` (play rejects → `failed`; error event → `failed`; toggle → `muted`/`playing`; double start ignored; gain set to 0 before `play()`).
- [x] Do not commit or push. The commit happens at step 5, and deploying needs the owner's go-ahead.

**Acceptance Criteria:**
- Every requirement line in the story file's `## Requirements` holds at 360 px and 1280 px in a browser.
- WHILE the page loads and nobody has tapped for 10 s, the hero reveal shall not start.
- IF the film's `play()` rejects, the video errors, or playback has not advanced 4 s after the tap, THEN the clouds shall jump to the covered state and part, with the hero reveal 450 ms in (REQ-05; browser check with the film request blocked).
- WHEN a guest with reduced motion taps, the music shall start, the film shall not be played, and the intro shall crossfade out over 400 ms as the hero reveal starts (REQ-08; browser check with emulation).
- WHEN the guest presses "Skip intro", the music shall keep playing, the overlay shall fade out over 400 ms, and only then shall the hero reveal start (REQ-04; browser check).
- WHEN the page is reloaded after scrolling, the intro shall still part onto the hero at the top of the page (REQ-03).
- Phone-only checks that an emulator cannot prove are listed for the owner in Implementation Notes, not claimed: the first tap on a real iPhone and a real Android phone; music with the iPhone's silent switch on; the notch; and film preload, which iOS largely ignores.

## Implementation Notes

- **Owner checks after deploy (not provable in an emulator, not claimed):** the first tap on a real iPhone (Safari) and a real Android phone (Chrome) starts both the film and the music; the music is audible with the iPhone's silent switch on; the music button and "Skip intro" sit clear of the notch and home indicator; the film is ready by the time a guest taps (iOS largely ignores `preload="auto"`, so a slow connection may show the poster briefly, and the 4 s watchdog sends a film that never starts straight to the clouds).
- `tsconfig.api.json` excludes `src/lib/music.ts` and its test: `src/lib` is also type-checked by the Node-only API config, which has no DOM lib, and the music store is browser-only.
- The film and title layers are `pointer-events-none`. The mock hides the film layer with `visibility: hidden`; without either, the transparent layer sits above the gate and swallows taps (keyboard still worked).
- Programmatic focus on the gate (mount) and on Skip (gate lift) passes `focusVisible: false`, so no focus ring is drawn around the whole screen on load; keyboard Tab still shows the ring.
- `musicGain()` also sets `gain.value = 0` directly, because the getter reads the default 1 until the audio thread has applied the scheduled `setValueAtTime(0)`.
- The eq bars animate the `scale` property (5 → 16 px from the bottom) instead of the mock's `height`, keeping DESIGN.md's "transform and opacity only" rule.
- Headless Edge results (360 × 780 and 1280 × 800, `vite preview`): no music request before the tap and the film requested; no hero reveal after 10 s idle; Tab never reaches the page; clouds start with 1.37 s of film left on the 6 s film and 1.38 s on a 4 s ffmpeg cut; background transparent 1.7 s later; hero reveal ≈ 450 ms into the part; overlay removed 1.5 s into the part; focus on `#top`; page scrolls; one music request on a double tap; gain 0 → 0.6. Skip: 400 ms fade, then the reveal, music still on. Film blocked: clouds covered and parting at the gate lift. Music blocked: intro completes, no button. Reduced motion: still seal and label, no playback, 400 ms crossfade, music on, still bars. Toggle at page bottom: muted (seal with slash, `aria-pressed` false) holds, then playing. Scroll, reload, tap: parts onto the hero at the top.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 1, low 2, false 0, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | On a late film failure (watchdog, error or late `play()` rejection before 3 s) the titles stay over the hero while the clouds part (REQ-05) | `coverAndPart()` covered clouds and fog only; the titles layer is not hidden in `parting`. Fixed: titles set to opacity 0 (0 s `animate`, which also stops a running fade-in) when covering |
| low | patch | New breathe, tap-pulse and eq animations use plain `ease-in-out`, not the design token (INV-4) | Existing looping `--animate-honey-*` use `var(--ease-in-out-silk)`. Fixed |
| low | patch | `heroReveal.test.ts` comment still describes a page-load call that no longer exists | Comment reworded to the skip-fade case |

## Design Notes

- **The tap handler is synchronous up to both `play()` calls, and it runs once.** A `started` ref returns early on any later tap, Enter repeat or Space, and the gate button becomes `disabled` after the first activation. Before any `await`, state update or animation, it calls `video.play()` (skipped under reduced motion, which is read at tap time) and `startMusic(content.music)`. iOS only honours playback started in the same task as the gesture.
- **Music (`startMusic`, idempotent):**
  1. Set `navigator.audioSession.type = 'playback'` when it exists (Safari 17+), so the silent switch doesn't mute Web Audio.
  2. Create `new Audio()` with `loop`, and create or resume an `AudioContext`. Wire `createMediaElementSource → GainNode → destination`, then call `gain.setValueAtTime(0, now)`.
  3. Assign `src`, which is the first request for the file (REQ-40), then call `play()`.
  4. On the element's `playing` event, set the state to `playing` and ramp the gain to 0.6 over 2 s (`linearRampToValueAtTime`), so a slow download doesn't eat the fade.
  5. A rejected `play()` or an `error` event at any time sets `failed`. The button disappears, and the intro never waits on music.
  6. Mute is `pause()`. Unmute is `ctx.resume()` plus `play()` from the button's own click.
  7. Drop the `audio.volume` fallback: every target browser has Web Audio, and iOS ignores `volume`. The story's "`audio.volume` in the console" check reads the gain value instead (exposed as `musicGain()` for the console and the tests).
  8. Server snapshot for `useSyncExternalStore` is `idle`.
- **Placeholder chime:** about 8 s at 22.05 kHz, mono, 16-bit WAV (≈ 350 KB, loaded only after the tap). Soft sine bell partials with exponential decay on a pentatonic pattern. The total length is a whole number of beats and every note decays to silence before the end, so `loop` has no audible seam. WAV, not MP3, because MP3 encoder padding causes loop gaps.
- **Timeline:** one `async` sequence in `Intro` using Motion's `animate` (via `useAnimate`), with offsets measured from the mock:
  - **Tap (t = 0):** "Skip intro" appears. The seal goes 1 → 0.92 over 140 ms. Then the seal lifts to 1.25 and fades over 380 ms, while the names and label fade.
  - **t = 500 ms:** the film layer fades in over 900 ms, and the titles rise in over 900 ms starting 400 ms later. Polling of `cloudsDue` (a `requestAnimationFrame` loop) starts only now, so a very short film can never cloud over the lifting gate.
  - **Titles out:** they fade at 3 s of playback.
  - **Clouds (time c):** Skip hides and becomes non-interactive. The 11 clouds roll in over 1200 ms with a 40 ms stagger (`outSoft`). The titles fade over 600 ms from c + 300. The film blurs to 6 px and fades over 900 ms from c + 700. The fog goes 0 → 0.12 (at 70%) → 1 over 1400 ms from c + 300.
  - **When the fog finishes (≈ c + 1700):** the overlay background turns transparent, and the gate and film layers get `display: none`.
  - **Parting:** the clouds part over 1500 ms (`inOutSilk`) and the fog clears over 1100 ms (`ease-in`). `startHeroReveal()` fires at +450 ms and `onDone` at +1500 ms.
- **Film watchdog and failure:** the film counts as failed if `play()` rejects, the video fires `error`, or `currentTime` hasn't moved 4 s after the tap. On failure, after the gate lift, set the clouds and fog to their covered state at once and run the parting. A failure signal after the clouds have started is ignored.
- **Cancellation:** every `await` is followed by a check of the `cancelled` flag. Skip or unmount cancels the `requestAnimationFrame` loop and stops the scope's animations, without relying on Motion promises settling.
- **Skip:** pause the video, fade the overlay out over 400 ms, then call `startHeroReveal()` and `onDone`. The music is untouched. The button is ≥ 48 px tall (the mock's CSS says 44 px; INV-5 wins). It sits bottom right, clear of the safe areas.
- **Reduced motion:** no `video.play()`. The music starts in the tap. Call `startHeroReveal()`, crossfade the overlay out over 400 ms, then `onDone`. The gate's seal and label have `motion-reduce:animate-none`.
- **Page lock and scroll:** on mount, set `history.scrollRestoration = 'manual'` and call `window.scrollTo({ top: 0, behavior: 'instant' })`, because `index.css` sets smooth scrolling. While mounted, `<html>` gets `overflow: hidden` and `scrollbar-gutter: stable`, and the overlay has `touch-action: none` and `overscroll-behavior: none`.
- **Focus:** `App` keeps `introOpen` state and passes `inert` to `<main>`, `<footer>` and the music button. The gate button takes focus on mount, and focus moves to Skip when the gate lifts. On done, focus goes to `#top` (`preventScroll`).
- **Framing:** copy the mock CSS. Below `max-aspect-ratio: 9/16` the video uses `object-fit: cover`. Wider than that it fills the height, centred, with a 9% horizontal mask feather over the `#FCEEDB → #F0D9C2 → #E4C6AB` radial background. Use Tailwind arbitrary classes or a small `@utility`, and keep the CSS out of JS.
- **Music button:**
  - 48 px `rounded-full`, `border-accent`, `bg-surface`, with `right`/`bottom` at `max(16px, env(safe-area-inset-*))` and `z-30` (the intro is `z-50`).
  - Playing: three 3 px bars with staggered `eq` keyframes, still under `motion-reduce`.
  - Muted: a ~22 px seal `<img>` with a 1.5 px diagonal `primary` slash.
  - Label "Background music", with `aria-pressed={state === 'playing'}`.
## Verification

**Commands:**
- `npm run music` -- expected: writes `public/audio/placeholder-chime.wav`; a rerun gives a byte-identical file.
- `npx vitest run src/components/intro src/lib` -- expected: the new tests pass.
- `npm run test`, `npm run lint`, `npm run build`, `npm run check:secrets` -- expected: no failures.

**Manual checks (if no CLI):**
- Headless Edge at 360 × 780 and 1280 × 800, with screenshots in the system temp folder:
  - Gate idle, with no music request in the network log.
  - Tap: music state `playing` and `musicGain()` ramps to 0.6 over 2 s; a double tap starts nothing twice.
  - Titles, the clouds starting 1.4 s before the end, the hero visible through the parting clouds, the overlay removed, the page scrolling and focus on `#top`.
  - The same run with a 4 s clip.
  - Skip; film blocked; music blocked.
  - Reduced motion.
  - Music toggle after scrolling to the bottom.
  - Load and wait 10 s: the hero reveal has not started.
  - Scroll down, reload, tap: the intro parts onto the hero at the top.
- Owner after deploy: the first tap on a real iPhone and a real Android phone; music with the silent switch on; the music button clear of the home indicator.





