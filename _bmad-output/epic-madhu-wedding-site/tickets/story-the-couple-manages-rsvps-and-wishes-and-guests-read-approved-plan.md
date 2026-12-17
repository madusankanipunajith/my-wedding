---
title: 'The couple manages RSVPs and wishes, and guests read approved wishes'
type: feature
ticket: '2'
created: '2026-12-17'
status: built
baseline_revision: 'e40895ce154cf107372dc3104f3755810db22895'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-the-couple-manages-rsvps-and-wishes-and-guests-read-approved.md
  - docs/DESIGN.md
  - docs/project-brief.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-28, REQ-29, REQ-30, REQ-31, REQ-32, REQ-33, REQ-34, REQ-35, REQ-36; INV-1, INV-4, INV-5

**Problem:** RSVPs and wishes are stored but nobody can see them: the couple has no headcount view or moderation, and guests have no wishes wall.

**Approach:** Add a password-protected `/admin` page over three new API functions (`GET /api/wishes`, `GET /api/admin/rsvps`, `PATCH /api/admin/wishes/:id`), a separate wrong-password counter, and a public wishes wall that is a swipe row on phones and masonry on desktop. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:** INV-1 (`ADMIN_PASSWORD` and the connection string are read only in `api/`; the browser sends the typed password, never a bundled one); INV-4 (tokens, fonts, wish-card component from `docs/DESIGN.md`); INV-5 (every control ≥ 48 px). The admin page has no decorative motion. The wishes row never moves on its own. Honour `prefers-reduced-motion`.

**Never:** Change story 1's form, `POST /api/rsvp`, its rate limit or `rsvps` columns (adding a table is fine). Touch hero (story 3), intro and music (story 4), other sections, nav or footer (story 5). No router library, no table or carousel library, no ORM.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-28 | Public wishes | 2 wishes, 1 approved | `GET /api/wishes` → only the approved one; keys `name`, `wish` only | — |
| REQ-29 | Order | 3 approved wishes, different `updated_at` | Newest `updated_at` first | — |
| REQ-32 | No / wrong password | each admin endpoint | 401, body has no RSVP or wish data; wrong attempt counted | — |
| REQ-32 | Guessing limit | 5 wrong from one IP, then right | 401 ×5, then 429 | — |
| REQ-32 | Separate counts | 5 RSVP submits from one IP, then right password | 200 | — |
| REQ-33 | Totals | bride yes 3, groom yes 2, groom yes 1, bride no | families 3, guests 6, bride 3, groom 3 | — |
| REQ-34 | Table order | same data | 4 rows, newest `updated_at` first | — |
| REQ-35 | Approve / hide | approve then hide one wish | `wish_approved` true then false; `updated_at` unchanged | — |
| REQ-35 | Missing | unknown id; RSVP with no wish | 404 | — |
| REQ-35 | Bad body | `approved` not boolean | 400 | — |
| REQ-36 | CSV | Sinhala name, wish with comma, quotes, newline, leading `=`; phone `+94771234567` | BOM + header; 9 columns; quoted and escaped; `'=` guard on text; phone unchanged | — |

</frozen-after-approval>

## Code Map

- `api/_lib/db.ts` -- `neonDb()` and the `Db` interface; reuse for every new function.
- `api/_lib/rsvp-handler.ts` -- pattern to copy: pure `handleX(input, deps)` returning `{status, body}`, plus `clientIp(headers)` (reuse it). Its `rsvp_attempts` counter is RSVP-only; do not reuse that table.
- `api/_lib/rsvp-handler.test.ts` -- PGlite harness running `db/schema.sql`; copy its setup for the new handler tests.
- `api/rsvp.ts` -- thin Web-handler wrapper pattern (`export async function POST(request: Request)`).
- `db/schema.sql` + `npm run db:migrate` -- idempotent statements, split on `;`, no semicolons in comments.
- `src/main.tsx` -- renders `<App />`; becomes the `/admin` switch.
- `src/App.tsx` -- `<section id="wishes" />` slot to replace with the wishes section.
- `src/components/Section.tsx` -- `Section` + `SectionTitle` (title "Wishes", subtitle "Love from our people" from the mock).
- `src/lib/motion.ts` -- `reveal`, `revealDistance`, `ease`.
- `src/index.css` -- tokens; `shadow-card`, `shadow-lift`, `max-w-*`, `label-caps`.
- `public/brand/logo-madhu.svg` -- admin header; plain `<img>` (it does not animate).
- No `vercel.json` exists yet.

