---
id: 2
type: story
title: "The couple manages RSVPs and wishes, and guests read approved wishes"
parent: epic-madhu-wedding-site
covers: [REQ-28, REQ-29, REQ-30, REQ-31, REQ-32, REQ-33, REQ-34, REQ-35, REQ-36]
invariants: [INV-1, INV-4, INV-5]
context: [docs/project-brief.md, docs/DESIGN.md, docs/design/intro-mock.html, public/brand/logo-madhu.svg]
after: [1]
refined: true
hitl: false
risk: medium
---

# The couple manages RSVPs and wishes, and guests read approved wishes

## Description

The couple signs in on /admin to see totals and every RSVP stored by story 1, approve or hide the wishes guests left there, and export a CSV, and approved wishes appear on the public wishes wall; the Madhu logo heads /admin, its only use. `ADMIN_PASSWORD` is already set in Vercel for every environment.

## Requirements

**Wishes wall (public)**

- **REQ-28 — Approved only:** `GET /api/wishes` shall return only wishes whose approval is set.
- **REQ-28 — No private data:** `GET /api/wishes` shall return only each wish's text and the guest's full name.
- **REQ-29 — Order:** The wishes wall shall order approved wishes by the RSVP's last update, newest first.
- **REQ-29 — Phone row:** WHILE the screen is narrower than 768 px, the wishes wall shall show every approved wish in one horizontal row.
- **REQ-29 — Swipe:** WHILE the screen is narrower than 768 px, the wishes row shall scroll sideways when the guest swipes.
- **REQ-29 — Snap:** WHEN a swipe ends, the wishes row shall settle with one card aligned to its start edge.
- **REQ-29 — Peek:** WHILE another wish follows the visible card, the wishes row shall show part of that next card.
- **REQ-29 — Keyboard:** WHEN the wishes row has focus, the arrow keys shall scroll it one card at a time.
- **REQ-29 — Never automatic:** The wishes row shall move only when the guest swipes, scrolls or uses the keyboard.
- **REQ-29 — Columns:** WHILE the screen is at least 768 px wide, the wishes wall shall arrange cards in two or three masonry columns.
- **REQ-29 — First six:** WHILE the screen is at least 768 px wide, the wishes wall shall show at most six wishes until the guest selects "Show more".
- **REQ-29 — Show more:** WHEN the guest selects "Show more", the wishes wall shall show the next six wishes.
- **REQ-29 — No more:** WHILE every approved wish is shown, the wishes wall shall hide the "Show more" control.
- **REQ-29 — Wish text:** Each wish card shall show the wish text as an italic quote.
- **REQ-29 — Wish name:** Each wish card shall show the guest's full name as typed, below the quote.
- **REQ-29 — Hover lift:** WHILE a pointer hovers a wish card on desktop, the wishes wall shall lift that card.
- **REQ-29 — Loading:** WHILE the wishes are loading, the wishes wall shall show three skeleton cards.
- **REQ-30 — Empty wall:** WHILE no approved wishes exist, the wishes wall shall show "Be the first to leave a wish".
- **REQ-30 — Empty link:** WHILE no approved wishes exist, the wishes wall shall link to the RSVP section.
- **REQ-31 — Wall failure:** IF `GET /api/wishes` fails, THEN the site shall hide the wishes section.

**Signing in**

- **REQ-32 — Direct link:** WHEN the couple opens `/admin` directly or refreshes it, the site shall show the admin page.
- **REQ-32 — API untouched:** The `/admin` routing rule shall leave every `/api/*` request to its function.
- **REQ-32 — Password first:** WHILE the couple has not entered the correct password, the admin page shall show only the logo and a password field.
- **REQ-32 — Wrong password status:** IF an admin API request carries a wrong or missing password, THEN the API shall respond 401.
- **REQ-32 — Wrong password data:** IF an admin API request carries a wrong or missing password, THEN the API shall return no RSVP or wish data.
- **REQ-32 — Wrong password shown:** WHEN the API responds 401, the admin page shall show "Wrong password" beside the password field.
- **REQ-32 — Guessing limit:** IF one IP has sent 5 wrong passwords within 10 minutes, THEN the admin API shall respond 429 to that IP's next admin requests.
- **REQ-32 — Limit beats right password:** WHILE an IP is limited, the admin API shall refuse that IP's correct password.
- **REQ-32 — Separate counts:** The admin API shall count wrong passwords separately from RSVP submissions.
- **REQ-32 — Tab session:** WHEN the couple enters the correct password, the admin page shall keep it only until the browser tab closes.

