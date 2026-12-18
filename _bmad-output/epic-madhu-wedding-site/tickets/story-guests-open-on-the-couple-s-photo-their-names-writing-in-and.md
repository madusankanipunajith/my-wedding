---
id: 3
type: story
title: "Guests open on the couple's photo, their names writing in, and a live countdown"
parent: epic-madhu-wedding-site
covers: [REQ-09, REQ-10, REQ-11, REQ-45]  # also applies REQ-20 placeholders, owned by story 1
invariants: [INV-3, INV-4, INV-5]
context: [docs/DESIGN.md, docs/design/intro-mock.html, docs/design/mock-assets/hero-tall.jpg, docs/design/mock-assets/hero-wide.jpg]
after: [1]
refined: true
hitl: false
risk: medium
---

# Guests open on the couple's photo, their names writing in, and a live countdown

## Description

The hero shows the full-bleed couple photo with the names writing in over the sky, then the date, venue town and a countdown to the wedding in Sri Lanka time that switches to "Today is the day" and "Just married" when the time passes. Sets up converting the two hero crops to WebP under public/photos/; story 5 reuses that setup for the couple photo.

## Requirements

**Photo**

- **REQ-09 — Photo panel:** The hero shall show the couple photo full-bleed at 88% of the screen height, never shorter than 520 px.
- **REQ-09 — Tall crop:** WHILE the screen is taller than it is wide, the hero shall show the tall photo crop.
- **REQ-09 — Wide crop:** WHILE the screen is at least as wide as it is tall, the hero shall show the wide photo crop.
- **REQ-09 — WebP:** The hero shall serve each crop as WebP of at most 200 KB.
- **REQ-09 — Blurred placeholder:** WHILE a hero photo is loading, the hero shall show a blurred preview of it.
- **REQ-09 — No logo:** The hero shall show no Madhu logo.

**Text**

- **REQ-09 — Kicker:** The hero shall show "Together with their families" in `label-caps` `accent-ink` above the names.
- **REQ-09 — Names on phones:** WHILE the tall crop shows, the hero shall show "Madhusanka", "&" and "Madhumadhavi" on three lines in Great Vibes.
- **REQ-09 — Names on wide screens:** WHILE the wide crop shows, the hero shall show the names on one line with "&" between them.
- **REQ-09 — Name style:** The hero names shall use `primary` at `clamp(50px, 13.5vw, 84px)`.
- **REQ-09 — Ampersand style:** The "&" shall use `accent-ink` at 0.62 em of the names' size.
- **REQ-09 — Bottom band:** The hero shall show "are getting married", the wedding date in `display-md` and the venue town below the couple.
- **REQ-45 — Faces clear:** The hero shall keep every line of text off the couple's faces at widths from 360 px to 1920 px.
- **REQ-45 — Top fade:** The hero shall fade `surface` from 0.8 to 0 opacity over the top 46% of the photo.
- **REQ-45 — Bottom fade:** The hero shall fade `surface` in from 62% of the photo's height to its bottom edge.
- **REQ-45 — Text shadow:** Every hero text line shall carry a `surface`-coloured text shadow.

**Countdown**

- **REQ-09 — Tiles:** The hero shall show days, hours, minutes and seconds as four tiles in one row.
- **REQ-09 — Tile labels:** Each countdown tile shall label its unit ("Days", "Hours", "Minutes", "Seconds") in `label-caps`.
- **REQ-09 — Tile overlap:** The countdown tiles shall overlap the photo's bottom edge by 36 px.
- **REQ-09 — Narrow fit:** WHILE the screen is 360 px wide, each countdown tile shall be at least 64 px wide.
- **REQ-10 — Sri Lanka time:** The countdown shall count down to the wedding date and time in Sri Lanka time (UTC+05:30) in every guest time zone.
- **REQ-10 — Ticking:** WHILE the wedding time is ahead, the countdown shall update every second.
- **REQ-10 — Digit roll:** WHEN a countdown digit changes, the tile shall roll the old digit up and out and the new digit in over 400 ms.
- **REQ-11 — Before the time:** WHILE the wedding time is ahead on the wedding day, the countdown shall keep ticking with 0 days.
- **REQ-11 — On the day:** WHEN the wedding time passes on the wedding day in Sri Lanka, the hero shall replace the countdown with "Today is the day".
- **REQ-11 — Afterwards:** WHEN the Sri Lanka date passes the wedding day, the hero shall replace the countdown with "Just married".
- **REQ-20 — No date yet:** WHILE the content file holds no wedding date, the hero shall show "Date to be announced" in place of the date.
- **REQ-20 — Dashed tiles:** WHILE the content file holds no wedding date, each countdown tile shall show a dash.
- **REQ-20 — No venue yet:** WHILE the content file holds no venue town, the hero shall show "Venue to be announced" in place of the town.
- **REQ-09 — Scroll cue:** The hero shall show a 1 px by 46 px gold line below the countdown, with a honey drop dripping down it.

**Hero reveal**

