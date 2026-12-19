---
title: 'Footer butterflies flap in 3D and land slowly'
type: feature
ticket: '11'
created: '2026-12-19'
status: built
baseline_revision: '099bd97c14e36d0809026e3955d2df55bae5d6c0'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-footer-butterflies-flap-in-3d-and-land-slowly.md
  - _bmad-output/epic-madhu-wedding-site/tickets/story-two-butterflies-fly-in-and-land-on-the-footer-seal-plan.md
  - docs/DESIGN.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-55, REQ-52; INV-3, INV-4

**Problem:** The footer butterflies look flat (their wings squash sideways) and arrive too quickly; the owner wants depth and a gentle arrival.

**Approach:** Keep story 8's component, trigger, colours, sizes, landing spots and reduced-motion pose. Make each wing its own element hinged at the body that swings with `rotateY` under perspective. Lengthen the flights to 4.5 s and 5 s, then add a 0.8 s hover with slower beats, a 0.4 s touch-down, an 800 ms upright fold, and one 700 ms open-and-close 1.2 s later, then rest. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:** INV-3 (footer links readable and tappable; butterflies stay `pointer-events-none`); INV-4 (tokens, `ease.inOutSilk` for the flight, transform and opacity only; no image files). Once per page load, `aria-hidden`, no horizontal scroll at 360 px. Nothing loops after the last flutter.

**Never:** Change `Footer.tsx`'s layout, links, text, seal size or position, or the music button. Add an animation library beyond Motion. Add wing shading, a landing shadow or grow-in scaling (owner declined).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-55 | Flight timing | `flight('left')`, `flight('right')` | reach the hover point at 4.5 s and 5 s; whole path lasts flight + 0.8 s + 0.4 s; last keyframe exactly the landing spot (0, 0) with the resting tilt | — |
| REQ-55 | Hover | the path between flight end and touch-down | stays within 12 px above the landing spot for 0.8 s, then reaches (0, 0) 0.4 s later | — |
| REQ-55 | Slowing | flight keyframe times | the last eighth of the flight takes far longer than a middle eighth | — |
| REQ-55 | Settle schedule | phase timeline from the trigger | beating → hovering at flight end → folding at +1.2 s (800 ms) → flutter 1.2 s after the fold ends (700 ms) → resting | — |
| REQ-55 | Wing markup | rendered butterfly | two wing elements, each hinged at the body (`transform-origin` on the body edge) inside a parent with `perspective`; `rotateY`, not a sideways `scale` | — |
| REQ-52 | Kept | reduced motion; before trigger | reduced: resting at the spot, wings folded upright, no transition or animation; before trigger: first keyframe, invisible | — |

</frozen-after-approval>

## Code Map

- `src/components/footer/butterflyFlight.ts` -- `PATHS` (durations 2.4/2.8), `flight(side)` sampling 9 points with silk-spread `times`, `BUTTERFLIES` (spans, landing spots, `rest` tilt). Extend: flight portion ends at a hover point just above the spot, then hover and touch-down keyframes; `times` rescaled over the total; export the phase timings.
- `src/components/footer/Butterflies.tsx` -- `FlyingButterfly` (outer `motion.span`, `onAnimationComplete` → `landed`), `wingStyle()` (`scale: 0.3 1` fold), `ButterflySvg` (one 24 × 20 SVG with two wing `g`s, body `rect`, antennae `path`, gradient via `useId`). Replace the wing groups with two HTML wing elements, each its own SVG half. Keep the gradient-per-butterfly and token colours.
- `src/index.css` -- `--animate-wing-beat` (line 71) and `@keyframes wing-beat` (123, CSS `scale`). Change it to a `rotate: y` swing (or a `transform: rotateY`), and add a 360 ms hover variant and the one-shot flutter keyframes.
- `src/components/footer/butterflies.test.ts` -- existing flight and markup tests. Update the durations, the reduced-motion fold assertion (no longer `scale:0.3 1`) and the wing-class checks; keep the colour, size, `aria-hidden`, `pointer-events-none` and footer tests.
- `src/components/Footer.tsx` -- read only; wraps the seal in `<Butterflies footerRef>` with `overflow-x-clip`.