## Tasks & Acceptance

**Execution:**
- [x] `db/schema.sql` -- add `admin_attempts (ip text, at timestamptz default now())` with an `(ip, at)` index; run `npm run db:migrate`.
- [x] `api/_lib/admin-auth.ts` -- `checkAdmin(headers, ip, deps)`: limited IP (≥ 5 wrong in 10 min) → 429; wrong or missing `x-admin-password` → log attempt, 401; else ok. Constant-time compare.
- [x] `api/_lib/wishes-handler.ts`, `api/_lib/admin-handlers.ts` -- `listApprovedWishes`, `adminRsvps` (rows + totals in SQL), `setWishApproval(id, body)`.
- [x] `api/wishes.ts` (GET), `api/admin/rsvps.ts` (GET), `api/admin/wishes/[id].ts` (PATCH) -- thin wrappers; `Cache-Control: no-store`.
- [x] `api/_lib/admin-handlers.test.ts`, `api/_lib/wishes-handler.test.ts` -- PGlite tests for every API row of the matrix.
- [x] `vercel.json` -- rewrite `/admin` (and `/admin/`) to `/index.html` only.
- [x] `src/main.tsx` -- render a lazily imported `AdminPage` when the path starts with `/admin`, else `App`.
- [x] `src/admin/AdminPage.tsx`, `src/admin/adminApi.ts`, `src/admin/csv.ts` (+ `csv.test.ts`) -- password gate (sessionStorage), totals, RSVP table, wish list with Approve / Hide and rollback, Export CSV.
- [x] `src/components/wishes/WishesSection.tsx` (+ small helpers) -- fetch, loading skeletons, empty state, hide on error, phone swipe row, desktop masonry with "Show more"; replace the `wishes` slot in `src/App.tsx`.
- [x] Do not commit or push: commit happens at step 5; deploy needs the owner's go-ahead.

**Acceptance Criteria:**
- Every requirement line in the story file's `## Requirements` holds on the deployed site.
- WHEN `/admin` is opened directly on the deployed site, the site shall serve the admin page while `POST /api/rsvp` still answers.

## Implementation Notes

- Small additions beyond the code map: `src/lib/admin.ts` (row/totals types and the header name shared by `api/` and the admin page, like `src/lib/rsvp.ts`), `api/_lib/respond.ts` (JSON + `no-store` + logged 500 for the three wrappers), `api/_lib/routes.test.ts` (wrapper tests: `[id]` read from the path or `?id=`, `no-store`, bad JSON, missing env).
- The admin handlers take the headers and do the auth themselves (`adminRsvps(headers, ip, deps)`, `setWishApproval(headers, ip, id, body, deps)`), so the 401/429 tests run against each endpoint.
- `vite.config.ts`: `hookTimeout: 30_000`; three PGlite files booting in parallel once exceeded the 10 s default.
- `scripts/db-migrate.mjs` also lists `admin_attempts` in its final table check. Migration applied to Neon; rerun was a no-op.
- The admin header has a "Sign out" button (clears the tab session). A 401 on a toggle rolls back and returns to the password screen with "Wrong password".