- **REQ-09 — Photo settles:** WHEN the hero reveal starts, the photo shall scale from 1.12 to 1 over 7 seconds.
- **REQ-09 — Groom writes in:** WHEN the hero reveal starts, "Madhusanka" shall write in from left to right over 1.4 seconds, starting at 300 ms.
- **REQ-09 — Write-in blur:** WHILE a name writes in, it shall sharpen from a 4 px blur to none.
- **REQ-09 — Ampersand:** WHEN the hero reveal reaches 1.5 seconds, the "&" shall fade and scale in over 600 ms.
- **REQ-09 — Bride writes in:** WHEN the hero reveal reaches 1.8 seconds, "Madhumadhavi" shall write in from left to right over 1.5 seconds.
- **REQ-09 — Swashes kept:** The write-in shall never clip the script letters' swashes.
- **REQ-09 — Rest rises in:** WHEN the hero reveal reaches 3.1 seconds, the bottom band and countdown shall rise in, staggered by 90 ms.
- **REQ-09 — Kicker first:** The kicker shall show from the start of the hero reveal.
- **REQ-09 — Start trigger:** WHEN the page loads, the hero reveal shall start through a single start call that story 4 can invoke instead.
- **REQ-09 — Reduced motion:** WHILE the device requests reduced motion, the hero shall show the photo and names without the zoom, write-in or digit roll.
- **REQ-09 — Reduced-motion fades:** WHILE the device requests reduced motion, the bottom band and countdown shall fade in without moving.

## Invariants & Boundaries

- Binding invariants: `INV-3` (reading never waits: names and dates readable within 300 ms of each element's reveal), `INV-4` (one design system), `INV-5` (tap targets)
- The hero has no blush glow and no parallax; the photo and its cream fades replace them.
- Story 4 will move the reveal's start from page load to 450 ms into the cloud parting; the reveal must start from one trigger that story 4 can call.
- Must not change: the RSVP section (story 1), wishes wall and `/admin` (story 2), or other section slots.
- Out of this story: intro, music and music button (story 4); couple photo section, nav, footer, Open Graph image and favicon (story 5).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-09 | 360 × 780, 768 × 1024, 800 × 800 and 1280 × 800 | Tall crop with three-line names on the first two; wide crop with one-line names on the last two; no logo, glow or parallax | Browser |
| REQ-09 | Names, kicker, band at 360 px | Great Vibes names in `primary` at the clamped size; "&" in `accent-ink` at 0.62 em; kicker in `label-caps` `accent-ink`; date in `display-md`; cream text shadow | Browser, computed styles |
| REQ-09 | Built `public/photos/` | Both hero crops are WebP, each at most 200 KB | List file sizes |
| REQ-09 | Throttled network | Blurred preview, then the sharp photo | DevTools, throttled |
| REQ-45 | Widths 360, 390, 430, 768, 1024, 1280, 1920 | No text line overlaps either face | Screenshots at each width |
| REQ-09 | 360 px | Four tiles in one row, each at least 64 px wide, overlapping the photo by 36 px; scroll cue below | DevTools measure |
| REQ-10 | Wedding set to 2027-04-10 09:30 +05:30; browser time zone London, then Tokyo | Same remaining time in both; ticks every second | Browser with emulated time zones |
| REQ-10 | Watch the seconds tile | Old digit rolls up and out, new digit in, over 400 ms | Browser |
| REQ-11 | Wedding 09:30 Sri Lanka; clock 08:00 that day; 10:00 that day; 23:59:59 that day; 00:00 the next day; browser in London | Ticking with 0 days; "Today is the day"; "Today is the day"; "Just married" | Unit test with a mocked clock |
| REQ-20 | `weddingDateTime` null | "Date to be announced" and four dashed tiles | Browser |
| REQ-20 | Venue town missing, date set | "Venue to be announced" with the date and countdown shown | Browser |
| REQ-09 | Reduced motion on | Photo and names still; band and tiles fade in without moving; no digit roll | DevTools emulate reduced motion |
| REQ-09 | Call the hero's start function before page load triggers it | Reveal starts once from that call, never twice | Unit or component test |
| REQ-09 | Load the page | Photo settles over 7 s; groom writes in at 0.3 s, "&" at 1.5 s, bride at 1.8 s; band and tiles rise from 3.1 s; no swash clipped | Browser, screen recording |
| INV-3 | Load at 360 px | Kicker readable at once; names readable as each finishes writing | Browser |

Verify: On a 360px phone and desktop, the right photo crop loads, the names write in without covering faces, the countdown matches Sri Lanka time from a browser set to another time zone, and moving the clock past the wedding time shows the right message.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#layout--spacing (row 1, Hero)
- design — docs/DESIGN.md#hero-reveal-about-35s
- design — docs/DESIGN.md#scroll-reveals (countdown digit roll)
- design — docs/DESIGN.md#components (countdown tile)
- design — docs/DESIGN.md#assets (hero photos)
- design — docs/DESIGN.md#reduced-motion-prefers-reduced-motion-reduce
- design — docs/design/intro-mock.html, hero section

## Notes

- Risk: medium — a wrong countdown or a name over a face is the first thing every guest sees.
- Decision (2026-12-18): With no wedding date yet, the hero shows "Date to be announced" and four tiles with dashes.
- Decision (2026-12-18): The photo hero has no blush glow and no parallax; DESIGN.md's Colors and Parallax notes about a hero glow are leftovers from the logo hero.
- Decision (2026-12-18): Story 3 adds a venue town field to the content file, shown in the bottom band as "Venue to be announced" until supplied; story 5 reuses it.
