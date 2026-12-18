---
title: 'Two butterflies fly in and land on the footer seal'
type: feature
ticket: '8'
created: '2026-12-18'
status: built
baseline_revision: '06d77d2bd712a706e827de7702686669269de474'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-two-butterflies-fly-in-and-land-on-the-footer-seal.md
  - docs/DESIGN.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-52; INV-3, INV-4

**Problem:** The footer seal ends the page without the small moment of delight the owner asked for.

**Approach:** Wrap the footer seal in a `Butterflies` component. When at least half the footer is first in view, two inline-SVG butterflies (22 px and 18 px) fly in once from the left and the right on curving 2.4 s and 2.8 s paths, wings beating every 180 ms, then land on the seal's top edge, fold their wings over 400 ms and rest. Under reduced motion they are simply resting there. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:**
- INV-3: the footer links and text stay readable and tappable during the flight. The butterflies are `pointer-events-none`.
- INV-4: wings use a `wax-light` → `highlight-soft` gradient, and the body and antennae use `accent-ink`. Flights use `ease.inOutSilk`, and only `transform` and `opacity` animate.
- The butterflies are `aria-hidden`. The flight happens once per page load and nothing loops.

**Never:**
- Don't change the footer's layout, links, text, the seal's size or position, or the music button.
- Don't use an animation library beyond Motion, and don't use image files.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-52 | Flight path | `flight('left')`, `flight('right')` | durations 2.4 s and 2.8 s; first keyframe off-screen on its own side (x ≤ −55vw / ≥ 55vw); last keyframe exactly the landing spot (0, 0); at least one mid keyframe off the straight line (curving) | — |
| REQ-52 | Markup | rendered butterflies | both `aria-hidden`; wing spans 22 and 18 px; wing gradient stops `--color-wax-light` → `--color-highlight-soft`; body and antennae `--color-accent-ink`; `pointer-events-none` | — |
| REQ-52 | Before trigger | footer not yet half in view | butterflies at the first keyframe, opacity 0 | — |
| REQ-52 | Reduced motion | `reduced = true` | rendered at the landing spot, wings folded, no flight | — |

</frozen-after-approval>

## Code Map

- `src/components/Footer.tsx` -- replace the seal `<img>` (76 px, `mx-auto block`, `drop-shadow`) with `<Butterflies>` wrapping that same `<img>` unchanged. Add `overflow-x-clip` to the `<footer>` so off-screen starts can never create a horizontal scroll. That's a clip only, with no layout change.
- `src/lib/motion.ts` -- `ease.inOutSilk`.
- `src/index.css` -- `@theme` keyframes pattern (`--animate-*`). Add `--animate-wing-beat` (180 ms, `scaleX` 1 → 0.35 → 1, infinite, silk ease).
- `src/components/SealOrnament.tsx`, `src/components/wishes/useMediaQuery.ts` -- patterns for `useReducedMotion`. Motion's `useInView(ref, { amount: 0.5, once: true })` is the trigger.
- `src/components/sections.test.ts` -- pattern for static-markup tests in the node environment.

## Tasks & Acceptance

**Execution:**
- [x] `src/components/footer/butterflyFlight.ts` -- pure `flight(side)` returning `{ x: string[], y: number[], rotate: number[], duration }`: a curving path from off-screen to (0, 0), plus the landing offsets and spans for each butterfly.
- [x] `src/components/footer/Butterflies.tsx` -- the wrapper (relative, 76 px), the seal as children, two absolutely positioned butterflies (an inline SVG with left and right wings and a body), `useInView` on the footer element passed by ref, flight with `animate`, wing beat while flying, fold on `onAnimationComplete`, and a reduced-motion resting state.
- [x] `src/index.css` -- the wing-beat keyframes.
- [x] `src/components/Footer.tsx` -- wire it in, and add the footer ref and `overflow-x-clip`.
- [x] `src/components/footer/butterflies.test.ts` -- every matrix row: the pure flight paths, the static markup (resting and pre-flight states via a `reduced` prop).
- [x] Do not commit or push. The commit happens at step 5.

**Acceptance Criteria:**
- Every requirement line in the story file's `## Requirements` holds in a browser at 360 px and 1280 px.
- WHEN the footer leaves and re-enters view, the butterflies shall stay resting.

## Implementation Notes

