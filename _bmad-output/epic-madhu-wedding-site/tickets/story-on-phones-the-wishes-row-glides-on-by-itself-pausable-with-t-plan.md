---
title: 'On phones the wishes row glides on by itself, pausable, with the active wish highlighted'
type: feature
ticket: '6'
created: '2026-12-18'
status: built
baseline_revision: '54a06857a5212af0e821aaf13db6b9e0cac607fd'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-on-phones-the-wishes-row-glides-on-by-itself-pausable-with-t.md
  - docs/DESIGN.md
  - docs/design/intro-mock.html
  - docs/project-brief.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-47, REQ-48, REQ-49, REQ-50; INV-3, INV-4, INV-5

**Problem:** On phones, story 2's wishes row moves only under the guest's finger, so most guests see one or two wishes and never notice the rest.

**Approach:** Add a slideshow layer to story 2's phone `SwipeRow`. It advances every 5 s with the WCAG 2.2.2 holds (touch, focus, off screen, hidden tab, paused, reduced motion), highlights the active card with a travelling gold light, and puts progress dots and a pause/play button below the row. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:** INV-3 (the first card is readable on entry; the slideshow never gates rendering); INV-4 (tokens, `ease-out-soft`, and the wish card from `docs/DESIGN.md` → Wishes slider; the travelling light and the pill fill are the named exception to "one continuous animation"); INV-5 (the pause/play button and each dot's tap area are ≥ 48 px tall). Honour `prefers-reduced-motion` with no auto-advance, no button, a still border, a full pill, and instant jumps.

**Never:** Change story 2's swipe, snap, peek or arrow-key behaviour, the region's `aria-label`, the desktop masonry, the skeletons, the empty wall, `GET /api/wishes` or `/admin`. Add no carousel library. Touch nothing in the hero (story 3), the intro (story 4) or the other sections (story 5).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-47 | Settle index | card offsets `[0, 300, 600]`, `scrollLeft` 290 | active index 1 | — |
| REQ-47 | Loop | active 3 of 4 (zero-based), timer fires | next index 0 | — |
| REQ-47 | Holds | any of: touching, focused, < 50% in view, tab hidden, paused, reduced motion, desktop, < 2 wishes | countdown not running | — |
| REQ-47 | Release | all holds clear while playing | running; a fresh 5 s countdown starts and the pill empties | — |
| REQ-48 | Toggle | press pause, then play | `aria-pressed` true then false; label swaps; a fresh 5 s countdown after play | — |
| REQ-49 | One wish | 1 approved wish at 360 px | one card in the active style; no dots, no button, no timer | — |
| REQ-50 | Dot jump | tap dot 3 of 4 | row scrolls card 3 to the start (instantly under reduced motion); dot 3 is the selected tab | — |

</frozen-after-approval>

## Code Map

- `src/components/wishes/WishesSection.tsx` -- `SwipeRow` (lines 84–123) is the only phone code to extend. Keep its region, `onKeyDown` (`scrollBy` one card), its classes and the reveal. The `Skeletons`, `EmptyWall` and `Masonry` components stay untouched.
- `src/components/wishes/WishCard.tsx` -- `WishCard` accepts `className`; the active/inactive styling goes on the wrapping `<li>` or through `className`. Do not change its look on desktop.
- `src/components/wishes/useMediaQuery.ts` -- reuse it. `SwipeRow` renders only below 768 px, so it does not re-check the breakpoint.
- `motion/react` `useReducedMotion` -- already the reduced-motion source in this file.
- `src/index.css` -- `@theme` tokens (`--color-accent #d4a24c`, `--color-highlight #c98b8b`, `--ease-out-soft`). Add the `@property --wish-angle`, the `wish-orbit` and `wish-fill` keyframes, and the active-card `::before` utility here.
- `docs/design/intro-mock.html` -- lines 179–212 (CSS) and 647–729 (JS) are the reference implementation: the conic mask, the dot/pill CSS, the 120 ms scroll-settle debounce and the hold wiring. Port its behaviour, not its DOM mutation.
- `src/components/hero/heroReveal.test.ts` -- test pattern. Vitest runs `environment: 'node'` with no DOM, so only pure logic is unit-tested.

