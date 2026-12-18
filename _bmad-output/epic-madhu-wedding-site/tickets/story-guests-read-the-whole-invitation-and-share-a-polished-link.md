---
id: 5
type: story
title: "Guests read the whole invitation and share a polished link"
parent: epic-madhu-wedding-site
covers: [REQ-12, REQ-13, REQ-14, REQ-15, REQ-16, REQ-17, REQ-18, REQ-19, REQ-38, REQ-39, REQ-41, REQ-42, REQ-46]
invariants: [INV-3, INV-4, INV-5]
context: [docs/DESIGN.md, docs/design/intro-mock.html, docs/project-brief.md, docs/design/mock-assets/couple.jpg, docs/design/mock-assets/hero-wide.jpg, docs/design/mock-assets/hero-tall.jpg, docs/design/mock-assets/ballet-poster.jpg, public/brand/seal-mm.svg]
after: [3]
refined: true
hitl: false
risk: medium
---

# Guests read the whole invitation and share a polished link

## Description

A guest scrolls the shared couple photo with both names, our story, the wedding details with a beating heart on the date, and the gallery, opens the venue map, adds the wedding to a calendar, and moves around with the sticky nav and seal footer. A shared WhatsApp link shows the wide hero photo as its Open Graph preview, and the seal is the favicon. Reuses story 3's photo script for the couple photo, gallery, share image and favicons.

## Requirements

**The couple**

- **REQ-12 — Title:** The couple section shall open with "The Couple" over "Two names, one beginning".
- **REQ-12 — Shared photo:** The couple section shall show one couple photo in the arch shape, `min(86vw, 440px)` wide at 3:4, framed at 50% 25%.
- **REQ-12 — Photo shadow:** The couple photo shall carry the `card` shadow (`0 18px 40px` primary at 8%).
- **REQ-12 — Photo uncover:** WHEN the couple photo enters view, it shall uncover from the bottom up while scaling from 1.08 to 1 over 1.1 seconds.
- **REQ-12 — Names:** Below the photo, the couple section shall show "Madhusanka" and "Madhumadhavi" in `display-lg`.
- **REQ-12 — Parents:** WHEN a person's parents' names are supplied, the couple section shall show "Beloved son of …" or "Beloved daughter of …" in `ink-muted`.
- **REQ-12 — No parents yet:** WHILE a person's parents' names are not supplied, the couple section shall leave that line out.
- **REQ-12 — Seal between names:** The couple section shall show a 56 px seal ornament between the two names.
- **REQ-12 — Side by side:** WHILE the screen is at least 640 px wide, the two names shall sit side by side with the seal between them.

**Our story**

- **REQ-13 — Title:** The story section shall open with "Our Story" over "Sweeter with every chapter".
- **REQ-13 — Milestones:** The story section shall show each milestone with its title, text and optional photo.
- **REQ-13 — Year label:** WHEN a milestone has a date label, the story section shall show it above the title in `label-caps`.
- **REQ-13 — Template shown:** WHILE the couple has not supplied milestones, the story section shall show the four template milestones listed in Notes.
- **REQ-13 — Wedding year:** WHEN the wedding date is set, the "Forever begins" template milestone shall show the wedding year as its date label.
- **REQ-13 — Phone timeline:** WHILE the screen is narrower than 768 px, the timeline shall run down a gold spine on the left.
- **REQ-13 — Wide timeline:** WHILE the screen is at least 768 px wide, the spine shall sit in the centre with milestones alternating left and right.
- **REQ-13 — Spine grows:** WHILE the guest scrolls through the story section, the gold spine shall grow with the scroll progress.
- **REQ-13 — Dots pop:** WHEN the spine reaches a milestone, its dot shall pop in with a spring.
- **REQ-13 — Cards slide:** WHEN the spine reaches a milestone, its card shall slide in from 40 px to the side.

**Wedding details**