- **Silk over the whole path:** `flight(side)` samples a parametric path at 9 evenly spaced points (x linear in vw, y a downward-ending arc plus a small wobble, rotate a bank that settles to the resting tilt) and gives each sample the time at which the `ease.inOutSilk` curve reaches it (inverse cubic-bezier by bisection). Motion plays these keyframes with `ease: 'linear'` and `times`, so the silk easing covers the whole flight rather than each segment. `flight` also returns `times`.
- **Paths:** left starts at (−62vw, −60px) over 2.4 s, right at (62vw, −40px) over 2.8 s; both end at (0vw, 0). Opacity goes 0 → 1 over the first 10%.
- **Landing spots (tuned by eye at 4× zoom):** the 22 px butterfly sits at `left: 14px; top: -7px`, resting at −12°; the 18 px one sits at `right: 12px; top: -4px`, resting at +12°. Both perch on the wax rim above the "MADHUSANKA" ring text.
- **Wings:** two `g` groups with `transform-origin: 12px 11px` (the body). `--animate-wing-beat` animates the CSS `scale` property (1 → 0.35 → 1, 180 ms, silk, infinite) only while flying. On landing the class is dropped and the inline `scale: 0.3 1` with a `scale 400ms var(--ease-out-soft)` transition folds them. Under reduced motion they render with `scale: 0.3 1` and no transition.
- **Testing seam:** `Butterflies` takes an optional `reduced` prop that overrides `useReducedMotion()`. `Footer`'s props are unchanged. Motion server-renders a zero starting opacity as `0.001`.
- **Verified (2026-12-18):** `npx vitest run src/components/footer` (16 tests), `npm run test` (21 files, 255 tests), `npm run lint` and `npm run build` pass. Headless Edge (Playwright `channel: 'msedge'`, `vite preview`, intro skipped, `/api/wishes` stubbed) at 360 × 780 and 1280 × 800:
  - The butterflies stay at opacity 0.001 and off-screen (x −67…−45 / 411…429 at 360) before the trigger and with 40% of the footer visible.
  - They fly in once the footer is scrolled into full view, and their wings report `wing-beat 0.18s` during flight. They land at 2.4 s and 2.8 s with a `scale 0.4s` transition to `0.3 1`.
  - Throughout the flight `scrollWidth === clientWidth` (360/360, 1280/1280), every footer link is the top element at its centre, and neither butterfly overlaps the music button.
  - Measured spans are 22 px and 18 px.
  - After scrolling to the top and back, the transforms and the folded wings are unchanged and there is no second flight.
  - Under reduced motion they rest from the start, folded with no transition.
  - Frames are in `%TEMP%\madhu-butterflies\` (`360-t*.png`, `1280-t*.png`, `zoom-landing.png`, `zoom-no-preference.png`, `zoom-reduce.png`).
- **Not checked:** a real screen reader. `aria-hidden` is asserted in the tests instead. The fold's 400 ms was checked from the computed `transition`, not measured frame by frame.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 0, low 3, false 2, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| low | patch | Reduced motion turned on after mount leaves the butterflies off-screen or stopped mid-path (REQ-52 Reduced motion) | Resting pose was only in `initial`. Fixed: `animate` drives them to `resting` (0 s) whenever `reduced` is true |
| low | reject | Reduced motion turned off after resting replays the flight from off-screen (REQ-52 Once) | Real but needs an OS setting change mid-visit; preventing it adds a latch state |
| false | reject | Wing beat breaks "one continuous animation" alongside the music button's equaliser | DESIGN.md's butterfly Enhancement specifies the ~180 ms wing beat as part of the one-off flight, and Enhancements override earlier rules |
| false | reject | Animating CSS `scale` breaks INV-4's "transform and opacity only" | `scale` is an individual transform property (CSS Transforms 2), composited like `transform`; stories 4 and 5 use it the same way |
| low | reject | No tests for the beating and folding states or a second trigger | Matrix rows are tested; these need a real animation environment and were checked in headless Edge (Implementation Notes) |

## Design Notes

- **Shape:**
  - One `Butterfly` SVG (`viewBox="0 0 24 20"`) with a left and a right wing, each an upper and lower lobe path filled with a `linearGradient`.
  - The gradient ids are unique per butterfly (`useId`). The stops are `var(--color-wax-light)` and `var(--color-highlight-soft)`.
  - The body is a thin rounded `rect` and the antennae two short curved `path`s, all in `var(--color-accent-ink)`.
  - The rendered width is the wing span (22 px and 18 px).
- **Flight:**
  - An outer `motion.span` animates `x` (vw strings converted via `calc` or px from `window.innerWidth` at trigger time), `y` (px, a gentle up-down arc with 3–4 keyframes), `rotate` (a small banking tilt, ending tilted ±12° on the seal) and `opacity` (0 → 1 in the first 10%).
  - It runs over `duration` with `ease.inOutSilk`, applied to the whole path through `times`, not per segment.
  - Before the trigger it sits at the first keyframe with opacity 0. After landing it stays at the last keyframe.
- **Wings:**
  - Each wing is a `span` holding half the SVG (or two `g` groups with `transform-origin` at the body).
  - The `animate-wing-beat` class applies while flying, mirrored for the right wing.
  - On landing the class is removed and the wings transition to a folded `scaleX(0.3)` over 400 ms (`ease-out-soft`), and stay there.
  - Reduced motion renders folded with no transition.
- **Landing spots:** relative to the 76 px seal box. The larger butterfly sits at about `left: 14px; top: -9px` and the smaller at about `right: 12px; top: -6px`, both on the wax rim, not over the ring text. Tune them by eye in the browser.
- **Trigger:**
  - `useInView(footerRef, { amount: 0.5, once: true })`.
  - Pass the footer ref from `Footer` (forward it as a prop) so "half of the footer" is measured on the footer, not the seal.
  - Footers shorter than the viewport still reach 50%.

## Verification

**Commands:**
- `npx vitest run src/components/footer` -- expected: the new tests pass.
- `npm run test`, `npm run lint`, `npm run build` -- expected: no failures.

**Manual checks (if no CLI):**
- Headless Edge at 360 × 780 and 1280 × 800, after skipping the intro:
  - Scroll to the footer and take frame screenshots during and after the flight.
  - No horizontal scroll (`scrollWidth === clientWidth`) during the flight.
  - Measure the two wing spans.
  - Scroll away and back: no second flight.
  - Reduced motion: resting from the start.
  - The music button is not covered.



