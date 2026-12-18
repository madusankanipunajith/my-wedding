---
id: 6
type: story
title: "On phones the wishes row glides on by itself, pausable, with the active wish highlighted"
parent: epic-madhu-wedding-site
covers: [REQ-47, REQ-48, REQ-49, REQ-50]
invariants: [INV-3, INV-4, INV-5]
context: [docs/DESIGN.md, docs/design/intro-mock.html, docs/project-brief.md]
after: [2]
refined: true
hitl: false
risk: low
---

# On phones the wishes row glides on by itself, pausable, with the active wish highlighted

## Description

Story 2's phone wishes row now auto-advances every 5 seconds, looping, and stops while touched, focused, off screen, paused or under reduced motion. The active card glows with a travelling gold edge, and progress dots below show and jump to each wish.

## Requirements

Every clause applies WHILE the screen is narrower than 768 px and at least two approved wishes have loaded.

**Auto-advance**

- **REQ-47 — Advance:** WHEN a card has stayed at the row's start edge for 5 seconds, the wishes row shall scroll smoothly to the next card.
- **REQ-47 — Loop:** WHEN the last card has stayed at the start edge for 5 seconds, the wishes row shall scroll to the first card.
- **REQ-47 — Restart on settle:** WHEN a card settles at the start edge while the slideshow is playing, the wishes row shall start a fresh 5-second countdown.
- **REQ-47 — Held by touch:** WHILE a finger or pointer is on the wishes row, the row shall not auto-advance.
- **REQ-47 — Held by focus:** WHILE keyboard focus is on the wishes row region, the row shall not auto-advance.
- **REQ-47 — Off screen:** WHILE less than half of the wishes row is on screen, the row shall not auto-advance.
- **REQ-47 — Hidden tab:** WHILE the browser tab is hidden, the wishes row shall not auto-advance.
- **REQ-47 — Release:** WHEN every hold ends while the slideshow is playing, the wishes row shall start a fresh 5-second countdown.
- **REQ-47 — Reduced motion:** WHILE the device requests reduced motion, the wishes row shall never auto-advance.

**Pause and play**

- **REQ-48 — Button shown:** WHILE motion is allowed, the wishes section shall show a pause/play button below the row, outside the row region.
- **REQ-48 — Pause:** WHEN the guest presses pause, the wishes row shall stop auto-advancing until the guest presses play.
- **REQ-48 — Play:** WHEN the guest presses play, the wishes row shall start a fresh 5-second countdown.
- **REQ-48 — Pressed state:** The pause/play button shall set `aria-pressed` to true while the slideshow is paused.
- **REQ-48 — Label:** The pause/play button shall read "Pause the wishes slideshow" while playing and "Play the wishes slideshow" while paused.
- **REQ-48 — Hidden:** WHILE reduced motion is requested, the wishes section shall hide the pause/play button.

**Active wish**

- **REQ-49 — Active:** The wishes row shall treat the card at its start edge as the active card.
- **REQ-49 — Full size:** The active card shall show at full opacity and scale 1.
- **REQ-49 — Ring:** The active card shall show a 1 px ring in `accent` at 35% opacity.
- **REQ-49 — Glow:** The active card shall show a `0 14px 34px` glow in `highlight` at 28% opacity.
- **REQ-49 — Travelling light:** WHILE motion is allowed, a 2 px gold-to-blush light shall travel around the active card's border once every 3.2 seconds.
- **REQ-49 — Still border:** WHILE reduced motion is requested, the active card shall show a still 2 px gold-to-blush border.
- **REQ-49 — Inactive:** Each inactive card shall show at 62% opacity and scale 0.96.
- **REQ-49 — Change:** WHEN the active card changes, the wishes row shall ease opacity, scale and highlight over 500 ms with `ease-out-soft`.

**Dots**

- **REQ-50 — One per wish:** The wishes section shall show one 9 px dot with an `accent` outline per wish, below the row and outside the row region.
- **REQ-50 — Jump:** WHEN the guest taps a dot, the wishes row shall bring that dot's wish to the start edge.
- **REQ-50 — Instant jump:** WHILE reduced motion is requested, the wishes row shall jump to a tapped dot's wish without smooth scrolling.
- **REQ-50 — Current:** The dot of the active wish shall widen into a 28 px pill.
- **REQ-50 — Passed:** Each dot before the active wish shall fill with `accent` at 35% opacity.
- **REQ-50 — Progress:** WHILE the countdown runs, the active pill shall fill with gold from left to right over 5 seconds.
- **REQ-50 — Progress held:** WHILE the row is held or paused, the active pill's fill shall stop where it is.
- **REQ-50 — Progress off:** WHILE reduced motion is requested, the active pill shall show full and still.
- **REQ-50 — Tab list:** The dots shall form a tab list in which each dot is a tab named "Wish n of N".
- **REQ-50 — Selected:** The active wish's dot shall be the selected tab.

