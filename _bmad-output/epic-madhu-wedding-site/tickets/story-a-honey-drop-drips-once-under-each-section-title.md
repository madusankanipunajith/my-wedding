---
id: 9
type: story
title: "A honey drop drips once under each section title"
parent: epic-madhu-wedding-site
covers: [REQ-53]
invariants: [INV-3, INV-4]
context: [docs/DESIGN.md]
after: []
refined: true
hitl: false
risk: low
---

# A honey drop drips once under each section title

## Description

As each section title reveals, a single gold honey drop forms under its subtitle, drips down and fades, once per title per visit.

## Requirements

- **REQ-53 — Titles:** The honey drop shall appear under the titles of The Couple, Our Story, Wedding Details, Gallery (when shown), RSVP and Wishes.
- **REQ-53 — Look:** The honey drop shall use `accent` gold in the logo's drop shape, 7 by 9 px.
- **REQ-53 — Timing:** WHEN a section subtitle's fade-in finishes, a honey drop shall form beneath it 300 ms later.
- **REQ-53 — Swell:** WHEN the honey drop forms, it shall swell to full size.
- **REQ-53 — Drip down:** WHEN the honey drop has swelled, it shall drip 24 px down.
- **REQ-53 — Fade:** WHILE the honey drop drips, it shall fade out.
- **REQ-53 — Duration:** The swell, drip and fade together shall last 1.2 seconds with the `ease-in-out-silk` easing.
- **REQ-53 — Once:** WHEN a section title re-enters view, its honey drop shall not drip again.
- **REQ-53 — Reduced motion:** WHILE reduced motion is requested, the section titles shall show no honey drop.
- **REQ-53 — Decorative:** Screen readers shall not announce the honey drops.
- **REQ-53 — No layout shift:** The honey drop shall not move any text or change the section's height.

## Invariants & Boundaries

- Binding invariants: `INV-3` (titles readable immediately; the drop never delays them), `INV-4` (one design system: the honey drop is the brand's own ornament)
- No bees: the owner declined a bee as off-brand; this drop replaces it.
- Must not change: the section titles' own reveal (script word, then subtitle), the hero, or the footer butterflies (story 8).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-53 | Scroll the page at 360 px and 1280 px | Under each listed title, one gold drop forms ~300 ms after the subtitle, drips 24 px and fades over 1.2 s | Screen recording |
| REQ-53 | Scroll back up past a title | No second drip | Browser |
| REQ-53 | Reduced motion on | No drops | DevTools emulate reduced motion |
| REQ-53 | Screen reader on a section title | Drop not announced | Accessibility tree |
| REQ-53 | Measure section heights before and after the drip | Unchanged | DevTools |
| INV-3 | Titles during the drip | Readable at once | Browser |

Verify: Scrolling the page at 360px and desktop, each section title shows one honey drop dripping once; scrolling back does not repeat it; reduced motion shows none.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#enhancements (A honey drop on each section title)
- design — docs/DESIGN.md#scroll-reveals (section titles)

## Notes

- Risk: low — purely decorative and one-off.
- Decision (2026-12-18): A single honey drop under each section title replaces the proposed bee, which goes against the brand's "no bees" rule.
- The existing `honey-drip` keyframes (hero scroll cue) loop forever; this drop plays once, so it needs its own one-off animation.
