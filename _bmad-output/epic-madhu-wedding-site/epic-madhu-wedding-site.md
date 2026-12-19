---
type: epic
title: "Guests open, read, and RSVP to the Madhu wedding invitation"
okrs: [OKR-1, OKR-2]
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-6]
sources: [docs/project-brief.md, docs/DESIGN.md]
companions: [docs/DESIGN.md, docs/project-brief.md, docs/design/intro-mock.html]
after: []
refined: true
risk: high
---

# Guests open, read, and RSVP to the Madhu wedding invitation

## Description

A single-page wedding invitation for Madhusanka & Madhumadhavi on Vercel: a tap-to-open intro with music, the couple's story and every wedding detail, an RSVP form backed by Neon Postgres, a moderated wishes wall, and a password-protected `/admin` page. Scope, data and API come from [docs/project-brief.md](../../docs/project-brief.md); look, feel and motion from [docs/DESIGN.md](../../docs/DESIGN.md).

## Outcome

Guests open the link on their phone, enjoy the invitation, and RSVP in under a minute, while the couple sees a reliable headcount at zero running cost.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Time for a guest to complete an RSVP on a phone | none (new site) | ≤ 90 s | ≤ 60 s | ≤ 40 s | Timed run on a 360px phone from RSVP section to thank-you, at story sign-off | S1 |
| OKR-2 | Monthly running cost | none (new site) | $0 | $0 | $0 | Vercel and Neon billing pages, checked monthly until the wedding | S1 |

## Invariants

- **INV-1 — Secrets stay on the server:** The browser bundle shall never contain the database connection string or the admin password.
- **INV-2 — Nothing before the tap:** The site shall start no sound and no animation other than the idle seal before the guest activates the intro gate.
- **INV-3 — Reading never waits:** IF an animation is running, THEN the site shall still make content readable within 300 ms of entering view.
- **INV-4 — One design system:** Every screen shall use the colours, fonts, components and motion rules defined in `docs/DESIGN.md`.
- **INV-5 — Tap targets:** Every interactive control shall be at least 48 px tall.
- **INV-6 — Free to run:** The project shall use no paid service.

## Requirements

