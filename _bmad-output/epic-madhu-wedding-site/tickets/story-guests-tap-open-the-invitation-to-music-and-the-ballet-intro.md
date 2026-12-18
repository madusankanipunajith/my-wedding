---
id: 4
type: story
title: "Guests tap open the invitation to music and the ballet intro"
parent: epic-madhu-wedding-site
covers: [REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-08, REQ-40]
invariants: [INV-2, INV-3, INV-4, INV-5]
context: [docs/DESIGN.md, docs/design/intro-mock.html, docs/design/mock-assets/ballet-pirouette.mp4, docs/design/mock-assets/ballet-poster.jpg, docs/design/mock-assets/cloud-1.png, docs/design/mock-assets/cloud-2.png, docs/design/mock-assets/cloud-3.png, public/brand/seal-mm.svg]
after: [3]
refined: true
hitl: false
risk: high
---

# Guests tap open the invitation to music and the ballet intro

## Description

A guest taps the wax-seal gate, music starts and the ballet film rolls into the cloud reveal that hands over to the hero reveal, with skip, failure, mute and reduced-motion paths as designed; the film plays on every visit. Ships a generated placeholder music loop until the couple supplies a licensed track.

## Requirements

**Gate**

- **REQ-01 — Gate:** WHEN a guest opens the site, the intro shall cover the screen with `surface`, the wax seal, the couple's names and "♪ Tap to begin".
- **REQ-01 — Gate styles:** The gate shall show the seal at most 190 px wide, the names in Great Vibes and the tap label in `label-caps`.
- **REQ-01 — One button:** The whole gate shall be one button labelled "Open the invitation" that Enter and Space activate.
- **REQ-01 — No scroll:** WHILE the intro shows, the page behind it shall not scroll.
- **REQ-01 — No focus behind:** WHILE the intro shows, keyboard focus shall stay inside the intro.
- **INV-2 — Seal breathes:** WHILE the gate waits, the seal shall breathe from scale 1 to 1.03 over 2.4 seconds, repeating.
- **INV-2 — Label pulses:** WHILE the gate waits, the tap label shall pulse.
- **INV-2 — Silent gate:** WHILE the gate waits, the site shall play no sound.
- **REQ-40 — Music after tap:** The site shall not request the music file before the guest activates the gate.
- **REQ-01 — Film preload:** WHILE the gate waits, the site shall preload the ballet film.

**Tap and film**

- **REQ-02 — Film starts in the tap:** WHEN the guest activates the gate, the site shall start the film within that same activation.
- **REQ-02 — Music starts in the tap:** WHEN the guest activates the gate, the site shall start the music within that same activation.
- **REQ-02 — Music fade:** WHEN the music starts, it shall fade from silence to 60% volume over 2 seconds.
- **REQ-02 — Music loop:** WHILE the music plays, it shall loop.
- **REQ-02 — Seal press:** WHEN the guest activates the gate, the seal shall press to scale 0.92 over 140 ms.
- **REQ-02 — Gate lifts:** WHEN the seal press ends, the seal, names and tap label shall lift to scale 1.25 and fade out over 380 ms.
- **REQ-03 — Every visit:** WHEN any guest activates the gate, the intro shall play the film, whether or not they visited before.
- **REQ-02 — Film fades up:** WHEN the gate has been activated for 500 ms, the film layer shall fade in over 900 ms.
- **REQ-02 — Titles in:** WHEN the film layer fades in, "Two hearts, one dance" and "Our wedding invitation" shall rise in at the top over a cream fade.
- **REQ-02 — Titles out:** WHEN the film has played for 3 seconds, the titles shall fade out.
- **REQ-04 — Skip shown:** WHILE the film plays, the intro shall show "Skip intro" at the bottom right.
- **REQ-02 — Phone framing:** WHILE the screen is 9:16 or narrower, the film shall cover the full screen.
- **REQ-02 — Wide framing:** WHILE the screen is wider than 9:16, the film shall fill the height, centred.
- **REQ-02 — Feathered edges:** WHILE the screen is wider than 9:16, the film's side edges shall feather into a `#FCEEDB → #F0D9C2 → #E4C6AB` radial gradient.
- **REQ-02 — Film length:** The intro shall time its clouds from the film's actual duration, never a fixed length.