- **REQ-14 — Title:** The details section shall open with "Wedding Details" over "Save the day".
- **REQ-46 — Week strip:** WHEN the wedding date is set, the details section shall show that week from Monday to Sunday.
- **REQ-46 — Heart:** The wedding day in the week strip shall sit inside a 58 px heart with a `highlight` outline and `highlight-soft` fill.
- **REQ-46 — Day number:** The wedding day's number shall show in `primary`, semibold.
- **REQ-46 — Heart draws:** WHEN the week strip enters view, the heart's outline shall draw itself over 1.1 seconds after 300 ms.
- **REQ-46 — Heart fills:** WHEN the week strip has been in view for 1.2 seconds, the heart's fill shall fade to 90% over 800 ms.
- **REQ-46 — Heart beats:** WHEN the week strip has been in view for 1.6 seconds, the heart shall beat a double pulse every 1.6 seconds.
- **REQ-46 — Heart glow:** WHILE the heart beats, its blush-and-gold glow shall grow from 3 px to 10 px plus 18 px with each pulse.
- **REQ-46 — Still heart:** WHILE reduced motion is requested, the heart shall show drawn and filled without beating.
- **REQ-14 — Schedule:** WHEN schedule items are supplied, the details section shall list each as time, gold dot on a hairline, event and optional note.
- **REQ-14 — Schedule time style:** Each schedule time shall use `label-caps` in `accent-ink`.
- **REQ-14 — Schedule event style:** Each schedule event name shall use Cormorant Garamond at 20 px.
- **REQ-14 — Venue card:** WHEN the venue is supplied, the details section shall show a card with the venue's name and address.
- **REQ-14 — Map:** WHILE the screen is at least 768 px wide with a venue supplied, the venue card shall embed an interactive Google Map.
- **REQ-14 — Map loads late:** The embedded map shall load only when the details section nears the screen.
- **REQ-14 — Dress code:** WHEN a dress code is supplied, the details section shall show it in one line.
- **REQ-14 — Wide layout:** WHILE the screen is at least 768 px wide, the calendar and schedule shall sit left of the venue card.
- **REQ-14 — No date text:** WHILE no wedding date is set, the details section shall show "Date to be announced".
- **REQ-14 — No date strip:** WHILE no wedding date is set, the details section shall show no week strip.
- **REQ-14 — No schedule yet:** WHILE no schedule is supplied, the details section shall show "Schedule to be announced".
- **REQ-14 — No venue text:** WHILE no venue is supplied, the details section shall show "Venue to be announced".
- **REQ-14 — No venue buttons:** WHILE no venue is supplied, the details section shall show no map and no "Open in Google Maps" button.
- **REQ-15 — Maps:** WHEN the guest selects "Open in Google Maps", the site shall open the venue's Google Maps link in a new tab.
- **REQ-16 — Calendar file:** WHEN the guest selects "Add to calendar", the site shall download an `.ics` event titled "Madhusanka & Madhumadhavi's Wedding" at the venue.
- **REQ-16 — Event times:** The calendar event shall start at the wedding time and end at the last schedule item's time, or 6 hours later without a schedule.
- **REQ-16 — Time zone:** The calendar event shall carry its times in the `Asia/Colombo` time zone.
- **REQ-16 — Google Calendar:** The details section shall offer a Google Calendar link for the same event beside "Add to calendar".
- **REQ-16 — No date, no calendar:** WHILE no wedding date is set, the details section shall hide "Add to calendar" and the Google Calendar link.

**Gallery**

- **REQ-17 — Shown with photos:** WHEN gallery photos are listed in the content file, the site shall show the gallery section titled "Gallery" over "Moments we love".
- **REQ-17 — Placeholder photos:** WHILE the couple has not supplied gallery photos, the gallery shall show six tiles cropped from the existing placeholder photos listed in Notes.
- **REQ-17 — Hidden without photos:** WHILE no gallery photos are listed, the site shall hide the gallery section.
- **REQ-17 — No nav link without photos:** WHILE no gallery photos are listed, the navigation and footer shall omit the Gallery link.
- **REQ-17 — Grid:** The gallery shall show two columns of alternating tall and square tiles on phones and three columns from 768 px.
- **REQ-17 — Tile corners:** Each gallery tile shall use the `md` radius.
- **REQ-17 — Lightbox opens:** WHEN the guest taps a gallery tile, the site shall open that photo full-screen.
- **REQ-17 — Lightbox moves:** WHILE the lightbox is open, a swipe or the arrow keys shall move to the next or previous photo.
- **REQ-17 — Lightbox closes:** WHEN the guest presses the close button or Escape, the site shall close the lightbox.
- **REQ-17 — Focus returns:** WHEN the lightbox closes, keyboard focus shall return to the tile that opened it.
- **REQ-17 — Focus kept:** WHILE the lightbox is open, keyboard focus shall stay inside it.
- **REQ-41 — Lazy gallery:** The gallery shall start loading each photo when it is within one screen height of view.
- **REQ-41 — WebP:** The site shall serve the couple and gallery photos as WebP of at most 120 KB each.

**Ornaments, footer and nav**