## Tasks & Acceptance

**Execution:**
- [x] `src/components/wishes/slideshow.ts` -- pure helpers: `DWELL_MS = 5000`, `nearestIndex(offsets, scrollLeft)`, `nextIndex(i, n)`, `isRunning(holds)` -- the testable core of REQ-47.
- [x] `src/components/wishes/slideshow.test.ts` -- cover every matrix row that these helpers decide.
- [x] `src/components/wishes/useWishSlideshow.ts` -- hook that takes the row and region refs, `count` and `reduced`. It owns `active`, `paused`, the hold flags, the scroll-settle listener, the IntersectionObserver (threshold 0.5), `visibilitychange`, touch/pointer/focus holds and the single `setTimeout`. It returns `{ active, paused, running, cycle, togglePause, goTo }`.
- [x] `src/components/wishes/WishesSection.tsx` -- `SwipeRow` uses the hook: active and inactive classes on each `<li>`, plus `WishNav` below the region (a dot tab list and a pause/play button, both hidden when `count < 2`, the button also hidden under reduced motion). Update the `SwipeRow` doc comment.
- [x] `src/index.css` -- the travelling-light border, the pill fill keyframes and their reduced-motion fallbacks.
- [x] Do not commit or push. The commit happens at step 5, and deploying needs the owner's go-ahead.

**Acceptance Criteria:**
- Every requirement line in the story file's `## Requirements` holds at 360 px in a browser.
- WHILE the screen is ≥ 768 px, the wishes section shall render exactly as story 2 did.

## Implementation Notes

- Focus hold counts only `:focus-visible` focus, so a tap that focuses the region does not hold the row after the finger lifts (the touch hold covers the tap itself).
- The highlight (ring, glow, `wish-light` `::before`) sits on the `<li>` with `rounded-lg`, so `WishCard` and the desktop masonry are untouched.
- `goTo` on the card already at the start edge dispatches a synthetic `scroll` so the settle handler still runs.
- Matrix audit added `src/components/wishes/wishNav.test.ts`: static-markup tests for the pause/play labels and `aria-pressed`, the selected "Wish n of N" tab, a single wish (active style, no dots or button), and `scrollToCard` (smooth jump, instant under reduced motion). `SwipeRow`, `WishNav` and `scrollToCard` are exported for these tests.
- Verified in headless Edge at 360 px with a stubbed `/api/wishes`: 0→1→2→3→0 every 5 s; pause/play labels, `aria-pressed` and fresh countdown; dot jump with 28 px pill and 35% passed dots; touch, keyboard-focus and off-screen holds; reduced motion (no advance, no button, still border, full pill, instant jump); one wish; loading; 1280 px masonry. Tap targets measured 48 px.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 1, low 7, false 0, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | Off-screen hold reads `isIntersecting`, so the row keeps advancing until it is fully off screen (REQ-47 Off screen) | `isIntersecting` is true at any ratio > 0; threshold only sets when the callback fires. Fixed: `intersectionRatio >= 0.5` |
| low | patch | Travelling light pops on and off instead of easing with the highlight (REQ-49 Change) | `::before` existed only on the active card. Fixed: `wish-light` on every card at opacity 0 with a 500 ms fade, orbit paused; `wish-light-on` shows and runs it |
| low | patch | Row padding (`pt-1`/`pb-6`) clips the `0 14px 34px` glow (REQ-49 Glow) | `overflow-x-auto` clips y too. Fixed: `pt-5 pb-12` with `-mt-4 -mb-6`, so layout is unchanged |
| low | patch | No test covers the fresh countdown on release and play (matrix rows Release, REQ-48 Toggle) | Logic lived only in the hook. Fixed: `startsFreshCountdown` in `slideshow.ts`, tested |
| low | reject | Tap focus that later becomes keyboard focus (arrow keys) does not hold the row (REQ-47 Held by focus) | Real but rare on phones (tap, then a hardware keyboard), and arrow presses already restart the countdown; the fix adds a listener |
| low | reject | Dot pill animates `width`, against DESIGN.md's transform/opacity-only rule (INV-4) | The design's own reference mock animates `width` on the same 9 px dot; no visible or performance harm, and a transform rework breaks the outline |
| low | reject | Tab list has no panels or roving tabindex | DESIGN.md and REQ-50 specify exactly `role="tablist"`/`role="tab"` with "Wish n of N" and `aria-selected`, as the mock does; a roving-focus widget adds complexity |
| low | reject | Tapping the already-active last dot does nothing | Last card cannot reach the start edge, so `scrollTo` clamps without scrolling; it is already the active wish, so nothing needs to happen |