- Production smoke test (2026-12-17, `3f88fe0` on https://my-wedding-brown-delta.vercel.app): `/admin` and `/admin/` serve the app; new wish hidden until approved; admin list 401 without password, 200 with it, totals returned; approve 200 and wish visible with keys `name`, `wish` only; stale text 409; hide 200 and wish gone; `updated_at` unchanged; unknown id 404; 5 wrong passwords then the right one 429. Test row and recent attempt counters deleted; two pre-existing RSVPs left untouched.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 2, low 4, false 0, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | Approving acts on the row id only, so a wish rewritten after `/admin` loaded is approved unread (REQ-35, REQ-44) | `SET_APPROVAL` has no check on the text the couple saw; the page never refreshes its data |
| medium | patch | CSV phone `"+94771234567"` shows as a number without `+` in Excel and Sheets (REQ-36 "Phones intact") | Quoting does not force text in either app; `csv.test.ts` checks only raw text |
| low | patch | `tel:` link in the RSVP table is ~20 px tall (INV-5) | Inline `<a>`; cell padding is outside the hit area |
| low | patch | `revokeObjectURL` after 0 ms can cancel the download on iOS Safari (REQ-36) | Safari may start the download after the handler returns |
| low | reject | Parallel wrong passwords can each be checked before any attempt is logged (REQ-32 limit) | Real race, but a 16-character password makes parallel guessing useless; the fix needs a schema change. Not met in everyday use |
| low | reject | Reopened or duplicated tabs restore `sessionStorage`, so sign-in survives | That is the browser's definition of the tab session; "Reopen closed tab" restores the same session by design |

## Design Notes

- **Auth order** makes "5 wrong, then right → 429" fall out naturally; only wrong attempts are written:

  ```ts
  const n = await countWrong(ip)           // last 10 minutes
  if (n >= 5) return { status: 429, body: { error: RATE_LIMIT_MESSAGE } }
  if (!matches(headers.get('x-admin-password'), process.env.ADMIN_PASSWORD)) {
    await logWrong(ip); return { status: 401, body: { error: 'Wrong password' } }
  }
  ```
  Compare with `timingSafeEqual` on SHA-256 digests so lengths never leak. A missing `ADMIN_PASSWORD` env refuses everyone (500), never "no password = open".
- **Approval never touches `updated_at`**: `UPDATE rsvps SET wish_approved = $2 WHERE id = $1 AND wish IS NOT NULL RETURNING id`; no row → 404.
- **Totals in one query**: `count(*) FILTER (WHERE attending)`, `coalesce(sum(guest_count) FILTER (WHERE attending AND side = 'bride'), 0)`, etc. `guest_count` is already 0 for non-attending rows.
- **CSV is built in the browser** from `GET /api/admin/rsvps` (it already returns every column), so there is no export endpoint. Prepend `\uFEFF`; quote every field; double inner quotes; prefix `'` to text cells starting with `= @ - +`, except the phone column.
- **Routing** is a path check in `main.tsx`, not a router. `vercel.json` rewrites only `/admin`, so `/api/*` and static assets are untouched; `vite dev` already serves `index.html` for `/admin`.
- **Phone swipe row** is native CSS scroll-snap (`overflow-x-auto snap-x snap-mandatory`, cards ~85% wide so the next one peeks). The row is a focusable `role="region"` with an `aria-label`; arrow keys call `scrollBy` one card width (`behavior: 'auto'` under reduced motion). No timers anywhere.
- **Desktop** uses CSS `columns-2 lg:columns-3` with `break-inside-avoid`; "Show more" adds six. One `useMediaQuery('(min-width: 768px)')` hook decides whether to slice to the visible count.
- **Wall states**: loading → three `surface-alt` skeletons with a soft shimmer (static under reduced motion); error → render nothing for the section; empty → "Be the first to leave a wish" linking `#rsvp`.

## Verification

**Commands:**
- `npm run test` -- expected: all tests pass, including the new handler and CSV tests.
- `npm run lint`, `npm run build`, `npx tsc -p tsconfig.api.json --noEmit` -- expected: no errors.
- `npm run db:migrate` -- expected: `admin_attempts` created; rerun is a no-op.
- `npm run check:secrets` -- expected: passes after the build.

**Manual checks (if no CLI):**
- 360 px: swipe row snaps, next card peeks, arrow keys move one card, nothing moves on its own; skeletons on a throttled load; empty state; section hidden when `/api/wishes` is stubbed to 500.
- 1280 px: masonry, six then "Show more", hover lift.
- `/admin`: logo + password only; "Wrong password"; totals, table, wish list, Export CSV in order; toggle rollback when `PATCH` is stubbed to 500; CSV opens in Excel and Google Sheets with Sinhala intact.