## Tasks & Acceptance

**Execution:**
- [x] `src/components/footer/butterflyFlight.ts` -- 4.5 s / 5 s flights to a hover point, the hover and touch-down keyframes, and exported phase timings -- pure and testable.
- [x] `src/index.css` -- 3D wing-beat (180 ms), hover beat (360 ms) and one-shot flutter (700 ms) keyframes -- tokens and silk ease.
- [x] `src/components/footer/Butterflies.tsx` -- hinged 3D wings and the phase timeline (beating, hovering, folding, flutter, resting) with cleanup on unmount.
- [x] `src/components/footer/butterflies.test.ts` -- every matrix row; keep story 8's still-valid tests.
- [x] Do not commit or push.

**Acceptance Criteria:**
- WHEN the footer is half in view at 360 px and 1280 px, the butterflies shall fly in with wings swinging about the body with visible depth.
- WHEN a butterfly reaches the seal, it shall hover, settle, fold upright, flutter once 1.2 s later and then stay still.
- WHEN the footer leaves and re-enters view, the butterflies shall not fly again.
- WHILE the flight runs at 360 px, the page shall have no horizontal scroll and the music button shall stay uncovered.

## Implementation Notes

- **Path:** `flight(side)` returns 12 keyframes: 9 flight samples (story 8's curve plus a linear blend to the hover point `HOVER_Y = -8`), a hover bob to −10.5 px at +0.4 s, back to −8 at +0.8 s, and (0, 0) at +1.2 s. `times` scale the silk-spread flight times by flight ÷ total; `ease` is per segment: `linear` through the flight samples, `ease.inOutSilk` for the bob, `ease.outSoft` for the touch-down. The opacity fade covers the first 10% of the flight. `flightSeconds(side)`, `LANDING` and `phases(side)` (ms after the trigger) are exported.
- **Wings:** two absolutely positioned `span`s (`w-1/2`, `origin-right` / `origin-left`) each hold a 12 × 20 SVG half (`viewBox` `0 0 12 20` and `12 0 12 20`), inside a `perspective-[60px]` wrapper (no `preserve-3d`, so the body layer paints last instead of being depth-sorted behind the wings). The body, antennae and the per-butterfly gradient `defs` sit in a top 24 × 20 SVG. `--wing-dir` (1 / −1) mirrors the keyframes so both wings lift towards the viewer; open is `rotateY(0)`, folded `rotateY(±80deg)`.
- **Hover beat is three iterations, not infinite:** headless Edge does not start a CSS transition when the same property's running animation is removed in the same style change, so the fold snapped to 80°. `--animate-wing-hover` therefore plays its own `wing-hover` keyframes (a new name, so it starts afresh instead of retiming the running `wing-beat`) 3 × 360 ms (1.08 s, covering the hover and most of the touch-down) and ends open and still; the 800 ms fold then transitions cleanly from 0°. This also keeps nothing looping.
- **Timeline:** one `useEffect` (keyed on `flying`) schedules the `phases` with `setTimeout`s and clears them on unmount or if reduced motion switches on; `onAnimationComplete` is gone. Until the first timer fires, `flying` alone shows `beating`.
- **Verified (2026-12-19):** `npx vitest run src/components/footer` (21 tests), `npm run test` (23 files, 270 tests), `npm run lint` and `npm run build` pass. Headless Edge (Playwright `channel: 'msedge'`, `vite preview`, curtain opened and intro skipped, `/api/wishes` stubbed) at 360 × 780 and 1280 × 800, sampled every ~50 ms from the scroll:
  - Left: `wing-beat 0.18s` from ~50 ms, `0.36s` at ~4.53 s, fold transition at ~5.73 s (0° → 21° → 52° → 72° → 80° over ~600–800 ms), `wing-flutter 0.7s` at ~7.73 s, still at 80° from ~8.43 s. Right: 0.36 s at ~5.06 s, fold ~6.23 s, flutter ~8.23 s, still ~8.91 s.
  - Near the spot each hovers 8–10.5 px above it for ~0.8 s, then reaches 0 within ~0.4 s.
  - `scrollWidth === clientWidth`, every footer link is the top element at its centre, and neither butterfly overlaps the music button throughout; after scrolling to the top and back the state is identical (no second flight).
  - Reduced motion: at the spot, opacity 1, wings ±80° with no animation or transition.
  - Frames are in `%TEMP%\madhu-butterflies-3d\` (`360-t*.png` at 4×, `1280-t*.png`, `360-reduced.png`); the script is `%TEMP%\madhu-shots\butterflies-3d.mjs`.
- **Not checked:** a real screen reader (asserted via `aria-hidden` in the tests), Safari/Firefox 3D rendering, and a real phone.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 2, low 2, false 0, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | The hover beat never played (REQ-55 Hover beat) | The hover reused `@keyframes wing-beat`; a same-name swap only retimes the running animation, already past 3 × 360 ms. Fixed with its own `wing-hover` keyframes; headless Edge samples now show three full swings during the hover and an eased 800 ms fold |
| medium | patch | Folded and beating wings painted over the body and antennae | `transform-3d` (preserve-3d) paints by depth. Removed it and kept `perspective`; zoomed headless Edge frame shows the body on top |
| low | patch | `--animate-wing-hover` comment claimed three beats cover hover and touch-down | 1.08 s < 1.2 s. Comment reworded |
| low | reject | No test renders the hovering, folding and flutter wing classes and styles | A test gap, not a defect users meet; adding it needs a new testing seam, and static markup could not have caught the hover-beat bug. The phase timings are tested and the browser checks cover the visuals |

## Design Notes

- **3D wings:** CSS 3D transforms on SVG `g` elements are unreliable, so each wing is an absolutely positioned `span` holding its own SVG half (`viewBox` the 12 × 20 half, same paths and gradient). The wrapper gets `perspective` (about 60 px) and `transform-style: preserve-3d`. The left wing's `transform-origin` is its right edge (the body line), the right wing's its left edge. Beat: `rotateY` 0° → about 70° → 0° (mirrored sign per side). Fold upright: about 80°, so the wings read as a thin pair over the body. The body and antennae sit in a top SVG layer above the wings.
- **Path:** the flight portion keeps story 8's curve and silk spread, ending at a hover point (0, −8 px). Hover keyframes add a tiny 2–3 px bob; touch-down eases to (0, 0) and the resting tilt. Total `duration` = flight + 1.2 s, with `times` rescaled so the flight share still follows the silk ease.
- **Phases:** a single `useEffect` started when `flying` becomes true schedules the phase changes with `setTimeout`s from the exported timings, cleared on unmount. Phase → wing class: `beating` → `animate-wing-beat`; `hovering` → `animate-wing-hover`; `folding` → inline transition to the folded angle over 800 ms (`ease-out-soft`); `flutter` → `animate-wing-flutter` (one iteration, 700 ms, ends folded); `resting` → folded, no animation. Replace `onAnimationComplete`-driven landing with this timeline.
- **Reduced motion:** unchanged pose (spot, tilt, opacity 1), wings at the folded angle with no transition or animation.

## Verification

**Commands:**
- `npx vitest run src/components/footer` -- expected: pass.
- `npm run test`, `npm run lint`, `npm run build` -- expected: no failures.

**Manual checks (if no CLI):**
- Headless Edge at 360 × 780 and 1280 × 800 (`vite preview`, intro skipped): frames during flight, hover, fold and flutter; zoomed frame of the 3D wings; `scrollWidth === clientWidth` during flight; no second flight after scrolling away and back; reduced motion resting.
