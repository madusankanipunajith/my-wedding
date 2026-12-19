---
title: 'Guests open a velvet curtain gate onto the ballet'
type: feature
ticket: '10'
created: '2026-12-19'
status: built
baseline_revision: 'e415f2273d77462371209de7cd48e02a7432af03'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-guests-open-a-velvet-curtain-gate-onto-the-ballet.md
  - docs/DESIGN.md
  - docs/design/intro-mock.html
  - public/brand/seal-mm.svg
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-54; INV-2, INV-3, INV-4, INV-5

**Problem:** The intro gate is a plain cream screen with a seal that presses and lifts; the owner wants wax-rose velvet curtains with seal B, an invitation line-up and a visible "Open invitation" button that part onto the ballet film.

**Approach:** Restyle only the gate inside `Intro.tsx`: two CSS-drawn velvet panels under a centred content block, a real "Open invitation" button plus a whole-screen tap layer. Opening replaces the seal press-and-lift with a 300 ms content fade and a 1.4 s curtain parting while the film fades up behind; story 4's film, clouds, hero hand-over, skip, failure paths and reduced motion stay as they are. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:** INV-2 (before the tap only the seal breathes and "Tap to begin" pulses; no sound; no music request); INV-3 (the page stays rendered behind the intro); INV-4 (wax trio, `seal-letter`, `accent`, `surface`, `primary` tokens; `label-caps`, Great Vibes, Cormorant italic; `ease-in-out-silk`; transform and opacity only; no blur or glass, no image file for the curtains); INV-5 (the "Open invitation" button and "Skip intro" are each ≥ 48 px tall). Music and `video.play()` stay synchronous inside the activation.

**Never:** Change `MusicButton`, `music.ts`, `clouds.ts`, the hero, `heroReveal.ts`, `App.tsx` or any section below the hero. Add a personal greeting. Add a library. Change the film, cloud, part or skip timings beyond moving the film fade-up to the moment of opening.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-54 | Gate markup | intro rendered, nothing tapped | two curtain panels; seal B ≤ 150 px; "You're invited", names, "Request the honour of your presence", one enabled "Open invitation" button with `min-h-12`, "Tap to begin"; no music URL | — |
| INV-2 | Idle motion | gate markup | only the seal (`animate-breathe`) and the hint (`animate-tap-pulse`) animate, both with `motion-reduce:animate-none` | — |
| REQ-54 | Whole screen | tap on the curtains away from the button | intro opens exactly as from the button | second activation ignored |
| REQ-54 | Film failure | `play()` rejects or video errors during the parting | clouds and fog sit covered behind the curtains; once the curtains finish, the clouds part | — |
| REQ-54 | Reduced motion | tap with reduced motion | music starts; no film; 400 ms crossfade; curtains never move | — |
| INV-5 | Tap targets | gate and skip markup | both buttons carry `min-h-12` | — |

</frozen-after-approval>

## Code Map

- `src/components/intro/Intro.tsx` -- the only behaviour file. Gate markup (lines 227–254), `open()` (89–113, unchanged except recording the open time), `playFilm()` (115–131, replace the seal press/lift), `coverAndPart()` (172–183, must wait for the curtains), `part()` (hides the gate layer with `parting ? 'hidden'`), Skip (300–308, `z-[3]`). Layer order today: gate, film, titles `z-[1]`, clouds/fog `z-[2]`, skip `z-[3]`.
- `src/index.css` -- `@utility intro-film` (243) is the pattern for a new `@utility curtain-velvet`; tokens `--color-wax*`, `--color-seal-letter`, `--ease-in-out-silk`; `animate-breathe` and `animate-tap-pulse` already exist.
- `src/lib/motion.ts` -- `ease.inOutSilk`, `ease.outSoft`.
- `src/components/intro/intro.test.ts` -- static-markup gate tests to rewrite for the new gate; keep the film, music URL, clouds/skip and music-button tests.
- `docs/DESIGN.md` §Enhancements "2026-12-19 · Curtain gate" -- the look; §Ballet film intro step 1–2 describe the old gate and are superseded by it.

## Tasks & Acceptance

