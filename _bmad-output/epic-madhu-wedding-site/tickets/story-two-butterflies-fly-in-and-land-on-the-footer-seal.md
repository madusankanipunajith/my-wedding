---
id: 8
type: story
title: "Two butterflies fly in and land on the footer seal"
parent: epic-madhu-wedding-site
covers: [REQ-52]
invariants: [INV-3, INV-4]
context: [docs/DESIGN.md, public/brand/seal-mm.svg]
after: [7]
refined: true
hitl: false
risk: low
---

# Two butterflies fly in and land on the footer seal

## Description

When the footer first comes into view, two small butterflies flutter in from either side, land on the seal and rest there for the rest of the visit.

## Requirements

- **REQ-52 — Wings:** Each butterfly's wings shall shade from `wax-light` to `highlight-soft`.
- **REQ-52 — Body:** Each butterfly's body and antennae shall use `accent-ink`.
- **REQ-52 — Sizes:** The two butterflies shall measure 22 px and 18 px across their wings, within 2 px.
- **REQ-52 — Hidden before:** WHILE the footer has not yet been half in view, the butterflies shall stay off-screen.
- **REQ-52 — Trigger:** WHEN at least half of the footer is in view for the first time, the butterflies shall start flying in.
- **REQ-52 — Flight paths:** The butterflies shall fly in from the left and the right on curving paths lasting 2.4 and 2.8 seconds.
- **REQ-52 — Flight easing:** Each flight shall use the `ease-in-out-silk` easing.
- **REQ-52 — Wing beat:** WHILE a butterfly flies, its wings shall beat every 180 ms, within 30 ms.
- **REQ-52 — Landing:** WHEN a butterfly's flight ends, it shall sit on the footer seal's top edge.
- **REQ-52 — Wings fold:** WHEN a butterfly lands, its wings shall fold over 400 ms.
- **REQ-52 — Rest:** WHILE the page stays open after landing, the butterflies shall stay still on the seal.
- **REQ-52 — Once:** WHEN the footer leaves and re-enters view, the butterflies shall not fly again.
- **REQ-52 — Reduced motion:** WHILE reduced motion is requested, the butterflies shall show already resting on the seal, without flight.
- **REQ-52 — Decorative:** Screen readers shall not announce the butterflies.
- **REQ-52 — No overflow:** The butterflies' flight shall cause no horizontal scroll at 360 px wide.

## Invariants & Boundaries

- Binding invariants: `INV-3` (the footer text is readable while they fly), `INV-4` (one design system)
- Named exception to DESIGN.md's "no extra decorative motifs" rule; nothing loops, so the one-continuous-animation rule holds.
- Must not change: the footer's layout, links, seal size or text; the music button stays clear of the butterflies.
- Lands on seal B, so it follows story 7.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-52 | Scroll to the footer at 360 px and 1280 px | Two butterflies flutter in from left and right, land on the seal's top edge, fold their wings and stay still | Screen recording |
| REQ-52 | Inspect both butterflies; slow the recording | Wing spans 22 ± 2 px and 18 ± 2 px; wings gold-blush, body `accent-ink`; wings beat ~every 180 ms in flight; fold over 400 ms on landing | DevTools measure + screen recording |
| REQ-52 | Scroll away and back | They stay resting; no second flight | Browser |
| REQ-52 | Before the footer is half in view | No butterflies visible anywhere | Browser |
| REQ-52 | Reduced motion on | Both already resting on the seal | DevTools emulate reduced motion |
| REQ-52 | Screen reader on the footer | Butterflies not announced | Accessibility tree |
| REQ-52 | 360 px during the flight | No horizontal scroll; music button not covered | DevTools |
| INV-3 | Footer links during the flight | Readable and tappable | Browser |

Verify: On a 360px phone and desktop, scrolling to the footer brings two butterflies in once; they land on the seal and stay still; reduced motion shows them already resting.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#enhancements (Butterflies land on the footer seal)
- design — docs/DESIGN.md#layout--spacing (row 8, Footer)

## Notes

- Risk: low — purely decorative, at the very end of the page.
- Decision (2026-12-18): Butterflies fly once and rest; the owner declined a looping flutter.