## Design Notes

- **One timer, restarted on every edge.** `running = count >= 2 && !reduced && !paused && !touching && !focused && inView && tabVisible`. An effect keyed on `[running, active, cycle]` sets one `setTimeout(DWELL_MS)` when running and clears it on cleanup. The pill's fill element is keyed on `cycle`, which goes up whenever `running` turns true or a card settles while running, so a fresh 5 s always starts with an empty pill (story decision: every release resets). While not running, the fill gets `animation-play-state: paused`, so it stops where it is.
- **Settle → active.** On a passive `scroll` listener, debounce 120 ms, then `nearestIndex(cards.map(c => c.offsetLeft - first.offsetLeft), row.scrollLeft)`. A timer, a dot, a swipe or story 2's arrow keys all arrive here, so arrow keys stay unchanged.
- **Touch hold.** Use `touchstart`/`touchend`/`touchcancel` on the row, plus `pointerdown` with a window `pointerup` for mouse. Do not rely on pointer events alone, because they fire `pointercancel` as soon as native panning starts, which would release the hold mid-swipe.
- **Focus hold** is `focusin`/`focusout` on the region (with a `relatedTarget` check). The dots and the button sit outside the region, so pressing play by keyboard is not held (story verification row).
- **Jump.** `goTo(i)` calls `row.scrollTo({ left: offset(i), behavior: reduced ? 'auto' : 'smooth' })`. The settle handler then sets `active`.
- **Highlight.** Each `<li>` transitions `opacity` and `scale` over 500 ms `ease-out-soft`, going from 0.62/0.96 to 1/1. The active card gets `shadow-[0_0_0_1px_rgba(212,162,76,.35),0_14px_34px_rgba(201,139,139,.28)]` and the `wish-orbit` `::before` (conic gradient on `--wish-angle`, masked to a 2 px border, 3.2 s linear infinite). Under `motion-reduce` the `::before` becomes a still `linear-gradient(accent, highlight)`. The card's shadow change also eases over the 500 ms.
- **Dots.** Each tab is a `<button role="tab">` with min-h 48 px and min-w 24 px, holding a 9 px `rounded-full border border-accent` span. The span widens to 28 px when active, shows `bg-accent/35` when already passed, and the active one holds an `absolute inset-0 origin-left bg-accent` fill animating `scaleX 0→1` over 5 s (`scale-x-100`, still, when auto-advance is off). The button is 48 × 48 `rounded-full border border-border`, showing ❚❚ or ▶ with `aria-pressed` and the two labels.
- Keep everything inside the wishes folder. Nothing else repeats this logic, so there is nothing to consolidate.

## Verification

**Commands:**
- `npx vitest run src/components/wishes` -- expected: the slideshow tests pass.
- `npm run test`, `npm run lint`, `npm run build` -- expected: no failures.

**Manual checks (if no CLI):**
- `npm run dev` at 360 px with 4 approved wishes (or a stubbed `/api/wishes`): run every row of the story's Verification table, including reduced-motion emulation, 1 wish, the loading state and 1280 px.