- **REQ-12 — Section seals:** The page shall show a 56 px seal ornament between consecutive content sections.
- **REQ-12 — Seal arrives:** WHEN a seal ornament enters view, it shall rotate in from −8° with a scale spring.
- **REQ-12 — Ornament parallax:** WHILE the screen is at least 768 px wide, the seal ornaments shall move at 0.15 times the scroll speed.
- **REQ-18 — Footer seal:** The footer shall show the 76 px wax seal with a `0 6px 8px` drop shadow.
- **REQ-18 — Footer links:** The footer shall show quick links to each shown section: Couple, Story, Details, Gallery, RSVP and Wishes.
- **REQ-18 — Footer lines:** The footer shall show "© 2026 Madhusanka & Madhumadhavi" and "Designed and developed by Madhusanka Nipunajith" in `ink-muted`.
- **REQ-18 — Desktop row:** WHILE the screen is at least 768 px wide, the footer links shall sit in one row.
- **REQ-18 — No admin link:** The public site shall contain no link to `/admin`.
- **REQ-19 — Nav hidden at top:** WHILE any part of the hero is in view, the site shall hide the navigation bar.
- **REQ-19 — Nav arrives:** WHEN the hero leaves view, a navigation bar with a 34 px seal monogram and section links shall slide in.
- **REQ-19 — Nav links:** The navigation bar shall link to each shown section: Couple, Story, Details, Gallery, RSVP and Wishes.
- **REQ-19 — Phone links:** WHILE the screen is narrower than 768 px, the navigation links shall scroll sideways in one row.
- **REQ-19 — Hide on scroll down:** WHEN the guest scrolls down by 80 px or more below the hero, the navigation bar shall slide away over 250 ms.
- **REQ-19 — Return on scroll up:** WHEN the guest scrolls up below the hero, the navigation bar shall slide back over 250 ms.
- **REQ-19 — Clear of content:** The navigation bar shall never cover a section's title after a nav link jump, nor the music button.

**Whole page**

- **REQ-38 — No sideways scroll:** The page shall show no horizontal scroll at 360 px wide or on desktop.
- **REQ-39 — Share title:** The page shall declare an Open Graph title "Madhusanka & Madhumadhavi — Wedding invitation".
- **REQ-39 — Share description:** The page shall declare a one-line Open Graph description.
- **REQ-39 — Share image:** The page shall declare a 1200 × 630 JPEG crop of the wide hero photo as its Open Graph image, at an absolute URL.
- **REQ-42 — Favicon:** The site shall use the wax seal as its favicon, with an SVG and 32, 180 and 512 px PNGs.

## Invariants & Boundaries

- Binding invariants: `INV-3` (reading never waits: text readable within 300 ms of entering view), `INV-4` (one design system: section titles are a script word in `accent-ink` over a `display-md` subtitle; standard reveals for text and cards), `INV-5` (tap targets: nav links, venue buttons, gallery tiles and lightbox controls at least 48 px)
- Reduced motion: reveals become opacity only; spine growth, card slides, seal spin, heart beat and parallax are off.
- Story 3's `npm run photos` script produces the couple and gallery WebP files, the share JPEG and the favicon PNGs.
- Must not change: the hero (story 3), the intro and music button (story 4), the RSVP section, wishes wall and slider, `/admin` or the API.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-12 | 360 px and 1280 px, parents null | Arch photo with shadow uncovers; names stacked with the seal between at 360, side by side from 640; no "Beloved…" lines | Browser |
| REQ-12 | Parents supplied for the groom only | "Beloved son of …" under Madhusanka only | Browser, edited content |
| REQ-12 | Scroll the page at 1280 px | Seal ornament between each pair of sections; each spins in; ornaments drift slower than the scroll | Browser |
| REQ-13 | Default content, no date | Four template milestones, no year labels, last reads "Forever begins" / "And now we'd love you to be there" | Browser |
| REQ-13 | Date set to 2027-04-10 | "Forever begins" shows "2027" | Browser, edited content |
| REQ-13 | 360 px then 1280 px, scroll through | Left spine on phones, centred and alternating on desktop; spine grows; dots pop; cards slide | Screen recording |
| REQ-14 / REQ-16 | Default content (no date, schedule or venue) | "Date to be announced", "Schedule to be announced", "Venue to be announced"; no week strip, heart, map, Maps or calendar buttons | Browser |
| REQ-46 | Date set to 2027-04-10 | Week Mon 5 – Sun 11 April; 10 inside the heart in `primary` semibold; heart draws, fills, then beats with a growing glow | Browser, edited content |
| REQ-14 / REQ-15 | Venue, schedule and dress code supplied, 1280 px | Calendar and schedule left, venue card right with the embedded map; schedule rows with gold dots on a hairline; dress code line; "Open in Google Maps" opens a new tab | Browser, edited content |
| REQ-14 | Same at 360 px; network panel on load | No map at 360 px; at 1280 px the map loads only when the details section nears the screen | Browser DevTools |
| REQ-16 | Date, venue and schedule ending 16:30; tap "Add to calendar"; open the Google link | Event "Madhusanka & Madhumadhavi's Wedding", 09:30–16:30 Asia/Colombo, at the venue, in Google and Apple Calendar; Google link pre-fills the same | Phone + desktop calendar apps |
| REQ-16 | No schedule | Event ends 6 hours after the start | Calendar app or unit test |
| REQ-17 | Default content | Gallery shows six placeholder tiles cropped from the existing placeholder photos; Gallery link in nav and footer | Browser |
| REQ-17 | Gallery list emptied | No gallery section; no Gallery link in nav or footer | Browser, edited content |
| REQ-17 / REQ-41 | Four gallery photos supplied | Two-column alternating grid at 360, three at 1280, `md` corners; photos load within a screen of view; tap opens full-screen; swipe and arrows move; Tab stays inside; Escape closes; focus returns to the tile | Browser, edited content |
| REQ-41 | Built `public/photos/` | Couple and gallery photos are WebP, each at most 120 KB | List file sizes |
| REQ-18 | Footer at 360 and 1280 px | Seal with shadow, links (one row on desktop), copyright and credit in `ink-muted` | Browser |
| REQ-18 | Search the built site for `/admin` | No link | `dist/` search |
| REQ-19 | Scroll past the hero, down 100 px, then up; tap each nav link | Nav slides in as the hero leaves; hides on scroll down; returns on scroll up; each jump shows the section title uncovered; music button never covered | Browser |
| REQ-38 | Every section at 360 px and 1280 px | No horizontal scroll | DevTools |
| REQ-39 | Page source on production | `og:title`, `og:description`, `og:image` with an absolute URL to a 1200 × 630 JPEG | View source + open the image URL |
| REQ-39 | Share the production link in WhatsApp | Preview shows the hero photo, the title and the description | Real phone |
| REQ-42 | Browser tab and iPhone home-screen shortcut | Seal icon in both | Browser + real iPhone |
| Reduced motion | Emulate reduced motion and scroll the page | Opacity-only reveals; no spine growth, card slides, seal spin, heart beat or parallax | DevTools emulate reduced motion |
| INV-3 | Scroll each section into view | Text readable within 300 ms | Browser, screen recording |
| INV-5 | Nav links, buttons, tiles, lightbox controls | Each at least 48 px | DevTools measure |