- **REQ-01 — Intro gate:** WHEN a guest opens the site, the site shall show a full-screen gate that waits for a tap, Enter, or Space.
- **REQ-02 — Tap starts the show:** WHEN the guest activates the gate, the site shall start the music and the opening film within that same activation.
- **REQ-03 — Every visit:** WHEN any guest activates the gate, the site shall play the film, whether or not they visited before.
- **REQ-04 — Skip intro:** WHEN the guest selects "Skip intro", the site shall fade out the intro and reveal the hero.
- **REQ-05 — Film failure:** IF the film fails to play, THEN the site shall go straight to the cloud reveal.
- **REQ-06 — Music failure:** IF the music fails to start, THEN the site shall continue the intro and hide the music button.
- **REQ-07 — Mute anywhere:** WHEN the guest presses the music button, the site shall toggle the music between playing and muted.
- **REQ-08 — Reduced motion:** WHILE the device requests reduced motion, the site shall replace film, clouds, movement, parallax, petals and digit rolls with fades.
- **REQ-09 — Hero:** The hero shall show the couple's photo, their names in script, the wedding date, the venue town and a live countdown.
- **REQ-10 — Countdown time zone:** The countdown shall count down to the wedding date and time in Sri Lanka time (UTC+05:30) in every guest time zone.
- **REQ-11 — After the time:** WHEN the wedding time passes, the hero shall show "Today is the day" on that day and "Just married" afterwards.
- **REQ-12 — The couple:** The site shall show one shared couple photo above the groom's and bride's names, each with their parents' names.
- **REQ-13 — Our story:** The site shall show a timeline of milestones, each with a date, title, short text and optional photo.
- **REQ-14 — Wedding details:** The site shall show the date on a calendar-week strip, the day's schedule, the venue, and the dress code when provided.
- **REQ-15 — Directions:** WHEN the guest selects "Open in Google Maps", the site shall open the venue's Google Maps link.
- **REQ-16 — Add to calendar:** WHEN the guest selects "Add to calendar", the site shall download an `.ics` event and offer a Google Calendar link.
- **REQ-17 — Gallery:** WHEN gallery photos are configured, the site shall show a photo grid that opens a full-screen swipeable lightbox on tap.
- **REQ-18 — Footer:** The footer shall show the wax seal, quick links, "© 2026 Madhusanka & Madhumadhavi" and "Designed and developed by Madhusanka Nipunajith".
- **REQ-19 — Navigation:** WHEN the guest scrolls past the hero, the site shall show a slim navigation bar with links to each section.
- **REQ-20 — Placeholders:** WHILE a content item is not yet provided, the site shall show a readable placeholder such as "Date to be announced".
- **REQ-21 — RSVP fields:** The RSVP form shall collect full name, phone, attending, guest count when attending, side, and an optional wish.
- **REQ-22 — RSVP deadline:** The RSVP section shall show the RSVP deadline.
- **REQ-23 (OKR-1) — RSVP stored:** WHEN a guest submits a valid RSVP, the system shall store it and show a thank-you with the guest's first name.
- **REQ-24 — One RSVP per phone:** WHEN a guest submits an RSVP with a phone number already stored, the system shall replace that RSVP.
- **REQ-25 — Invalid input:** IF a submitted field is missing or invalid, THEN the system shall reject the RSVP and show a message beside that field.
- **REQ-26 — Network failure:** IF the RSVP cannot be sent, THEN the form shall show "Couldn't send — please try again" and keep the entered values.
- **REQ-27 — Spam:** IF a submission fills the honeypot field or exceeds the per-IP rate limit, THEN the system shall reject it unstored.
- **REQ-28 — Wishes hidden by default:** The system shall keep every new wish off the public site until the couple approves it.
- **REQ-29 — Wishes wall:** The site shall show approved wishes newest first, in a swipeable row on phones and columns with "Show more" on desktop.
- **REQ-30 — Empty wall:** WHILE no approved wishes exist, the wall shall show "Be the first to leave a wish" with a link to the RSVP form.
- **REQ-31 — Wall failure:** IF the wishes cannot load, THEN the site shall hide the wishes section.
- **REQ-32 — Admin password:** IF a wrong password is entered on `/admin`, THEN the system shall refuse access to RSVP and wish data.
- **REQ-33 — Admin totals:** WHEN the couple signs in on `/admin`, the page shall show families attending, total guests, bride-side and groom-side totals.
- **REQ-34 — Admin list:** WHEN the couple signs in on `/admin`, the page shall list every RSVP with its last-updated time.
- **REQ-35 — Moderate wishes:** WHEN the couple approves or hides a wish on `/admin`, the system shall show or remove it on the public wall.
- **REQ-36 — Export:** WHEN the couple selects "Export CSV", the system shall download every RSVP as a CSV file.
- **REQ-37 (OKR-2) — Deploy:** The site and its API shall deploy to Vercel from the repository on free tiers.
- **REQ-38 — Phone and desktop:** The site shall render every section without horizontal scrolling on a 360 px wide phone and on desktop.
- **REQ-39 — Share preview:** WHEN the link is shared on WhatsApp, the preview shall show the site's Open Graph title and image.
- **REQ-40 — Music loads late:** The site shall start loading the music only after the guest activates the intro gate.
- **REQ-41 — Light photos:** The site shall serve photos as WebP and load gallery photos only as they approach the screen.
- **REQ-42 — Favicon:** The site shall use the M & M wax seal as its browser and home-screen icon.
- **REQ-43 — Guest limit:** IF an attending guest claims fewer than 1 or more than 8 guests, THEN the system shall reject the RSVP.
- **REQ-44 — Changed wish re-hidden:** WHEN a resubmitted RSVP changes its wish, the system shall hide that wish until the couple approves it again.
- **REQ-45 — Faces stay clear:** The hero shall keep all text off the couple's faces at every screen width.
- **REQ-46 — Wedding-day heart:** The calendar-week strip shall mark the wedding day with a beating heart.
- **REQ-47 — Wishes auto-advance:** WHILE nothing holds the phone wishes row, the row shall advance one card every 5 seconds, looping to the first.
- **REQ-48 — Wishes pause:** The phone wishes row shall offer a pause/play button that stops auto-advance until pressed again.
- **REQ-49 — Active wish:** The phone wishes row shall highlight the card at its start edge as the active wish.
- **REQ-50 — Wish dots:** The phone wishes row shall show one dot per wish that marks the active wish and jumps to its wish.
- **REQ-51 — Seal B:** The site shall use seal B, "Interlaced capitals", wherever the wax seal appears, including the favicon.
- **REQ-52 — Footer butterflies:** WHEN the footer first comes into view, two butterflies shall fly in and come to rest on the footer seal.
- **REQ-53 — Title honey drop:** WHEN a section title reveals or comes back into view, a single honey drop shall drip beneath it.
- **REQ-54 — Curtain gate:** The intro gate shall show velvet curtains with seal B and an "Open invitation" button, and they shall part onto the ballet film when the guest opens it.
- **REQ-55 — Butterflies in 3D, landing slowly:** The footer butterflies shall flap their wings in 3D and arrive slowly, hovering before they settle on the seal.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | A guest submits or updates an RSVP on the deployed site and it lands in Neon; lays the shared page shell and content file | REQ-20, REQ-21, REQ-22, REQ-23, REQ-24, REQ-25, REQ-26, REQ-27, REQ-37, REQ-43, REQ-44 | INV-1, INV-4, INV-5, INV-6 | OKR-1, OKR-2 |
| **S2** | The couple signs in on `/admin`, reads the headcount, approves wishes, and guests see them on the wall | REQ-28, REQ-29, REQ-30, REQ-31, REQ-32, REQ-33, REQ-34, REQ-35, REQ-36 | INV-1, INV-4, INV-5 | — |
| **S3** | The couple's photo and written-in names open the hero above a live countdown in Sri Lanka time | REQ-09, REQ-10, REQ-11, REQ-45 | INV-3, INV-4, INV-5 | — |
| **S4** | A guest taps the gate, music and the ballet film play, and the clouds hand over to the hero reveal | REQ-01, REQ-02, REQ-03, REQ-04, REQ-05, REQ-06, REQ-07, REQ-08, REQ-40 | INV-2, INV-3, INV-4, INV-5 | — |
| **S6** | On phones the wishes row glides on by itself, pausable, with the active wish highlighted and progress dots | REQ-47, REQ-48, REQ-49, REQ-50 | INV-3, INV-4, INV-5 | — |
| **S7** | Every seal on the site becomes seal B, "Interlaced capitals" | REQ-51 | INV-4 | — |
| **S8** | Two butterflies fly in and land on the footer seal once | REQ-52 | INV-3, INV-4 | — |
| **S9** | A honey drop drips once under each section title as it reveals | REQ-53 | INV-3, INV-4 | — |
| **S10** | A guest opens velvet curtains with seal B and an "Open invitation" button onto the ballet film | REQ-54 | INV-2, INV-3, INV-4, INV-5 | — |
| **S11** | The footer butterflies flap in 3D, drift in slowly, hover, settle, fold slowly and flutter once more | REQ-55 | INV-3, INV-4 | — |
| **S5** | A guest scrolls the full invitation, adds the wedding to a calendar, and shares a polished link | REQ-12, REQ-13, REQ-14, REQ-15, REQ-16, REQ-17, REQ-18, REQ-19, REQ-38, REQ-39, REQ-41, REQ-42, REQ-46 | INV-3, INV-4, INV-5 | — |