**Execution:**
- [x] `src/index.css` -- add `@utility curtain-velvet`: a horizontal `repeating-linear-gradient` of `wax-dark → wax → wax-light → wax → wax-dark` folds sized in percent of the panel, plus a soft top and bottom shade from `color-mix` with `wax-dark` -- tokens only, scales with the panel.
- [x] `src/components/intro/Intro.tsx` -- new gate markup, layer order, opening timeline, failure wait -- per Design Notes.
- [x] `src/components/intro/intro.test.ts` -- gate tests for every markup row of the matrix (curtains, seal width, the four lines, one enabled "Open invitation" button with `min-h-12`, only two looping animations, no music URL).
- [x] Do not commit or push; deploying needs the owner's go-ahead.

**Acceptance Criteria:**
- WHEN the gate is idle at 360 px and 1280 px, the browser shall show the velvet curtains meeting in the middle with gold inner trim and the centred content, with no horizontal scroll.
- WHEN the guest presses Enter or Space on load, the intro shall open, because the button already has focus.
- WHEN the guest opens the gate, the content shall reach opacity 0 at 300 ms and the curtains shall be off-screen at 1.4 s, with "Skip intro" shown from the start of the parting.
- WHEN the curtains have parted, the film, titles, clouds and hero reveal shall follow with story 4's timings.
- IF the film request is blocked, THEN the curtains shall part onto covered clouds that then part onto the hero.
- WHEN a reduced-motion guest opens the gate, the music shall start and the overlay shall crossfade out over 400 ms with the curtains unmoved.

## Implementation Notes

- Desktop scrollbar gutter: the intro keeps `scrollbar-gutter: stable`, and a fixed overlay cannot paint over the gutter, so at 1280 px a 12 px cream strip showed beside the right curtain. `Intro.tsx` sets `html` background to `wax-dark` on mount and clears it in `open()` and on unmount, so the gutter matches the curtain's outer fold while the gate waits and is cream again behind the film.
- Only Cormorant italic 500 is loaded, so the honour line uses `font-medium italic`, like the other italic lines on the site.
- Added `happy-dom` as a devDependency (test-only, owner-approved) and `src/components/intro/intro.dom.test.ts` (`// @vitest-environment happy-dom`, `react-dom/client` + `act`, real timers). It covers the Whole screen (curtain tap opens once; later taps call neither `startMusic` nor `play`), Film failure (clouds and fog covered while the gate shows; gate hidden only after ~1.4 s; `onDone` after the part) and Reduced motion (music, no `play`, panels never transformed, `onDone` at ~400 ms) rows. It deletes happy-dom's partial `Element.prototype.animate` so Motion uses its JS animator. Removing the curtain wait in `coverAndPart()` makes the film-failure test fail.
- Verified in headless Edge via DevTools protocol against `vite preview` (screenshots in `%TEMP%\curtain-check`): idle 360/1280, no music request before the tap, Enter, Space, corner tap, timeline (content 0 by 320 ms, panels off-screen by 1.5 s, Skip un-inerted at once), film blocked (gate visible until ~1.4 s over covered clouds, then clouds part and intro ends), reduced motion (panels unmoved, overlay at ~0.5 opacity at 200 ms, gone by 800 ms, music requested, film paused).

