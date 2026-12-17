---
title: 'Guests RSVP and the couple''s headcount is stored'
type: feature
ticket: '1'
created: '2026-12-17'
status: built
baseline_revision: '5cdba121e698806588bcb943e1b0adcc827186d9'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-guests-rsvp-and-the-couple-s-headcount-is-stored.md
  - docs/DESIGN.md
  - docs/project-brief.md
  - docs/design/intro-mock.html
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-20, REQ-21, REQ-22, REQ-23, REQ-24, REQ-25, REQ-26, REQ-27, REQ-37, REQ-43, REQ-44; INV-1, INV-4, INV-5, INV-6; OKR-1, OKR-2

**Problem:** The repo is the Vite starter, so guests cannot RSVP and the couple has no headcount. Later stories also need a page shell, design system and API base to build on.

**Approach:** Replace the starter with a token-driven page shell holding an RSVP card, backed by a `POST /api/rsvp` Vercel Function that validates, rate-limits and upserts by normalised phone into Neon. Every requirement line in the story file is an acceptance criterion of this plan.

## Boundaries & Constraints

**Always:** INV-1 (the connection string and admin password are read only in `api/` and `scripts/`, never `VITE_`-prefixed, never imported from `src/`); INV-4 (colours, fonts, components and motion from `docs/DESIGN.md`); INV-5 (every control ≥ 48 px, including stepper buttons, though the mock uses 44 px); INV-6 (free plans only). Honour `prefers-reduced-motion` for every animation added.

**Never:** Wishes wall, `/admin`, `GET /api/wishes` (story 2); hero, logo, countdown (story 3); intro, music, music button (story 4); couple, story, details, gallery, nav, footer, OG tags, favicon (story 5). Their section slots exist empty. No ORM, no state library, no UI kit. No edits to `public/brand/` or `scripts/build-brand.mjs`.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| REQ-23 | New RSVP, attending | new phone, Yes, 3, bride, wish | 201; one row, guest_count 3, wish_approved false | — |
| REQ-23 | New RSVP, declining | new phone, No, count sent as 5 | 201; guest_count 0 | — |
| REQ-24 | Same guest, other format | "077 123 4567" then "+94 77 123 4567" | 200; one row; created_at kept; updated_at moves | — |
| REQ-44 | Wish changed | approved wish, new text | wish_approved false | — |
| REQ-44 | Wish same | approved wish, same text | wish_approved true | — |
| REQ-25 | Bad phone | "0771234", "+1234567", "abc" | 400 `{field:"phone"}`; no row | Form shows it beside phone |
| REQ-25 | Missing / long | side missing; wish 501 chars | 400 naming field; no row | Form shows it beside field |
| REQ-43 | Count out of range | Yes with 0 or 9 | 400 `{field:"guestCount"}`; no row | — |
| REQ-27 | Honeypot | `website` field filled | 201; no row; no attempt logged | — |
| REQ-27 | Flood | 6th request from one IP in 10 min | 429; no row | Form shows rate-limit text |
| REQ-26 | Network / 5xx | fetch rejects or 500 | Error above button; values kept | — |
| INV-1 | Built bundle | `dist/` | no secret value present | `npm run check:secrets` fails the run |

</frozen-after-approval>

## Code Map

- `src/App.tsx`, `src/App.css`, `src/assets/*` -- Vite starter; replace App, delete App.css and assets.
- `src/index.css` -- starter CSS; becomes Tailwind v4 entry with `@theme` tokens copied from `docs/DESIGN.md` front matter.
- `src/main.tsx` -- keep as is.
- `index.html` -- add Google Fonts (Great Vibes, Cormorant Garamond 500/600 + italic 500, Jost 400/500, `display=swap`), preconnect, preload of the two display fonts, `viewport-fit=cover`.
- `vite.config.ts` -- add `@tailwindcss/vite`; add Vitest `test` block.
- `docs/design/intro-mock.html` lines 148–161, 352–366 -- RSVP markup and CSS reference: labels "Full name", "Phone", "Will you attend?" ("Joyfully yes" / "Sadly no"), "Number of guests", "Guest of" (Bride / Groom), "A wish for us (optional)", button "Send RSVP", title "RSVP" / "Kindly reply by {date}".
- `.env.local` -- has `STORAGE_DATABASE_URL`, `STORAGE_DATABASE_URL_UNPOOLED`, `ADMIN_PASSWORD`; gitignored. `.vercel/` is linked to project `my-wedding`; `origin` is GitHub and `main` auto-deploys.
- `tsconfig.app.json` -- includes `src` only; API needs its own config.