## Done when

- The production `*.vercel.app` site runs with no paid service, and Vercel and Neon billing both show $0 (OKR-2, INV-6).
- On a 360 px phone, tapping the intro plays music and the opening animation, and the music button mutes in every section (INV-2).
- An RSVP submitted on the live site appears in Neon, and resubmitting with the same phone updates that row instead of adding one.
- A timed RSVP on a 360 px phone completes in 60 seconds or less (OKR-1).
- A new wish stays off the public wall until approved on `/admin`, and `/admin` rejects a wrong password and shows correct totals.
- A production bundle search finds neither `STORAGE_DATABASE_URL`'s value nor `ADMIN_PASSWORD`'s value (INV-1).

## Boundaries

- Non-goal: Sinhala or Tamil translations.
- Non-goal: per-guest personalised links.
- Non-goal: email or SMS confirmations.
- Non-goal: a paid custom domain.
- Non-goal: photo uploads by guests.
- Touch point: Neon database `neon-cinereous-feather` via `STORAGE_DATABASE_URL`; provisioned already, consumed by S1 and S2.
- Touch point: brand assets in `public/brand/` and the generator `scripts/build-brand.mjs`; consumed as-is, regenerated only with `npm run brand`.
- Touch point: placeholder couple photos `docs/design/mock-assets/hero-tall.jpg`, `hero-wide.jpg`, `couple.jpg`; converted to WebP under `public/photos/` by S3 and S5, replaced by real photos later.
- Non-goal: the Madhu logo on public pages; it appears only in the `/admin` header (S2).

## References

- brief — docs/project-brief.md, sections 2 Scope, 4 Data and RSVP, 5 Technical approach, 8 Acceptance criteria
- design — docs/DESIGN.md
- design — docs/design/intro-mock.html (motion reference for the intro and every section)
- guide — docs/guides/deploy-github-project-to-vercel.md

## Notes