- Review patches: the gate content block got a radial near-`wax-dark` shade behind the text (contrast); the `html` gutter background now clears `CURTAINS` ms after the tap on the film path; `watchFilm()` comment corrected; DOM tests gained a titles-stay-hidden check on film failure, a focus-on-mount check, and wider timing margins. The first shade used `ellipse max(40%, 300px) 28%`, which Edge rejects (the whole background was dropped); changed to `ellipse 380px 30%` and confirmed in headless Edge screenshots at 360 and 1280.
- Owner feedback (2026-12-19): the dark centre shade looked like a blur and was removed. Instead the seal gets a `seal-rim` utility (thin `accent` rim, soft `seal-letter` halo, `wax-dark` drop shadow), and the gate text gets a tighter second `wax-dark` text-shadow for legibility. The small cream text over the light folds is below WCAG AA again; the owner chose the look over the shade.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 1, low 4, false 2, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | Cream gate text on `wax-light` folds is about 2.1:1, below DESIGN.md's WCAG AA rule | Token ratios confirmed; blurred text-shadow gave no solid backing. Fixed with a radial near-`wax-dark` shade on the content block (then corrected to a CSS value Edge accepts) |
| low | patch | Cream scrollbar-gutter strip returns beside the right curtain during the 1.4 s parting | `open()` cleared the `html` background at the tap. Fixed: cleared after `CURTAINS` ms on the film path |
| low | patch | `watchFilm()` doc comment claims a guarantee it does not provide | Polling starts at `FILM_IN`; the gate is protected by `z-[3]` and `COVERED` > `CURTAINS`. Comment reworded |
| low | patch | DOM tests on real timers had 100–150 ms margins | Widened to check not-done at 200 ms and gate hidden at 1700 ms |
| low | patch | REQ-54 Keyboard (button focused on load) had no automated test | Added a `document.activeElement` check after mount |
| false | reject | Titles could fade in over the clouds on the film-failure path | New assertion shows titles stay at opacity 0 at ~1.3 s; removing the zero-duration animate in `coverAndPart()` makes it fail (0.94), so that call cancels the delayed fade-in |
| false | reject | `happy-dom` breaks the frozen "Never: Add a library" boundary | The owner approved happy-dom as a test-only dev dependency in this session during the matrix test audit; it ships nothing to the browser |

## Design Notes

- **Layer order (bottom → top):** film, titles `z-[1]`, clouds and fog `z-[2]`, gate layer `z-[3]`, Skip `z-[4]`. The gate must sit above the clouds so a film failure shows clouds *behind* the parting curtains.
- **Gate layer:** a `div` (`absolute inset-0`, `cursor-pointer`, `onClick={open}`) holding two panels and a centred content block; `pointer-events-none` once the stage leaves `gate`. The content block holds the seal (`w-[min(36vw,150px)]`), the three lines and a native `<button type="button">Open invitation</button>` (`label-caps rounded-full border border-accent bg-surface text-primary min-h-12 px-7`, `onClick={open}`, disabled after the gate). The button bubbles into the layer's click; `open()`'s `started` guard makes the second call a no-op. Keyboard comes from the native button; the layer itself is not focusable. Focus the button on mount with `focusVisible: false`, as today.
- **Panels:** `absolute inset-y-0 w-1/2 curtain-velvet`, left with `origin-left`, right with `origin-right`; a 3 px `bg-accent` strip on each inner edge. Cream text gets a soft `wax-dark` text-shadow for contrast over `wax-light` folds.
- **Opening (`playFilm`):** at t = 0 animate the content to opacity 0 (300 ms, `outSoft`), the left panel to `x: '-100%', scaleX: 0.3` and the right to `x: '100%', scaleX: 0.3` (1.4 s, `inOutSilk`) so each slides to its edge while narrowing, and the film layer to opacity 1 (900 ms). Titles rise in with a 900 ms delay (curtains mostly open). At `FILM_IN` (500 ms) focus Skip and start `watchFilm()` or `coverAndPart()` as today. Remove `SEAL_PRESS` and the seal/names/label refs.
- **Failure wait:** record `r.openedAt = performance.now()` in `open()`. `coverAndPart()` covers clouds and fog at once (behind the curtains), then waits `max(0, CURTAINS - elapsed)` before `part()`, so the gate layer is never hidden mid-parting. `rollClouds()` already waits 1.7 s, longer than any remaining curtain time.
- **Reduced motion and Skip:** unchanged (`fadeOut()` fades the whole overlay); the panels are never animated on that path.

## Verification

**Commands:**
- `npx vitest run src/components/intro` -- expected: gate, film and music-button tests pass.
- `npm run test`, `npm run lint`, `npm run build`, `npm run check:secrets` -- expected: no failures.

**Manual checks (if no CLI):**
- Headless Edge at 360 × 780 and 1280 × 800 (`vite preview`), screenshots in the system temp folder: idle gate; no music request before the tap; Enter and Space; a tap on a curtain corner; mid-parting frame; film blocked; reduced motion.
- Owner after deploy: the first tap on a real iPhone and Android phone starts both music and film.