**Admin layout**

- **REQ-32 — Header:** WHILE the couple is signed in, the admin page shall show the Madhu logo in its header.
- **REQ-32 — Order:** WHILE the couple is signed in, the admin page shall show totals, then the RSVP table, then the wish list, then "Export CSV".

**Headcount**

- **REQ-33 — Totals source:** `GET /api/admin/rsvps` shall return every RSVP and the four totals.
- **REQ-33 — Families attending:** WHILE the couple is signed in, the admin page shall show the number of RSVPs answering attending "Yes".
- **REQ-33 — Total guests:** WHILE the couple is signed in, the admin page shall show the sum of guest counts across attending RSVPs.
- **REQ-33 — Bride side:** WHILE the couple is signed in, the admin page shall show the sum of guest counts across attending bride-side RSVPs.
- **REQ-33 — Groom side:** WHILE the couple is signed in, the admin page shall show the sum of guest counts across attending groom-side RSVPs.
- **REQ-34 — RSVP table:** WHILE the couple is signed in, the admin page shall list every RSVP with name, phone, attending, guests, side and last-updated time.
- **REQ-34 — Table order:** The RSVP table shall list the most recently updated RSVP first.

**Moderating wishes**

- **REQ-35 — Wish list:** WHILE the couple is signed in, the admin page shall list every RSVP that has a wish, with its approval state.
- **REQ-35 — Approve:** WHEN the couple approves a wish, `PATCH /api/admin/wishes/:id` shall set that wish's approval.
- **REQ-35 — Hide:** WHEN the couple hides a wish, `PATCH /api/admin/wishes/:id` shall clear that wish's approval.
- **REQ-35 — Updated time kept:** WHEN the API changes a wish's approval, the API shall leave that RSVP's last-updated time unchanged.
- **REQ-35 — Missing wish:** IF the couple approves or hides an RSVP that does not exist or has no wish, THEN the API shall respond 404.
- **REQ-35 — Toggle rollback:** IF an approve or hide request fails, THEN the admin page shall show the wish's previous approval state.
- **REQ-35 — Toggle error:** IF an approve or hide request fails, THEN the admin page shall show "Couldn't update — please try again" beside that wish.

**Export**

- **REQ-36 — CSV:** WHEN the couple selects "Export CSV", the admin page shall download a CSV with one row per RSVP.
- **REQ-36 — CSV columns:** The CSV shall hold name, phone, attending, guests, side, wish, wish approved, created time and last-updated time.
- **REQ-36 — Characters intact:** The CSV shall open in Excel and Google Sheets with Sinhala and Tamil characters intact.
- **REQ-36 — Phones intact:** The CSV shall show each phone number exactly as stored, such as `+94771234567`.

## Invariants & Boundaries