## Tasks & Acceptance

**Execution:**
- [x] `package.json` -- add `tailwindcss`, `@tailwindcss/vite`, `motion`, `@neondatabase/serverless`; dev `vitest`; scripts `test`, `db:migrate` (`node --env-file=.env.local scripts/db-migrate.mjs`), `check:secrets`; rename package to `my-wedding`.
- [x] `src/index.css`, `index.html`, `vite.config.ts` -- design tokens, fonts, Tailwind and Vitest wiring.
- [x] `src/content.ts` -- one typed content object (names, `rsvpDeadline: string | null`, later-story fields as `null`) plus a `placeholder` helper returning "… to be announced".
- [x] `src/lib/rsvp.ts` -- shared pure rules: `normalizePhone`, `validateRsvp` returning `{ok, value} | {ok:false, field, message}`, limits (guests 1–8, wish 500, name 100). Imported by both form and API.
- [x] `db/schema.sql`, `scripts/db-migrate.mjs` -- `rsvps` table per brief §4 with `phone` unique; `rsvp_attempts(ip, at)` with index on `(ip, at)`; idempotent (`IF NOT EXISTS`); migrate script splits on `;` and runs with the unpooled URL.
- [x] `api/_lib/db.ts`, `api/_lib/rsvp-handler.ts`, `api/rsvp.ts` -- `handleRsvp(body, ip, deps)` with injected db for tests; `api/rsvp.ts` exports `POST(request: Request)` and wires the Neon driver with `STORAGE_DATABASE_URL`. Order: honeypot → rate limit (log attempt, count last 10 min) → validate → upsert.
- [x] `tsconfig.api.json`, `tsconfig.json` -- type-check `api/` and `src/lib/` under Node types.
- [x] `src/App.tsx`, `src/components/Section.tsx`, `src/components/rsvp/*` -- page shell with empty slots `top`, `couple`, `story`, `details`, `gallery`, `rsvp`, `wishes`, footer; section title pair component; RSVP card with chip radio groups, stepper, wish counter, sending/success/error states.
- [x] `src/lib/rsvp.test.ts`, `api/_lib/rsvp-handler.test.ts` -- unit tests for every I/O matrix row except INV-1 and REQ-26.
- [x] `scripts/check-secrets.mjs` -- read secret values from `.env.local`, fail if any appears in `dist/`.
- [x] Run `npm run db:migrate` against Neon. Do not commit or push: the commit, push to `main` and production smoke test happen at finalisation, after review.

**Acceptance Criteria:**
- Every requirement line in the story file's `## Requirements` holds on the deployed site.
- OKR-1: WHEN timed on a 360 px phone, the RSVP from section to thank-you shall take 60 seconds or less.
- OKR-2: WHEN checked after deploy, the Vercel and Neon billing pages shall show free plans with $0 due.

## Implementation Notes

- Handler tests run the real `db/schema.sql` and SQL in PGlite (`@electric-sql/pglite`, dev dependency only), so the upsert, `xmax = 0`, wish-approval rule and rate-limit window are tested against real Postgres rather than a fake.
- Extra small files: `src/lib/motion.ts` (Motion easing/duration tokens), `src/components/rsvp/{Field,ChipGroup,Stepper,HoneyDrops,RsvpForm,RsvpThanks,RsvpSection,submitRsvp,useShake,rsvpValues}`.
- `api/` imports use `.js` extensions (`moduleResolution: nodenext`) because the package is ESM and Vercel compiles each function file without bundling.
- `rsvpErrors` returns every failing field so the form can mark name and side together; `validateRsvp` returns the first, as planned.
- Switching attending to "Yes" restarts the stepper at 1 (REQ-21, read literally).
- Stepper ends use `aria-disabled`, not `disabled`, so keyboard focus is not lost at 1 or 8.
- Lifted buttons get a 4 px hit-area extension below them: without it, a mouse resting on the bottom edge made the 2 px hover lift flicker in and out of hover.
- A thank-you view has a "Change my reply" button that returns to the form with values kept.
- `npx vercel dev` fails on this Windows machine (EPERM creating symlinks in the Vercel CLI builder cache; needs Developer Mode or admin). The function was verified instead by calling the exported `POST` with real `Request`s against Neon, then deleting the test rows.

