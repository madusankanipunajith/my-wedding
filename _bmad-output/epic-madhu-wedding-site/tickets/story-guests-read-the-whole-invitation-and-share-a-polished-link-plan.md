---
title: 'Guests read the whole invitation and share a polished link'
type: feature
ticket: '5'
created: '2026-12-18'
status: built
baseline_revision: 'e156b3305d314efd5616a705acafdc388583ba33'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-guests-read-the-whole-invitation-and-share-a-polished-link.md
  - docs/DESIGN.md
  - docs/design/intro-mock.html
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-12, REQ-13, REQ-14, REQ-15, REQ-16, REQ-17, REQ-18, REQ-19, REQ-38, REQ-39, REQ-41, REQ-42, REQ-46; INV-3, INV-4, INV-5

**Problem:** The couple, story, details and gallery slots are empty, and there is no nav or footer. A shared link shows no preview, and the tab shows Vite's default icon.

**Approach:**
- Fill the four section slots from typed content with placeholders.
- Add the nav, footer and seal ornaments.
- Build the `.ics` event, the Google Calendar link and the week strip from pure, tested functions.
- Extend story 3's photo script to make the couple and gallery WebP files, the share JPEG and the favicons.
- Declare Open Graph tags in `index.html`.

Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:**
- INV-3: text is readable within 300 ms of entering view, and no reveal hides text behind a slow animation.
- INV-4: section titles use `SectionTitle`; standard reveals, tokens and fonts come from `docs/DESIGN.md`. Motion values come from `src/lib/motion.ts`, and layout follows `docs/design/intro-mock.html`.
- INV-5: nav links, venue buttons, calendar links, gallery tiles and lightbox controls are each ≥ 48 px.
- Under reduced motion, reveals are opacity only, and the spine growth, card slides, seal spin, heart beat and parallax are all off.
- Nothing public links to `/admin`.

**Never:**
- Don't change the hero (story 3), the intro or the music button (story 4), the RSVP section, the wishes wall and slider, `/admin` or the API.
- Don't use a map API key or a paid service. The map is the free keyless embed.
- Add no carousel, lightbox, date or calendar library.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-46 | Week strip | wedding `2027-04-10T09:30:00+05:30` | Mon 5 … Sun 11 April, day 10 marked | — |
| REQ-46 | SL date edge | wedding `2027-04-12T00:30:00+05:30` (still 11 April in UTC) | week Mon 12 … Sun 18, day 12 marked | — |
| REQ-16 | ICS with schedule | that date, venue Avenra Gardens / Negombo, Sri Lanka, last schedule item 16:30 | `SUMMARY:Madhusanka & Madhumadhavi's Wedding`; `DTSTART;TZID=Asia/Colombo:20270410T093000`; `DTEND;TZID=Asia/Colombo:20270410T163000`; `LOCATION` with commas escaped; a `VTIMEZONE` for Asia/Colombo (+0530); CRLF line endings | — |
| REQ-16 | ICS without schedule | schedule null | `DTEND` 6 h after the start (`153000`) | — |
| REQ-16 | No date | `weddingDateTime` null | builder returns null, so no calendar controls | — |
| REQ-16 | Google link | same event | `calendar.google.com/calendar/render?action=TEMPLATE`, `dates=20270410T093000/20270410T163000`, `ctz=Asia/Colombo`, text and location URL-encoded | — |
| REQ-13 | Templates | milestones null, date null / date 2027 | four template milestones verbatim from story Notes; "Forever begins" date label null / "2027" | — |
| REQ-17 | Sections list | gallery empty / six photos | nav and footer links without / with Gallery, in order Couple, Story, Details, (Gallery), RSVP, Wishes; never `/admin` | — |
| REQ-12 | Parents | groom parents set, bride null | "Beloved son of …" under the groom only | — |
| REQ-41 | Photos | `npm run photos` | couple and six gallery WebP files each ≤ 120 KB; `public/og/share.jpg` exactly 1200 × 630; favicon PNGs 32, 180, 512 | script exits non-zero on any budget or size breach |