- Binding invariants: `INV-1` (secrets stay on the server), `INV-4` (one design system), `INV-5` (tap targets)
- Must not change: story 1's RSVP form, `POST /api/rsvp`, its rate limit, the `rsvps` columns, or the rule that a changed wish loses its approval (REQ-44).
- The admin page has no decorative motion; the wishes wall uses the standard reveal from `docs/DESIGN.md`.
- Out of this story: hero (story 3), intro and music (story 4), other sections, nav and footer (story 5).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| REQ-28 | Two RSVPs with wishes, one approved | `GET /api/wishes` returns only the approved one: name and text, no phone | API test |
| REQ-29 | 8 approved wishes at 360 px | One row, newest first; next card peeks in; a swipe settles on the next card; all 8 reachable; nothing moves untouched for 30 s | Phone or DevTools touch mode |
| REQ-29 | Same row, focused by keyboard | Arrow keys move one card at a time | Browser, keyboard only |
| REQ-29 | 8 approved wishes at 1280 px; hover a card | Masonry columns; 6 shown; "Show more" adds 2, then hides; hovered card lifts | Browser |
| REQ-29 | Slow network on load | Three skeleton cards, then the wall | Browser DevTools, throttled |
| REQ-30 | No approved wishes | "Be the first to leave a wish" linking to `#rsvp` | Browser |
| REQ-31 | `GET /api/wishes` stubbed to 500 | Wishes section not rendered | Browser |
| REQ-32 | Open `/admin` on the deployed site and refresh; then call `POST /api/rsvp` | Admin page, not a 404; the API still answers | Browser + API test |
| REQ-32 | Each admin endpoint with no password and with a wrong one | 401, no RSVP or wish data | API tests |
| REQ-32 | Wrong password on the admin page | "Wrong password" beside the field | Browser |
| REQ-32 | 5 wrong passwords from one IP, then the right one | 5 × 401, then 429 | API test |
| REQ-32 | 5 RSVP submissions from one IP, then the right admin password | 200: RSVP submissions do not count | API test |
| REQ-32 | Sign in, close the tab, reopen `/admin` | Password asked again | Browser |
| REQ-32 | Signed in at 360 px and desktop | Logo header; totals, table, wish list, Export CSV in that order | Browser |
| REQ-33 / REQ-34 | RSVPs: bride yes 3, groom yes 2, groom yes 1, bride no | Families 3; guests 6; bride 3; groom 3; four rows, newest update first | API test + admin page |
| REQ-35 | Approve then hide one wish | Wall shows it, then not; `updated_at` unchanged | API test + Neon query + wall |
| REQ-35 | Approve a missing id; approve an RSVP with no wish | 404 both | API tests |
| REQ-35 | `PATCH` stubbed to 500 | Toggle returns to its previous state; error text beside the wish | Browser |
| REQ-36 | Export with a Sinhala name, a wish with a comma and quotes, and a `+94` phone | Nine columns, characters intact, phone unchanged | Open in Excel and Google Sheets |
| INV-1 | Production build | Neither secret value in `dist/` | `npm run check:secrets` |
| INV-4 / INV-5 | Admin page and wall at 360 px and desktop | Design tokens used; every control at least 48 px tall | Browser |

Verify: On the deployed site, a wrong password is refused, a right one shows correct totals, approving a wish shows it on the wall at 360px, hiding it removes it, and Export CSV downloads every RSVP.

## References

- parent — _bmad-output/epic-madhu-wedding-site/epic-madhu-wedding-site.md, sections Requirements and Notes
- brief — docs/project-brief.md#5-technical-approach-all-free-tier (API and admin auth)
- design — docs/DESIGN.md#layout--spacing (Wishes wall, /admin rows)
- design — docs/DESIGN.md#components (Wish card)
- design — docs/DESIGN.md#elevation--depth (wish card hover lift)
- design — docs/DESIGN.md#assets (logo for the admin header)
- design — docs/design/intro-mock.html, wishes section

## Notes

- Risk: medium — a wrong total misleads the couple's catering headcount, and a moderation bug could show an unapproved wish publicly.
- Decision (2026-12-17): On phones the wishes wall is a swipeable row with snap points and a peeking next card, never moving on its own; desktop keeps masonry with "Show more" after six. Auto-sliding was considered and declined for readability and accessibility.
- Decision (2026-12-17): Wish cards show the guest's full name exactly as typed.
- Decision (2026-12-17): The bride-side and groom-side totals count attending guests (sum of guest counts), not RSVPs.
- Decision (2026-12-17): After 5 wrong admin passwords from one IP within 10 minutes, that IP's admin requests are refused.
- Decision (2026-12-17): `ADMIN_PASSWORD` is already set in Vercel for Production, Preview and Development; no manual step.
- Decision (2026-12-17): The CSV is UTF-8 with a byte-order mark, and text cells starting with `=`, `@`, `-` or `+` get a leading apostrophe, except the phone column.
- Decision (2026-12-17): `ADMIN_PASSWORD` is 16 characters, so `npm run check:secrets` checks it.
