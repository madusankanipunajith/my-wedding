---
title: 'A honey drop drips once under each section title'
type: feature
ticket: '9'
created: '2026-12-19'
status: built
baseline_revision: '6fc04189f4e3201d94a9f28bb3ecb2552ccee2f0'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-a-honey-drop-drips-once-under-each-section-title.md
  - docs/DESIGN.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-53; INV-3, INV-4

**Problem:** Section titles reveal with no touch of the brand's honey drop, the ornament chosen instead of a bee.

**Approach:** In the shared `SectionTitle` (used by The Couple, Our Story, Wedding Details, Gallery, RSVP and Wishes), add one absolutely positioned 7 × 9 px `accent` drop in the hero cue's drop shape under the subtitle. When the subtitle's fade-in completes, the drop forms 300 ms later, swells, drips 24 px and fades, all within 1.2 s on `ease-in-out-silk`, once per title per visit. It is `aria-hidden`, absent under reduced motion, and never moves text or changes the section's height. The titles' own reveal is unchanged. Every requirement line in the story file is an acceptance criterion of this plan.

</frozen-after-approval>

## Implementation Notes

Oneshot: one small addition to the shared title component; every listed section already uses it.

- `src/components/Section.tsx`: `SectionTitle` gains a `relative` wrapper and a `HoneyDrop` (`absolute top-full`, so it sits in the title's bottom margin and never affects layout). The subtitle's `onAnimationComplete` starts it; `whileInView` is `once`, so it plays once. Keyframes: opacity 0 → 1 → 1 → 0, scale 0 → 1, y 0 → 24 px, times 0 / 0.3 / 0.45 / 1 over 1.2 s, `ease.inOutSilk`, 0.3 s delay. Not rendered under reduced motion.
- `src/components/sections.test.ts`: static-markup check (hidden, absolute, untappable, 7 × 9 px, `bg-accent`, after the subtitle).
- Decision (2026-12-19, owner): the drop now drips again each time a title comes back into view (overrides REQ-53 "Once"). The title's own reveal still plays once. `SectionTitle` watches the title with `useInView` (amount 0.2) and remounts the drop (`key`) on each entry after the subtitle has shown.

## Verification

**Commands:**
- `npx vitest run src/components` -- expected: passes, including a static-markup check that the drop is `aria-hidden`, absolutely positioned and 7 × 9 px.
- `npm run test`, `npm run lint`, `npm run build` -- expected: no failures.

## Review Triage Log

Pass 1 (quick): 3 findings.

- low · reject -- `ease.inOutSilk` applies per keyframe step (swell, hold, drip and fade), not once over the whole 1.2 s. Each phase is silk-eased within the 1.2 s window, which matches DESIGN.md's "(1.2s, ease-in-out-silk)"; respacing the times like the butterflies adds complexity for no visible difference.
- low · patch -- No test for "no drop under reduced motion". Added `src/components/sectionTitle.reduced.test.ts` (file-level mock of `useReducedMotion`).
- low · patch -- `bg-accent` substring check would pass for `bg-accent-ink`; the drop shape was unasserted. Tightened to a whole-class match and added the shape class.