**Clouds and reveal**

- **REQ-02 — Clouds roll in:** WHEN 1.4 seconds of film remain, 11 clouds shall roll in from all sides over 1200 ms, staggered by 40 ms.
- **REQ-02 — Film fades under:** WHILE the clouds roll in, the film shall blur and fade.
- **REQ-02 — Fog rises:** WHILE the clouds roll in, a cream fog shall rise to full.
- **REQ-02 — See-through:** WHEN the clouds have covered the screen, the intro's background shall turn transparent.
- **REQ-02 — Clouds part:** WHEN the intro's background is transparent, the clouds shall part outwards, scale up and fade over 1500 ms.
- **REQ-02 — Fog clears:** WHILE the clouds part, the fog shall clear.
- **REQ-02 — Hero handover:** WHEN the clouds have been parting for 450 ms, the intro shall start story 3's hero reveal.
- **REQ-02 — Overlay gone:** WHEN the clouds finish parting, the intro shall remove itself.
- **REQ-02 — Page returned:** WHEN the intro removes itself, the page shall scroll and take keyboard focus again.
- **REQ-02 — No load trigger:** The page shall start the hero reveal only from the intro, never on load.

**Skip and failures**

- **REQ-04 — Skip fade:** WHEN the guest selects "Skip intro", the intro shall fade out over 400 ms.
- **REQ-04 — Skip reveal:** WHEN the skip fade ends, the intro shall start the hero reveal.
- **REQ-05 — Film failure:** IF the film fails to start or errors, THEN the intro shall go straight to the clouds parting.
- **REQ-06 — Music failure:** IF the music fails to start, THEN the intro shall continue without it.
- **REQ-06 — No button without music:** IF the music fails to start, THEN the site shall hide the music button.

**Music button**

- **REQ-07 — Button:** WHILE the music has started, the site shall show a 48 px round music button at the bottom right, clear of the device's safe areas.
- **REQ-07 — Everywhere:** The music button shall stay in place over every section while the page scrolls.
- **REQ-07 — Toggle:** WHEN the guest presses the music button, the site shall switch the music between playing and muted.
- **REQ-07 — Mute holds:** WHILE the guest has muted the music, the music shall stay muted until the guest presses the button again.
- **REQ-07 — Label:** The music button shall be labelled "Background music".
- **REQ-07 — Pressed state:** The music button shall set `aria-pressed` to true while the music plays.
- **REQ-07 — Playing look:** WHILE the music plays, the music button shall show three bars rising and falling in turn.
- **REQ-07 — Muted look:** WHILE the music is muted, the music button shall show the seal monogram with a slash.

**Reduced motion**

- **REQ-08 — Still gate:** WHILE the device requests reduced motion, the gate's seal and tap label shall stay still.
- **REQ-08 — Crossfade:** WHEN a guest with reduced motion activates the gate, the intro shall crossfade into the site over 400 ms without the film or clouds.
- **REQ-08 — Music still on tap:** WHEN a guest with reduced motion activates the gate, the site shall start the music within that activation.
- **REQ-08 — Still bars:** WHILE reduced motion is requested, the music button's bars shall stay still.

## Invariants & Boundaries