- Assumption: All couple-supplied content (date, venue, names, parents, story, photos, music) lives in one typed content file with placeholders until supplied.
- Decision (2026-12-17): The per-IP rate limit is 5 RSVP submissions per IP per 10 minutes, counted in Neon because serverless instances share no memory.
- Assumption: The admin password is sent with each admin API request and kept only for the browser tab's session.
- Assumption: Admin totals count "families attending" as RSVPs with attending = yes, and "total guests" as the sum of their guest counts.
- Decision (2026-12-17): The database schema is applied by an `npm run db:migrate` script using `STORAGE_DATABASE_URL_UNPOOLED` from `.env.local`, so no manual SQL Editor step is needed.
- Open question: Which licensed or royalty-free music track plays? Owner: the couple; a placeholder track ships until then.
- Decision (2026-12-17): One RSVP may claim 1 to 8 guests (REQ-43).
- Decision (2026-12-17): A resubmitted RSVP with a changed wish hides that wish until re-approved (REQ-44).
- Decision (2026-12-17): The intro follows `docs/DESIGN.md` (wax-seal gate, ballet film, cloud reveal), replacing the brief's "envelope".
- Decision (2026-12-17): One standalone epic, as the owner asked, instead of an initiative of three epics; hobby stakes, one builder, one page.
- Decision (2026-12-17): No `prd-epic`, UX, or architecture specialist pass; the brief and the approved `docs/DESIGN.md` settle behaviour, design and API at hobby stakes.
- Decision (2026-12-17): The RSVP story goes first because it proves the riskiest path (Vercel functions, Neon, production deploy) and lays the shared shell; admin and hero follow it, the intro follows the hero it reveals, and the remaining sections follow the hero their nav appears after.
- Decision (2026-12-17): Revised `docs/DESIGN.md` replaces the self-drawing logo hero with a couple photo and written-in names, the two couple cards with one shared photo, and the calendar circle with a beating heart; REQ-09, REQ-12 and REQ-18 reworded, REQ-45 and REQ-46 added, S3–S5 re-sliced in place. The revised brief (now approved) agrees: seal as main mark, logo admin-only, and `docs/DESIGN.md` wins where the two differ.
- Decision (2026-12-17): The calendar heart is the one allowed exception to DESIGN.md's "no hearts" rule; the owner will reword that rule.
- Decision (2026-12-17): The Open Graph image is the wide hero photo (`hero-wide`).
- Decision (2026-12-17): On phones the wishes wall is a guest-swiped row with snap points, never auto-moving; desktop keeps masonry with "Show more" after six (REQ-29 reworded).
- Decision (2026-12-18): The phone wishes row now also auto-advances every 5 s with WCAG 2.2.2 safeguards, a pause/play button, an active-card highlight and progress dots (`docs/DESIGN.md` → Wishes slider, brief §2 row 8). This reverses the earlier "never auto-moving" choice; story 2 is built, so the change ships as follow-up story 6 (REQ-47–REQ-50). DESIGN.md row 7 now matches the swipe row, resolving the earlier source conflict.
- Decision (2026-12-18): The ballet film plays on every visit, so guests can watch it again; "Skip intro" is always available. REQ-03 reworded from "returning guests skip the film".
- Decision (2026-12-18): `docs/DESIGN.md` and the brief now say the film plays on every visit, resolving the earlier repeat-visit conflict. DESIGN.md also now records: the calendar-heart and seal-heart exceptions, the wishes slider's two-animation exception, 48 px slider controls, the single-wish and fresh-5 s rules, wide-screen hero names at `clamp(40px, 7.8vw, 84px)`, no hero glow or parallax, the no-date placeholders, the placeholder music, the hidden `/admin` link, and the honey-pulse / honey-drip tokens.
- Decision (2026-12-18): Enhancements after the first release ship as follow-up stories (S7 seal B, S8 footer butterflies, S9 title honey drop) and are recorded in a dated "Enhancements" section at the end of `docs/DESIGN.md`, which stays the single design file. A bee around section titles was declined as off-brand; the honey drop replaces it.
- Decision (2026-12-19): The title honey drop drips again each time a title comes back into view (REQ-53 reworded; story 9 built that way).
- Decision (2026-12-19): The intro gate becomes wax-rose velvet curtains with seal B, "You're invited", the names, "Request the honour of your presence" and an "Open invitation" button; they part onto the ballet film (REQ-54, S10). A personal greeting was declined: per-guest links stay a non-goal.
- Decision (2026-12-19): The footer butterflies get 3D hinged wings and a slow arrival with a hover, a slow fold and one last flutter (REQ-55). Story 8 is built, so this ships as follow-up story 11.
- Decision (2026-12-18): Slider controls keep INV-5's 48 px over DESIGN.md's 44 px; the travelling light and progress fill are a named exception to the one-continuous-animation rule (owner to note it in DESIGN.md).
- Decision (2026-12-17): The intro and hero are split into two stories so each fits one sitting; the gallery stays inside the full-invitation story (validator suggestion to split it declined, since it is optional content).