Verify: On the deployed site at 360px and desktop, every section renders without horizontal scroll, the heart beats on the wedding day (and stays still with reduced motion), Add to calendar downloads a valid .ics, Google Maps opens the venue, and a WhatsApp share shows the title and image.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- design — docs/DESIGN.md#layout--spacing (rows 2–5, 8 and Persistent)
- design — docs/DESIGN.md#scroll-reveals (photos, story timeline, calendar heart, parallax)
- design — docs/DESIGN.md#components (schedule item, venue card, seal ornament)
- design — docs/DESIGN.md#interaction-states (nav)
- design — docs/DESIGN.md#elevation--depth (card shadow, seal shadow)
- design — docs/DESIGN.md#assets (couple photo, seal, favicon)
- design — docs/design/intro-mock.html (couple, story, details, nav and footer sections)
- brief — docs/project-brief.md#6-non-functional-requirements

## Notes

- Risk: medium — wrong date, time or venue in "Add to calendar" would send guests to the wrong place; the rest is presentation.
- Decision (2026-12-18): No link to `/admin` anywhere on the public site, footer included; the couple bookmarks the URL.
- Decision (2026-12-18): Until the couple writes their own, "Our story" shows four warm template milestones with no year labels:
  1. "How we met": "Two paths crossed, and a conversation meant to be short never really ended."
  2. "The first \"Madhu\" moment": "We laughed when we noticed our names begin with the same sweet word."
  3. "The proposal": "One question, one answer, and a lot of happy tears."
  4. "Forever begins": "And now we'd love you to be there." (shows the wedding year once the date is set)
- Decision (2026-12-18): With no date, schedule or venue, the details section shows "to be announced" lines and hides the week strip, heart, map, Maps and calendar buttons.
- Decision (2026-12-18): Parents' lines are left out until supplied.
- Decision (2026-12-18): The desktop venue card embeds a free, keyless interactive Google Map, loaded only when near the screen, instead of DESIGN.md's static map image (static Google maps need a billed API key).
- Decision (2026-12-18): The calendar event is "Madhusanka & Madhumadhavi's Wedding" in `Asia/Colombo`, ending at the last schedule item or 6 hours after the start.
- Decision (2026-12-18): Until the couple adds photos, the gallery shows six placeholder tiles cropped from the existing AI placeholder images (`docs/design/mock-assets/hero-tall.jpg`, `hero-wide.jpg`, `couple.jpg`, `ballet-poster.jpg`): full frames plus tighter crops so tall and square tiles alternate. They are listed in the content file, so the real photos replace them in one place.
- Decision (2026-12-18): The gallery title is "Gallery" over "Moments we love"; the share image URL uses `https://my-wedding-brown-delta.vercel.app`.
- Decision (2026-12-18): The share image is a JPEG, because WhatsApp previews WebP unreliably; the nav seal is 34 px, as in the mock.