- Binding invariants: `INV-2` (nothing before the tap except the gate's idle seal and tap label), `INV-3` (the page is already rendered behind the intro, so nothing waits on it), `INV-4` (one design system), `INV-5` (tap targets: the gate, "Skip intro" and the music button are at least 48 px)
- The film, poster and cloud images move to `public/intro/`; the placeholder music lives in `public/audio/` and is named in the content file so the real track replaces it in one place.
- Nothing is stored in the browser about past visits.
- Must not change: the hero's look and reveal timings (story 3), the RSVP section, the wishes wall and slider, `/admin` or the API.
- Out of this story: nav, footer, couple section, Open Graph image and favicon (story 5).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-01 / INV-2 | Fresh load at 360 px | Gate with seal, names, "♪ Tap to begin"; only seal and label move; no sound; page behind does not scroll; Tab stays in the gate | Browser |
| REQ-40 / REQ-01 | Network panel before tapping | Film requested; no music request | Browser DevTools |
| REQ-01 | Focus the gate, press Enter; reload, press Space | Intro starts both times | Keyboard |
| REQ-02 | Tap at 360 px | Music fades in to 60% over 2 s; seal presses and lifts; film fades up full screen; titles rise in and fade at ~3 s; "Skip intro" shown | Real phone or DevTools touch mode; `audio.volume` in the console |
| REQ-02 | Let the music run past its end | It loops without a gap | Browser |
| REQ-02 | Same at 1280 px | Film full height, centred, edges feathered into the warm gradient | Browser |
| REQ-02 | Watch to the end | 11 clouds roll in 1.4 s before the film ends; film blurs; fog rises; hero visible through the parting clouds; names start writing 450 ms in; intro removed; page scrolls; focus on the page | Screen recording |
| REQ-02 | Replace the film with a 4 s clip | Clouds still start 1.4 s before its end | Browser, swapped asset |
| REQ-02 | Load and wait 10 s without tapping | Hero reveal does not start behind the gate | Browser |
| REQ-03 | Watch once, reload, tap | The film plays again | Browser |
| REQ-04 | Press "Skip intro" mid-film | 400 ms fade, then hero reveal | Browser |
| REQ-05 | Block the film request | Tap goes straight to the clouds parting | DevTools request blocking |
| REQ-06 | Block the music request | Intro continues; no music button | DevTools request blocking |
| REQ-07 | After the intro, press the music button; scroll to the bottom; press again | Mutes and stays muted while scrolling; then plays; `aria-pressed` false then true; seal-with-slash then bars; button stays bottom right | Browser + accessibility tree |
| REQ-07 | iPhone with a notch | Music button clear of the home indicator | Real iPhone |
| REQ-08 | Reduced motion on | Still seal and label; tap crossfades in 400 ms with no film or clouds; music starts; bars still | DevTools emulate reduced motion |
| REQ-02 | iPhone Safari, first tap | Film and music both start from the single tap | Real iPhone |
| REQ-02 | Android Chrome, first tap | Film and music both start from the single tap | Real Android phone |
| INV-5 | Gate, "Skip intro", music button | Each tap target at least 48 px | DevTools measure |

Verify: On an iPhone and a 360px Android phone, the tap starts music and the film, the clouds part onto the hero as its names write in, mute works in every section, a second visit plays the film again, and a reduced-motion device gets the crossfade.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#ballet-film-intro-about-75s-first-visit-only
- design — docs/DESIGN.md#interaction-states (music button)
- design — docs/DESIGN.md#reduced-motion-prefers-reduced-motion-reduce
- design — docs/DESIGN.md#layout--spacing (rows 0 Intro and Persistent)
- design — docs/design/intro-mock.html (reference implementation: timings, cloud positions, music button)
- brief — docs/project-brief.md#7-risks (autoplay and music copyright)

## Notes

- Risk: high — the intro is every guest's first moment, and both iOS Safari and Android Chrome only allow sound when it starts inside the tap.
- Decision (2026-12-18): The builder generates a soft, copyright-free placeholder chime loop for the music; the couple's licensed track replaces it later through the content file.
- Decision (2026-12-18): The film plays on every visit, so guests can watch it again; DESIGN.md's "Repeat visits" rule and the brief's "repeat visits skip the film" are superseded (epic Notes).
- Check beyond criteria (high risk): the owner runs the first-tap rows on a real iPhone and a real Android phone after deploy, because emulators do not enforce the autoplay rule.