- Production smoke test (2026-12-17, `cd562a1` on https://my-wedding-brown-delta.vercel.app): page 200; new 201; same phone in another format 200 with one row, `created_at` kept; bad phone 400 naming `phone`; honeypot 201 with no row; two simultaneous submits for one phone left one row; 6th request from one IP 429 with no row. Test rows and attempts deleted afterwards. The `.js` import extensions in `api/` work in Vercel's runtime.

## Plan Change Log

## Review Triage Log

Pass 1 (quick): high 0, medium 2, low 4, false 0, maybe-false 0.

| Verdict | Route | Finding | Evidence |
| --- | --- | --- | --- |
| medium | patch | Lift/press buttons use `transition-[transform,…]` and `motion-reduce:transform-none`, but Tailwind v4 emits `translate`/`scale` | Built CSS shows `.hover\:-translate-y-0\.5:hover{…translate:…}` and `.motion-reduce\:transform-none{transform:none}`; lift jumps and survives reduced motion |
| medium | patch | `normalizePhone("+94 077 123 4567")` keeps `+940771234567`, a second row for one guest (REQ-24) | Local regex needs exactly 9 digits after `+94`; generic `+\d{8,15}` then accepts it |
| low | patch | Concurrency test runs sequentially on single-connection PGlite | PGlite serialises queries; the test proves sequential upsert only. Live concurrent check stays in finalisation |
| low | patch | `check-secrets` silently drops secrets under 8 chars; parser keeps trailing whitespace | `value.length >= 8` filter with no message; `(.*)\s*$` is greedy |
| low | patch | Font `preload` of the Google CSS URL is a no-op duplicate of the stylesheet link | Same URL loaded as stylesheet on the next line |
| low | patch | Stepper focus ring clipped ~1 px by `overflow-hidden` wrapper | Outline reaches 5 px; wrapper pads 4 px (`-mx-1 px-1 pt-1`) |

## Design Notes

- **Upsert is one statement**, so concurrent submits for one phone leave one row and the wish rule is atomic:

  ```sql
  INSERT INTO rsvps (full_name, phone, attending, guest_count, side, wish)
  VALUES ($1,$2,$3,$4,$5,$6)
  ON CONFLICT (phone) DO UPDATE SET
    full_name = EXCLUDED.full_name, attending = EXCLUDED.attending,
    guest_count = EXCLUDED.guest_count, side = EXCLUDED.side, wish = EXCLUDED.wish,
    wish_approved = CASE WHEN rsvps.wish IS NOT DISTINCT FROM EXCLUDED.wish
                         THEN rsvps.wish_approved ELSE false END,
    updated_at = now()
  RETURNING (xmax = 0) AS inserted;
  ```
- **Phone normalisation** strips spaces, dashes and brackets; `0` + 9 digits or `+94` + 9 digits → `+94XXXXXXXXX`; other `+` + 8–15 digits kept; anything else invalid. Empty wish after trim stores `NULL`.
- **Client IP** comes from `x-forwarded-for` (first entry), falling back to `x-real-ip`, then `"unknown"`.
- **Error body** is `{ error: string, field?: string }`; the form maps `field` to the input and shakes it.
- **Section slots** are plain `<section id>` elements so later stories replace one slot without touching the others.
- **Chips** are `role="radiogroup"` with roving `tabindex` and arrow keys, matching the mock's markup.

## Verification

**Commands:**
- `npm run test` -- expected: all RSVP rule and handler tests pass.
- `npm run lint` and `npm run build` -- expected: no errors.
- `npx tsc -p tsconfig.api.json --noEmit` -- expected: no errors.
- `npm run db:migrate` -- expected: `rsvps` and `rsvp_attempts` exist in Neon; rerun is a no-op.
- `npm run check:secrets` -- expected: passes after `npm run build`.
- `curl` POSTs against the production URL for new, update, bad phone, honeypot -- expected: 201, 200, 400, 201 with no row.

**Manual checks (if no CLI):**
- On a 360 px viewport: chips by keyboard, stepper 1–8, counter, shake, honey-drop sending state, success texts, offline error with values kept; one timed run under 60 s.
- Vercel and Neon billing pages show free plans.
