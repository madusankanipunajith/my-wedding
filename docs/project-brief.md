# Project Brief — Madhusanka & Madhumadhavi Wedding Website

**Status:** Approved. Visual and motion detail lives in `docs/DESIGN.md`, which wins where the two differ.
**Owner:** Madhusanka Nipunajith
**References:** https://www.savethedate.lk/adithya&dileepa, https://invitation.zenova.services/wedding/vikum-yasuri/invite/hdsCGvi5nR8OmpmLHYWPA

## 1. Purpose

A single-page wedding invitation site that impresses guests, tells the couple's story, gives them every detail they need, and collects RSVPs and wishes — at zero running cost.

**Success looks like:**
- Guests open the link on their phone, tap once, and are greeted by music and a polished opening animation.
- Guests can RSVP in under a minute; the couple can see a reliable headcount at any time.
- Approved wishes appear on the site for everyone to read.
- Nothing costs money to run.

## 2. Scope

### In scope
| # | Section | Contents |
|---|---------|----------|
| 1 | Intro | Wax-seal gate, "Tap to begin". The tap unlocks background music (browsers block autoplay) and plays a short ballet film of the couple, then clouds roll in and part to reveal the site. The film plays on every visit so guests can watch it again; "Skip intro" is always available. |
| 2 | Hero | Full-screen couple photo with the couple's names written over it in script, "are getting married", wedding date, venue town, and a live countdown (days / hours / minutes / seconds). No logo. |
| 3 | The couple | One shared couple photo, with both names and their parents' names below it. |
| 4 | Our story | Timeline of milestones (how we met → proposal → wedding) with photos. |
| 5 | Wedding details | Date with a calendar-week strip where the wedding day sits inside a glowing, beating heart, day schedule as a timeline (e.g. arrival, Poruwa, lunch, homecoming), venue with Google Maps link, "Add to calendar" button, dress code (optional). |
| 6 | Gallery | Optional couple photo grid. |
| 7 | RSVP | Form (see §4). Shows a deadline. |
| 8 | Wishes wall | Approved wishes, newest first: on phones, a swipeable row of cards that also auto-advances every 5 seconds (pausable, stops while touched), with the visible wish highlighted and progress dots below; masonry columns with "Show more" on desktop. |
| 9 | Footer | Wax seal, quick links, "© 2026 Madhusanka & Madhumadhavi", **"Designed and developed by Madhusanka Nipunajith"**. |
| 10 | Admin page (`/admin`) | Password-protected: view all RSVPs with totals (families attending, total guests, and attending guests per side), approve/hide wishes, export CSV. Not linked from the public site; the couple bookmarks the URL. Five wrong passwords from one IP within 10 minutes lock that IP out for the rest of the window. |

Persistent UI: floating mute/unmute music button, sticky minimal nav.

### Out of scope (v1)
Multi-language (Sinhala/Tamil), per-guest personalised links, email/SMS confirmations, paid custom domain, photo uploads by guests.

## 3. Brand marks

"Madhu" (මධු) means *honey / sweetness*, the shared root of both names.

- **Names (confirmed):** groom **Madhusanka**, bride **Madhumadhavi** (one word, lowercase second "m"). Both literally begin with "Madhu".
- **Main mark: the wax seal** (`public/brand/seal-mm.svg`, design B "Interlaced capitals"): two capital M's woven together, one slightly raised, with a small heart where they meet, and "MADHUSANKA" / "MADHUMADHAVI" around the ring. Used on the intro gate, nav, footer, section ornaments and favicon. May be revisited once the couple's photos are available (alternatives in `public/brand/seal-options/`).
- **"Madhu" wordmark** (`public/brand/logo-madhu.svg`): kept for the admin page header only; not shown to guests.
- **Motif:** a single honey drop as the recurring ornament.

## 4. Data and RSVP

**RSVP fields:** full name*, phone*, attending (yes/no)*, number of guests* (1–N, only if attending), side (bride / groom)*, wish (optional).

**Table `rsvps`**
| Column | Type | Notes |
|---|---|---|
| id | serial PK | |
| full_name | text | required |
| phone | text, unique | normalised; re-submitting updates the existing RSVP (prevents duplicates) |
| attending | boolean | |
| guest_count | int | 0 when not attending |
| side | text | `bride` \| `groom` |
| wish | text, nullable | max ~500 chars |
| wish_approved | boolean | default `false` — wishes stay hidden until approved |
| created_at / updated_at | timestamptz | |

## 5. Technical approach (all free tier)

| Concern | Choice |
|---|---|
| Frontend | Existing Vite + React 19 + TypeScript project |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Animation | Motion (Framer Motion): intro film and cloud reveal, hero names writing in, scroll-triggered fades/parallax, staggered cards, beating heart on the date |
| Hosting | Vercel Hobby (non-commercial personal use) on `*.vercel.app` |
| Backend | Vercel Functions in `/api` (Node, TypeScript) |
| Database | Neon Postgres via Vercel Marketplace, `@neondatabase/serverless` driver; connection string only on the server |
| Admin auth | Single `ADMIN_PASSWORD` environment variable |
| Spam protection | Honeypot field, server-side validation, simple per-IP rate limit |

