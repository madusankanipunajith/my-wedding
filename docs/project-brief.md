# Project Brief — Madhusanka & Madhumadhavi Wedding Website

**Status:** Draft for approval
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
| 1 | Intro gate | Full-screen envelope / "Tap to open our invitation". The tap unlocks background music (browsers block autoplay) and plays the opening transition. |
| 2 | Hero | "Madhu" logo, couple's names, wedding date, live countdown (days / hours / minutes / seconds). |
| 3 | The couple | Bride and groom cards with photo and parents' names. |
| 4 | Our story | Timeline of milestones (how we met → proposal → wedding) with photos. |
| 5 | Wedding details | Date with a small calendar-week highlight, day schedule as a timeline (e.g. arrival, Poruwa, lunch, homecoming), venue with Google Maps link, "Add to calendar" button, dress code (optional). |
| 6 | Gallery | Optional couple photo grid. |
| 7 | RSVP | Form (see §4). Shows a deadline. |
| 8 | Wishes wall | Approved wishes, newest first, with animated cards. |
| 9 | Footer | Quick links, "© 2026 Madhusanka & Madhumadhavi", **"Designed and developed by Madhusanka Nipunajith"**. |
| 10 | Admin page (`/admin`) | Password-protected: view all RSVPs with totals, approve/hide wishes, export CSV. |

Persistent UI: floating mute/unmute music button, sticky minimal nav.

### Out of scope (v1)
Multi-language (Sinhala/Tamil), per-guest personalised links, email/SMS confirmations, paid custom domain, photo uploads by guests.

## 3. Logo concept — "Madhu"

"Madhu" (මධු) means *honey / sweetness* — the shared root of both names makes it the natural centrepiece.

- **Names (confirmed):** groom **Madhusanka**, bride **Madhumadhavi** (one word, lowercase second "m"). Both literally begin with "Madhu".
- **Primary mark:** a large "Madhu" in flowing script, with "sanka" and "Madhavi" set as small serif endings that branch from it, one above and one below, so the shared word reads as both names (Madhu‑sanka, Madhu‑Madhavi). The whole mark sits inside a fine ring or floral wreath.
- **Monogram (favicon / intro seal):** interlocked "M & M" inside a wax-seal circle.
- **Optional motif:** a subtle honey-drop or honeycomb line accent nodding to the meaning of "Madhu".
- **Deliverable:** hand-built SVG (scales cleanly, animatable — the logo can "draw itself" in the hero).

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
| Animation | Motion (Framer Motion): intro reveal, scroll-triggered fades/parallax, staggered cards, self-drawing SVG logo |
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
- [ ] Full names with surnames, if wanted on the couple cards
- [ ] Parents' names for both
- [ ] Our-story milestones (text + photos)
- [ ] Couple photos (hero, cards, gallery)
- [ ] Background music track
- [ ] Colour palette: to be chosen from the UX designer's visual options