## Invariants & Boundaries

- Binding invariants: `INV-3` (reading never waits), `INV-4` (one design system), `INV-5` (tap targets: the pause/play button and each dot's tap area are 48 px, overriding the 44 px in `docs/DESIGN.md`)
- Desktop (≥ 768 px), the loading skeletons, the empty wall and a single wish keep story 2's behaviour: no auto-advance, no dots, no pause/play button. A single wish shows as one card in the active style.
- Must not change: story 2's swipe, snap, peek and arrow-key behaviour, the row region's label, the desktop masonry with "Show more", `GET /api/wishes`, or `/admin`.
- Replaces story 2's "Never automatic" clause on phones only.
- Out of this story: hero (story 3), intro (story 4), other sections (story 5).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-47 | 4 approved wishes at 360 px, row on screen, untouched | Card changes every 5 s; after the 4th it returns to the 1st | Phone or DevTools touch mode, timed |
| REQ-47 | Swipe to card 3, then wait | Fresh countdown on card 3; advances 5 s later | Same |
| REQ-47 | Hold a finger on the row for 12 s, then lift | No advance while held; pill fill stops; after lifting the pill empties and the card advances 5 s later | Same |
| REQ-47 | Tab into the row region and wait 12 s | No advance while focused | Keyboard |
| REQ-47 | Scroll the section mostly off screen for 12 s; switch tabs for 12 s | No advance in either case; fresh 5 s on return | Same |
| REQ-47 / REQ-48 / REQ-49 / REQ-50 | Reduced motion on | Never advances; no pause/play button; still border; pill full and still; dot tap jumps instantly | DevTools emulate reduced motion |
| Boundaries | One approved wish; loading; 1280 px | One card in the active style with no dots or button; skeleton row without dots; masonry as in story 2 | Browser |
| REQ-48 | Press pause, swipe to another card, wait 12 s, press play | No advance while paused, even after the swipe; label and `aria-pressed` change; advances 5 s after play | Browser + accessibility tree |
| REQ-48 | Focus the play button by keyboard and press it | Slideshow resumes (the button is outside the row region) | Keyboard |
| REQ-49 | Watch the active card | Full opacity and scale; 1 px gold ring and blush glow; light circles every 3.2 s; others at 62% and 0.96; changes ease over 500 ms | Browser, computed styles |
| REQ-50 | Tap dot 3 | Row brings wish 3 to the start; dot 3 becomes a 28 px pill; dots 1–2 filled at 35%; pill fills over 5 s | Browser |
| REQ-50 | Pause mid-countdown | Pill fill stops where it is | Browser |
| REQ-50 | Screen reader on the dots | Tab list; "Wish 3 of 4", selected | Accessibility tree |
| INV-3 | Scroll the section into view | Wishes readable within 300 ms; the slider never delays the first card | Browser |
| INV-5 | Pause/play button and each dot | Tap area at least 48 px tall | DevTools measure |

Verify: On a 360px phone with 4 approved wishes, the row advances every 5 s and loops; touching it, pausing it or scrolling it away stops the advance; the active card is highlighted; tapping a dot jumps to that wish; reduced motion never advances and hides the pause button.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#wishes-slider-phones--768px
- design — docs/DESIGN.md#layout--spacing (Wishes wall row)
- design — docs/DESIGN.md#components (Wish card)
- design — docs/design/intro-mock.html, wishes section (dots and pause/play markup)
- brief — docs/project-brief.md#2-scope (row 8)

## Notes

- Risk: low — a slider bug only affects how wishes are browsed on phones; no data, money or privacy is involved.
- Decision (2026-12-18): The pause/play button and each dot's tap area are 48 px, keeping INV-5 over the 44 px in `docs/DESIGN.md`.
- Decision (2026-12-18): The travelling light and the progress fill may run together in the wishes slider, a named exception to DESIGN.md's one-continuous-animation rule; the owner will note it in DESIGN.md.
- Decision (2026-12-18): With one approved wish, the phone row shows that card in the active style, with no auto-advance, no dots and no pause/play button.
- Decision (2026-12-18): After any hold ends (touch, focus, off screen, hidden tab), the countdown starts a fresh 5 seconds and the pill empties.