</frozen-after-approval>

## Code Map

- `src/App.tsx` -- replace the `couple`, `story`, `details` and `gallery` slots and the empty `<footer id="footer">`. Keep `inert={introOpen}` on `<main>` and `<footer>`. Add `<Nav>` (inert while the intro is open) and `<SealOrnament>` between consecutive content sections, around `RsvpSection`/`WishesSection` too, without touching their files.
- `src/content.ts` -- add `schedule: ScheduleItem[] | null` (`{ time: 'HH:MM' 24 h, event, note? }`), `milestones: Milestone[] | null` (`{ date: string | null, title, text, photo: string | null }`) and `gallery: GalleryPhoto[]` (`{ src, alt, shape: 'tall' | 'square' }`, prefilled with the six placeholders). Keep the existing sample values; `schedule` starts null.
- `src/components/Section.tsx` -- `Section` (`band`, `scroll-mt-16`) and `SectionTitle`. Use them for every new section. Bands: couple surface, story band, details surface, gallery surface (RSVP is already a band).
- `src/lib/motion.ts` -- `reveal`, `revealDistance`, `stagger`, `ease`, `duration.slow`.
- `src/lib/wedding-time.ts` -- the Sri Lanka date maths from story 3 (UTC + 330 min). Reuse its approach for the week strip and the year label.
- `src/components/wishes/useMediaQuery.ts` -- reuse it for the ≥ 768 px map and the parallax switch, importing from there.
- `scripts/build-photos.mjs` -- the `PHOTOS` list, budgets and previews in `src/photos.generated.ts`. Extend it here and don't write a second script.
- `index.html` -- `<title>` and the icon link (currently Vite's `/favicon.svg`). Add the OG and icon tags.
- `public/favicon.svg`, `public/icons.svg` -- Vite template files. Replace `favicon.svg` with the seal. `icons.svg` is unreferenced; leave it.
- `public/brand/seal-mm.svg` -- 49 KB seal. Use it as an `<img>` for the ornaments, nav, footer and favicon source.
- `docs/design/intro-mock.html` -- lines 112–162 (couple, timeline, details, week heart, schedule and button CSS), 338–405 (markup; the heart `<path>` is on line 387), 63–69 (nav CSS), 216–218 (footer CSS) and 610–619 (spine progress and nav show/hide). The mock has no gallery.
- `src/components/wishes/wishNav.test.ts` -- pattern for static-markup tests in the node environment.

## Tasks & Acceptance

**Execution** (tracer first: content and pure logic, then the photos, then sections top to bottom, then the page chrome):
- [x] `src/content.ts` -- the new types and fields above.
- [x] `src/lib/calendar.ts` + `calendar.test.ts` -- `weddingEvent(content)` returns `{ start, end, title, location }` or null; `buildIcs(event)` and `googleCalendarUrl(event)`.
- [x] `src/lib/wedding-week.ts` + test -- `weekOf(iso)` (seven SL dates, Monday first, with the wedding index), `weddingYear(iso)`, and `formatTime('16:30')` → "4.30 PM".
- [x] `src/lib/story.ts` + test -- `storyMilestones(content)`: the four templates or the couple's own milestones.
- [x] `src/lib/sections.ts` + test -- `shownSections(content)` for the nav and footer.
- [x] `scripts/build-photos.mjs` -- add the couple (≤ 880 px wide), the six gallery crops (`extract` regions from `hero-tall`, `hero-wide`, `couple` and `ballet-poster`, alternating tall 3:4 and square), `public/og/share.jpg` (1200 × 630 cover crop of `hero-wide`, JPEG q≈82), and `public/icons/icon-{32,180,512}.png` rendered from the seal SVG. Copy the seal to `public/favicon.svg`. Fail on any breach. Run it and commit the outputs.
- [x] `src/components/couple/CoupleSection.tsx`, `src/components/SealOrnament.tsx`.
- [x] `src/components/story/StorySection.tsx`.
- [x] `src/components/details/DetailsSection.tsx`, `WeekStrip.tsx` (heart), `VenueCard.tsx` (map, Maps link, calendar).
- [x] `src/components/gallery/GallerySection.tsx`, `Lightbox.tsx`.
- [x] `src/components/Nav.tsx`, `src/components/Footer.tsx`; wire everything in `src/App.tsx`.
- [x] `index.html` -- the OG title, the description ("You're invited to celebrate the wedding of Madhusanka & Madhumadhavi. Open the invitation and RSVP."), the image (`https://my-wedding-brown-delta.vercel.app/og/share.jpg`, 1200 × 630, `og:image:type image/jpeg`), `og:url`, `og:type website`, `twitter:card summary_large_image`, the SVG and 32 px icons, `apple-touch-icon` 180, and `site.webmanifest` with 180 and 512.
- [x] `src/components/sections.test.ts` -- static markup for the parents row and the gallery/no-gallery nav and footer.
- [x] Do not commit or push. The commit happens at step 5, and deploying needs the owner's go-ahead.

**Acceptance Criteria:**
- Every requirement line in the story file's `## Requirements` holds in a browser at 360 px and 1280 px, with the default content and with edited content as in the story's Verification table.
- WHEN `dist/` is searched after the build, it shall contain no `href` to `/admin`.
- Real-phone checks (the WhatsApp preview on production, the iPhone home-screen icon, opening the `.ics` in Apple and Google Calendar) are listed for the owner in Implementation Notes, not claimed.

## Implementation Notes

- **Verified (2026-12-18):** `npm run photos` writes every output within budget (couple 49.9 KB, gallery 24–50 KB, `share.jpg` 1200 × 630 at 43.6 KB, icons 32/180/512); a rerun is byte-identical and leaves the hero WebPs untouched. `npm run test` (239), `npm run lint`, `npm run build` and `npm run check:secrets` pass; `rg 'href="/admin' dist` finds nothing.
- **Browser (headless Edge via `vite preview`, 360 × 780, 1280 × 800, 1280 reduced motion):** default content, edited content (groom's parents only, a four-item schedule ending 16:30, four gallery photos) and empty content (no date, venue, schedule, parents, dress code or gallery). Checked: no horizontal scroll in any section; the nav hides over the hero, shows after it, hides after 100 px down and returns on scroll up; nav jumps leave titles below the nav; tap targets ≥ 48 px; the map is requested only near the details section and only at 1280; the heart is present, filled to 0.9 and beating after 1.6 s (still under reduced motion); the spine is half-grown mid-story; the couple photo ends uncovered; the lightbox opens, arrows and swipe move and loop, Tab stays inside, Escape closes and focus returns to the opening tile; the `.ics` downloads as `madhu-wedding.ics` with 09:30–16:30 (or 15:30 without a schedule) in `Asia/Colombo`; the empty-content lines and hidden controls hold. The `#wishes` jump could not be checked: the preview has no API, so the wishes section hides itself.
- **For the owner after deploy (not claimed):** the WhatsApp preview of the production link, the iPhone home-screen icon, and opening the `.ics` in Apple Calendar and Google Calendar.
- **Risk:** when `/api/wishes` fails, the existing wishes section hides itself, but the nav and footer still list "Wishes" and the last section seal then sits just above the footer seal. Fixing that needs a change to `WishesSection`, which this story must not touch.
- **Risk:** story cards trigger at the 75% line, so a milestone resting in the bottom quarter of the screen stays hidden until the guest scrolls a little further (the plan's design, in tension with INV-3).
- `photoPreviews` now covers `couple` and `gallery-1…6`; the gallery looks previews up by file name, so the couple's own photos simply show without one.
- `SRI_LANKA_OFFSET_MS` is now exported from `wedding-time.ts` for reuse; nothing else in that file changed.

## Plan Change Log

- **Gallery layout:** a CSS grid of `grid-cols-2 md:grid-cols-3` rows leaves gaps beside mixed tall and square tiles, and CSS `columns` left the third column empty with four photos. Each grid column is now a stack, and `toColumns` (`src/lib/gallery.ts`, tested) puts each photo in the currently shortest column, so tall and square alternate down every column and every column fills. Tile tab order follows the columns.
- **Parallax amplitude:** the seal's `y` runs from −0.075 × to +0.075 × the viewport height over its pass through the screen (0.15 × in total), which is the "0.15 times the scroll speed" of REQ-12. A ±0.15 × viewport range would double that and push the seal into neighbouring section content on short desktop screens.
- **Lightbox focus:** a native modal `<dialog>` still lets Tab leave for the browser toolbar, so Tab and Shift+Tab now wrap between the first and last controls.
- **Apple touch icon:** the 180 px PNG is flattened onto `#FFF8EE` because iOS fills transparency with black; the 32 and 512 px icons stay transparent.
- **`downloadIcs`** lives in `VenueCard.tsx`, not `src/lib/calendar.ts`, because `src/lib` is also type-checked by the API's Node config, which has no DOM.

## Review Triage Log

Pass 1 (quick): high 0, medium 1, low 4, false 0, maybe-false 1.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | Story cards use the spine-head trigger (`-25%` bottom margin) and start hidden, so a milestone in the bottom quarter stays invisible (INV-3) | Confirmed in `StorySection.tsx`. Fixed: cards use the standard `amount: 0.2` reveal; the dot keeps the spine-head trigger (REQ-13 "dots pop") |
| low | reject | "Wishes" stays in nav and footer, and a seal is left over, when `/api/wishes` fails (REQ-18, REQ-19) | Real, but only during an API outage; the wishes section is out of bounds for this story, and the fix needs shared state with it |
| maybe-false | reject | No seal between the hero and the couple section (REQ-12 "Section seals") | The requirement says "between consecutive content sections"; the hero ends with story 3's countdown and scroll cue. If true it would be low |
| low | reject | A schedule whose last item is after midnight is ignored in favour of the 6 h fallback (REQ-16) | Real edge, but the fix is ambiguous: a last item earlier than the start would then become a ~22 h event. The wedding is a morning ceremony |
| low | reject | Hard-coded durations and springs in the new components (INV-4) | DESIGN.md defines no spring or 250/300/400 ms tokens; the values follow its prose, as story 1–4 components do |
| low | reject | `heartglow` uses literal rgb values for highlight and accent (INV-4) | Same values as the tokens, and story 6's `wish-light` uses the same pattern; no drift today |

## Design Notes

- **Calendar maths is string-level, never `Date` local time.**
  - Parse the ISO offset time, convert to SL wall-clock (`ms + 330 min`, then `toISOString`) and format as `YYYYMMDDTHHMMSS`.
  - The end time is the last schedule item's `HH:MM` on the wedding SL date, or start + 6 h. It stays in the event's own local time with `TZID=Asia/Colombo`.
  - Include `VTIMEZONE` (`TZOFFSETFROM/TO:+0530`, no DST), `UID` (a stable string), `DTSTAMP` (UTC now), and `LOCATION` = `name, address` with `\,` and `\;` escaped.
  - Download with a `Blob` (`text/calendar`) and an `<a download="madhu-wedding.ics">`.
- **Week strip:** take the SL date of the wedding, step back to Monday (`(day + 6) % 7`), and list seven dates. Port the heart `<path>` and the `heartbeat`/`heartglow` keyframes from the mock into `index.css`, using `ease-in-out-silk` per DESIGN.md, not the mock's `ease`. Drive the draw with Motion `whileInView` (`pathLength` 0 → 1 over 1.1 s, delay 0.3; fill opacity 0 → 0.9 over 0.8 s, delay 1.2). Add the beat class 1.6 s after entering view. Under reduced motion it is drawn and filled, with no beat.
- **Story timeline:**
  - `useScroll({ target: timeline, offset: ['start 75%', 'end 75%'] })` drives the spine's `scaleY`.
  - Each milestone's dot pops (spring) and its card slides from ±40 px with `whileInView` and `viewport={{ once: true, margin: '0px 0px -25% 0px' }}`. That fires at the same 75% line the spine's head reaches.
  - Phones use a left spine. From 768 px the spine is centred and the cards alternate.
  - Optional photos use the arch-free `md` radius and lazy loading.
- **Couple photo uncover:** an outer `clip-path: inset(100% 0 0 0)` → `inset(0)` with an inner scale 1.08 → 1, over `duration.slow` with `ease.outSoft`. The arch is `rounded-[999px_999px_16px_16px]`, plus `shadow-card` and the blurred preview. Under reduced motion it is opacity only.
- **Seal ornament:** a 56 px `<img>` that straddles the boundary between sections (`relative z-10 -my-7 flex justify-center`, `aria-hidden`). It reveals with `rotate -8 → 0` and a scale spring. From 768 px it gets parallax via `useScroll` on its own target, mapped to a `y` shift of `±0.15 × viewport`. Reduced motion turns off both the spin and the parallax.
- **Map:** render the `<iframe src="https://maps.google.com/maps?q=…&output=embed">` only at ≥ 768 px, and only after an `IntersectionObserver` on the details section (`rootMargin: '600px 0px'`) fires once. It sits in a 16:9 `md` box, with `title="Map of {venue}"` and `loading="lazy"`. Phones get no iframe.
- **Gallery:**
  - The grid is `grid-cols-2 md:grid-cols-3` with `gap-3`. Tiles are `<button>` elements with `rounded-md`, and their aspect ratio comes from `shape`.
  - Images use `loading="lazy"` with the blurred preview; native lazy loading starts about one viewport away.
  - The lightbox is a native `<dialog>` opened with `showModal()`, which gives focus containment and Escape for free.
  - It has close, previous and next buttons (≥ 48 px), arrow keys, and a horizontal swipe with a 40 px threshold (pointer events) that loops.
  - On `close`, focus goes back to the opening tile. With no photos the section and its links don't render.
- **Nav:**
  - An `IntersectionObserver` on `#top` reports whether the hero is visible. A passive scroll listener tracks direction from the last position with an 80 px hide threshold.
  - `shown = !heroVisible && (scrollingUp || travelledDown < 80)`, with `translateY(-110%)` ↔ `0` over 250 ms.
  - The bar is `fixed top-0 z-20` with a 34 px seal and links from `shownSections`. On phones the links sit in one row (`overflow-x-auto`, no scrollbar), each `min-h-12`.
  - Its height stays ≤ 64 px so `scroll-mt-16` keeps titles clear. The music button sits at the bottom, so they never meet.
- **Footer:** a 76 px seal with `drop-shadow(0 6px 8px rgba(0,0,0,.15))`, links from `shownSections` (wrapping on phones, one row from 768 px), and the two `ink-muted` lines.
- **Photos script:** `extract` regions are fixed pixel boxes chosen once and written in the list, so reruns are byte-identical. Favicons render with `sharp(svg, { density })`.

## Verification

**Commands:**
- `npm run photos` -- expected: all outputs written within budget, `share.jpg` 1200 × 630; a rerun gives identical bytes.
- `npx vitest run src/lib src/components` -- expected: the new tests pass.
- `npm run test`, `npm run lint`, `npm run build`, `npm run check:secrets` -- expected: no failures.
- `rg -n 'href="/admin' dist` -- expected: no matches.

**Manual checks (if no CLI):**
- Headless Edge at 360 × 780 and 1280 × 800, after the intro or with Skip:
  - Each section with the default content and with edited content (parents for one person, date and schedule set, gallery emptied, four gallery photos).
  - No horizontal scroll.
  - Nav: shows after the hero, hides on scroll down, returns on scroll up, and every link lands with its title visible.
  - The lightbox keyboard flow.
  - The map loads only near the details section, and only on desktop.
  - The `.ics` content.
  - Reduced motion.
  - Screenshots go to the system temp folder.
- Owner after deploy: the WhatsApp preview, the iPhone home-screen icon, and opening the `.ics` in Apple and Google Calendar.