**API**
- `POST /api/rsvp` — submit an RSVP. The server upserts on phone (`INSERT ... ON CONFLICT (phone) DO UPDATE`): a first submission creates the row, a repeat submission overwrites it, latest wins. Returns `201 Created` or `200 OK` accordingly. POST is used because the guest never knows a row ID; a PUT/PATCH would need a resource URL such as `/api/rsvp/{phone}`, which puts the phone number in URLs and logs for no gain.
- `GET /api/wishes` — approved wishes only
- `GET /api/admin/rsvps` — all RSVPs + totals (admin)
- `PATCH /api/admin/wishes/:id` — approve / hide (admin)

**Database access and environment variables**
- **Provisioning (done):** Neon database `neon-cinereous-feather` is connected to the Vercel project `my-wedding` with the prefix `STORAGE_`, in Production, Preview and Development. The variable to use is **`STORAGE_DATABASE_URL`** (pooled; use it with `@neondatabase/serverless`). `STORAGE_DATABASE_URL_UNPOOLED` exists for migrations. Ignore the other `STORAGE_*` variables (Neon Auth, Data API, AI gateway); this project does not use them.
- **Credential:** the connection string *is* the credential (it contains the database user and password); there is no separate access token. It is read only by the `/api` functions via `process.env.STORAGE_DATABASE_URL`.
- **Never expose it to the browser:** no `VITE_` prefix on secrets (Vite ships every `VITE_*` variable to the client bundle), and never import it in `src/`.
- **Added manually** (Vercel → Settings → Environment Variables): `ADMIN_PASSWORD`.
- **Local development:** `npx vercel link`, then `npx vercel env pull .env.local` (gitignored via `*.local`), and run `npx vercel dev` so the `/api` functions run locally (plain `vite` serves only the frontend).
- **Viewing data:** Neon console (Vercel → Storage → the database → *Open in Neon*): *Tables* to browse and edit rows, *SQL Editor* for queries. Day-to-day RSVP review happens on `/admin`.
- **Schema:** a `db/schema.sql` file in the repo, run once in the Neon SQL Editor (or by a small `npm run db:migrate` script).

## 6. Non-functional requirements
- Mobile-first; most guests will open the link from WhatsApp.
- Respect `prefers-reduced-motion`; animations must not block content.
- Fast first load: compressed images (WebP), lazy-loaded gallery, music loaded after the tap.
- Open Graph image and title so the WhatsApp link preview looks beautiful.

## 7. Risks
| Risk | Mitigation |
|---|---|
| Autoplay blocked | Intro gate tap starts music; mute button always visible |
| Offensive / spam wishes | Approval required; honeypot + rate limit |
| Duplicate RSVPs | Unique phone, upsert |
| Music copyright on a public site | Use a licensed / royalty-free track or one you have rights to |
| Free-tier limits | Neon Free (checked Dec 2026): 1 GB storage and 100 CU-hours compute per project per month. ~300 RSVPs is well under 1 MB. Compute scales to zero after ~5 min idle and wakes automatically on the next request (sub-second delay), so there is no manual "resume" like Supabase's pause |
| Overwriting someone else's RSVP | Anyone who knows a guest's phone could resubmit for them; accepted for a wedding site, and every change is visible on `/admin` via `updated_at` |

## 8. Acceptance criteria
1. Site deploys to Vercel from the repo with no paid services.
2. Tapping the intro plays music and the opening animation; mute works everywhere.
3. Countdown is correct to the wedding date/time in Sri Lanka time (UTC+5:30).
4. Submitting an RSVP stores it in Neon; re-submitting with the same phone updates it.
5. A new wish is not visible publicly until approved on `/admin`.
6. `/admin` rejects wrong passwords and shows totals (attending families, total guests, by side).
7. Footer shows "Designed and developed by Madhusanka Nipunajith".
8. Works well on a 360px-wide phone and on desktop.

## 9. Content needed from the couple (placeholders until provided)
- [ ] Wedding date and time(s); RSVP deadline
- [ ] Venue name, address, Google Maps link
- [x] Names as they should appear: Madhusanka & Madhumadhavi
- [ ] Full names with surnames, if wanted in The Couple section
- [ ] Parents' names for both
- [ ] Our-story milestones (text + photos)
- [ ] Couple photos: hero (one tall and one wide crop), The Couple section, gallery. AI-generated placeholders are in use until then.
- [ ] Clear full-length photos of both of you, if the intro film and seal should be regenerated to resemble you
- [ ] Background music track (licensed or royalty-free). A generated copyright-free chime loop is used until then.
- [ ] Colour palette: to be chosen from the UX designer's visual options
