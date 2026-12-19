---
id: 10
type: story
title: "Guests open a velvet curtain gate onto the ballet"
parent: epic-madhu-wedding-site
covers: [REQ-54]
invariants: [INV-2, INV-3, INV-4, INV-5]
context: [docs/DESIGN.md, docs/design/intro-mock.html, public/brand/seal-mm.svg]
after: [4, 7]
refined: true
hitl: false
risk: medium
---

# Guests open a velvet curtain gate onto the ballet

## Description

The intro gate becomes a pair of wax-rose velvet curtains with seal B, "You're invited", the couple's names, "Request the honour of your presence" and a clear "Open invitation" button. Tapping it starts the music and film as before, and the curtains part onto the ballet film, which then hands over to the clouds and the hero as today.

## Requirements

**The gate**

- **REQ-54 — Curtains:** The intro gate shall show two velvet curtain panels that meet in the middle of the screen.
- **REQ-54 — Velvet:** Each curtain panel shall show vertical folds shading between `wax-dark`, `wax` and `wax-light`.
- **REQ-54 — Trim:** Each curtain panel's inner edge shall carry a thin `accent` gold trim.
- **REQ-54 — Seal:** The gate shall show seal B centred over the curtains, at most 150 px wide.
- **REQ-54 — Invited:** Below the seal, the gate shall show "You're invited" in `label-caps`.
- **REQ-54 — Names:** Below "You're invited", the gate shall show the couple's names in Great Vibes.
- **REQ-54 — Honour:** Below the names, the gate shall show "Request the honour of your presence" in Cormorant Garamond italic.
- **REQ-54 — Text colour:** The gate's lines shall use `seal-letter` cream.
- **REQ-54 — Button:** Below the lines, the gate shall show an "Open invitation" pill button at least 48 px tall.
- **REQ-54 — Button look:** The "Open invitation" button shall have a `surface` fill, an `accent` border and a `primary` `label-caps` label.
- **REQ-54 — Hint:** Below the button, the gate shall show "Tap to begin" in `label-caps`.
- **REQ-54 — Whole screen:** WHEN the guest taps anywhere on the curtains, the intro shall open as if the button were pressed.
- **REQ-54 — Keyboard:** WHEN the gate appears, the "Open invitation" button shall take keyboard focus.
- **REQ-54 — Keys:** WHEN the button has focus, Enter and Space shall open the intro.
- **INV-2 — Idle motion:** WHILE the gate waits, the site shall move only the seal's breathing and the hint's pulse.

**Opening**

- **REQ-54 — Same tap:** WHEN the guest opens the gate, the site shall start the music and the film within that same activation.
- **REQ-54 — Content fades:** WHEN the guest opens the gate, the seal, lines, button and hint shall fade out over 300 ms.
- **REQ-54 — Curtains part:** WHEN the guest opens the gate, the curtain panels shall slide apart to the screen edges over 1.4 seconds.
- **REQ-54 — Easing:** The curtains' parting shall use the `ease-in-out-silk` easing.
- **REQ-54 — Gather:** WHILE the curtains part, each panel shall narrow as it moves outward, like gathered fabric.
- **REQ-54 — Film behind:** WHILE the curtains part, the ballet film shall fade up behind them.
- **REQ-54 — Hand-over:** WHEN the curtains have parted, the intro shall continue with the film, clouds and hero reveal as before.
- **REQ-54 — Skip:** WHEN the curtains start to part, the intro shall show "Skip intro".
- **REQ-54 — Film failure:** IF the film fails to start, THEN the curtains shall part onto the clouds parting.
- **REQ-54 — Reduced motion:** WHEN a guest with reduced motion opens the gate, the intro shall crossfade into the site over 400 ms without moving the curtains.

## Invariants & Boundaries

- Binding invariants: `INV-2` (nothing before the tap except the seal's breathing and the hint's pulse; no sound), `INV-3` (the page is rendered behind the intro), `INV-4` (one design system: wax trio, `seal-letter`, `accent`, `surface`, no blur or glass), `INV-5` (the button and "Skip intro" are at least 48 px)
- Replaces story 4's gate look and its seal press-and-lift; story 4's music, film, clouds, hero hand-over, skip, failure paths, music button and the every-visit rule stay as they are.
- No personal greeting such as "Dear Mr & Mrs Silva": per-guest links are an epic non-goal.
- The curtains are drawn in CSS or SVG from design tokens; no image file.
- Must not change: the music button, the hero, or any section below it.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-54 | Fresh load at 360 px and 1280 px | Velvet curtains with gold inner trim; seal B; "You're invited", names, "Request the honour of your presence"; "Open invitation" pill; "Tap to begin"; only seal and hint move; no sound | Browser |
| REQ-54 | Tap the button; reload and tap the curtain away from the button | Both open the intro | Browser |
| REQ-54 | Load, press Enter; reload, press Space | Button focused on load; both keys open the intro | Keyboard |
| REQ-54 | Open at 360 px | Content fades in 300 ms; curtains part to the edges over 1.4 s, narrowing; film fades up behind; "Skip intro" appears; then clouds and hero as before | Screen recording |
| REQ-54 | Block the film request; open | Curtains part onto the clouds parting | DevTools request blocking |
| REQ-54 | Reduced motion on; open | 400 ms crossfade; curtains never move; music starts | DevTools emulate reduced motion |
| REQ-54 | iPhone Safari and Android Chrome, first tap | Music and film both start from the single tap | Real phones |
| INV-5 | Button and "Skip intro" | Each at least 48 px tall | DevTools measure |

Verify: On a 360px phone and desktop, the gate shows wax-rose velvet curtains with seal B and an "Open invitation" button; one tap starts the music and parts the curtains onto the ballet film, which hands over to the clouds and hero; reduced motion crossfades.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#enhancements (Curtain gate)
- design — docs/DESIGN.md#ballet-film-intro-about-75s-every-visit
- design — docs/design/intro-mock.html (film, clouds and timings the curtains hand over to)

## Notes

- Risk: medium — the intro is every guest's first moment, but the music and film still start from the same tap as story 4; only the gate's look and opening change.
- Check beyond criteria: the owner re-runs the first-tap check on a real iPhone and Android phone after deploy, because emulators do not enforce the autoplay rule.
- Decision (2026-12-19): The owner chose wax-rose velvet with a thin gold trim over the reference image's dark grey satin, so the gate matches the seal and palette.
- Decision (2026-12-19): The curtains open onto the ballet film, keeping the film, clouds and hero hand-over.
- Decision (2026-12-19): The gate reads "You're invited" above the names and "Request the honour of your presence" below; no personal greeting.
- Decision (2026-12-19): A visible "Open invitation" button joins the whole-screen tap, so guests know where to tap.
