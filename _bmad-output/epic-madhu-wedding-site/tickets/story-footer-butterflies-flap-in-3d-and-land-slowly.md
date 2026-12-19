---
id: 11
type: story
title: "Footer butterflies flap in 3D and land slowly"
parent: epic-madhu-wedding-site
covers: [REQ-55]
invariants: [INV-3, INV-4]
context: [docs/DESIGN.md, public/brand/seal-mm.svg]
after: [8]
refined: true
hitl: false
risk: low
---

# Footer butterflies flap in 3D and land slowly

## Description

The two footer butterflies from story 8 gain depth and a gentler arrival: their wings hinge at the body and swing in 3D instead of squashing flat, and they fly in more slowly, hover briefly above the seal with slower beats, touch down softly, fold their wings slowly and give one last gentle open-and-close before resting.

## Requirements

**Wings in 3D**

- **REQ-55 — Hinge:** Each wing shall swing about the butterfly's body line, with perspective, rather than shrinking sideways.
- **REQ-55 — Beat in flight:** WHILE a butterfly flies, its wings shall swing up and down every 180 ms, within 30 ms.

**Slow landing**

- **REQ-55 — Flight length:** The butterflies shall fly in from the left and the right over 4.5 and 5 seconds, within 0.2 s.
- **REQ-55 — Slowing:** WHILE a butterfly nears the seal, its speed shall fall smoothly towards zero.
- **REQ-55 — Hover:** WHEN a butterfly reaches the seal, it shall hover just above its landing spot for 0.8 s before touching down.
- **REQ-55 — Hover beat:** WHILE a butterfly hovers, its wings shall swing every 360 ms, within 60 ms.
- **REQ-55 — Touch-down:** WHEN the hover ends, the butterfly shall settle onto its landing spot on the seal's top edge over 0.4 s.

**Settling**

- **REQ-55 — Slow fold:** WHEN a butterfly touches down, its wings shall fold upright over 800 ms.
- **REQ-55 — Last flutter:** WHEN 1.2 s have passed after the fold, the butterfly shall open and close its wings once over 700 ms.
- **REQ-55 — Rest:** WHEN the last flutter ends, the butterfly shall stay still on the seal for the rest of the visit.

**Unchanged from story 8**

- **REQ-52 — Kept:** The colours, sizes, trigger, once-per-visit rule, reduced-motion resting pose, screen-reader hiding and no-horizontal-scroll rule shall hold as in story 8.

## Invariants & Boundaries

- Binding invariants: `INV-3` (footer text readable and tappable while they fly), `INV-4` (one design system: tokens, `ease-in-out-silk`, transform and opacity only)
- Replaces story 8's flat wing squash, 2.4 s and 2.8 s flights and 400 ms fold; keeps everything else from story 8.
- Nothing loops: the last flutter plays once, so the one-continuous-animation rule holds.
- Must not change: the footer's layout, links, text, the seal's size or position, the music button.
- No image files, no new animation library.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-55 | Scroll to the footer at 360 px and 1280 px; slow the recording | Wings swing about the body with visible depth, not a flat squash | Screen recording |
| REQ-55 | Time the flight | Left lands about 4.5 s and right about 5 s after the trigger, slowing before the seal | Screen recording |
| REQ-55 | Watch the arrival | Each hovers about 0.8 s just above the seal with slower beats, then settles over about 0.4 s | Screen recording |
| REQ-55 | After touch-down | Wings fold upright over about 800 ms; about 1.2 s later one open-and-close; then still | Screen recording |
| REQ-52 | Scroll away and back; reduced motion on; screen reader; 360 px during flight | No second flight; resting folded with reduced motion; not announced; no horizontal scroll, music button clear | Browser, DevTools |
| INV-3 | Footer links during the flight | Readable and tappable | Browser |

Verify: On a 360px phone and desktop, the butterflies flap in 3D, drift in slowly, hover, settle on the seal, fold slowly, flutter once more and rest; reduced motion shows them already resting.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- story — _bmad-output/epic-madhu-wedding-site/tickets/story-two-butterflies-fly-in-and-land-on-the-footer-seal.md
- design — docs/DESIGN.md#enhancements (Butterflies land on the footer seal; 3D wings and slow landing)

## Notes

- Risk: low — decorative, at the very end of the page.
- Decision (2026-12-19): The owner chose 3D hinged wings only; shaded wings, a landing shadow and grow-in depth were declined.
- Decision (2026-12-19): The owner chose a longer flight with a hover and slower beats, and a slow fold followed by one gentle open-and-close.
- Decision (2026-12-19): Story 8 is built, so this ships as follow-up story 11; story 8's ticket and plan stay as they are.
