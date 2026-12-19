---
name: Madhu
description: Single-page wedding invitation for Madhusanka & Madhumadhavi — warm, romantic, honey-sweet, mobile-first.
status: Approved — Honey & blush. Seal B ("Interlaced capitals") is in use (the intro clip may be revisited once the couple supplies photos).
colors:
  surface: '#FFF8EE'
  surface-alt: '#F8EAD8'
  ink: '#3D2B1F'
  ink-muted: '#6F5A4B'
  primary: '#7A4E1D'
  on-primary: '#FFF8EE'
  accent: '#D4A24C'
  accent-ink: '#8F6420'
  highlight: '#C98B8B'
  highlight-soft: '#F4DEDA'
  border: '#EEDCC4'
  wax: '#B5706F'
  wax-dark: '#7E4646'
  wax-light: '#D49896'
  seal-letter: '#FCEBD6'
  error: '#A33A2B'
  success: '#4F6B3A'
typography:
  script-xl:
    fontFamily: Great Vibes
    fontSize: clamp(56px, 12vw, 104px)
    fontWeight: '400'
    lineHeight: '1'
  script-section:
    fontFamily: Great Vibes
    fontSize: clamp(40px, 8vw, 60px)
    fontWeight: '400'
    lineHeight: '1'
  display-lg:
    fontFamily: Cormorant Garamond
    fontSize: clamp(30px, 6vw, 44px)
    fontWeight: '500'
    lineHeight: '1.15'
  display-md:
    fontFamily: Cormorant Garamond
    fontSize: clamp(24px, 4.5vw, 30px)
    fontWeight: '500'
    lineHeight: '1.25'
  quote:
    fontFamily: Cormorant Garamond
    fontSize: 18px
    fontWeight: '500'
    lineHeight: '1.5'
  body:
    fontFamily: Jost
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.7'
  label-caps:
    fontFamily: Jost
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: 0.28em
  countdown-digit:
    fontFamily: Cormorant Garamond
    fontSize: clamp(28px, 7vw, 44px)
    fontWeight: '500'
    lineHeight: '1'
rounded:
  sm: 6px
  md: 10px
  lg: 16px
  xl: 24px
  full: 9999px
spacing:
  unit: 8px
  margin-mobile: 20px
  margin-desktop: 64px
  section-gap-mobile: 96px
  section-gap-desktop: 144px
  content-max: 1080px
  text-max: 640px
motion:
  ease-out-soft: cubic-bezier(0.22, 1, 0.36, 1)
  ease-in-out-silk: cubic-bezier(0.65, 0, 0.35, 1)
  duration-fast: 200ms
  duration-base: 700ms
  duration-slow: 1100ms
  stagger: 80ms
  reveal-distance: 24px
  honey-pulse: 1s ease-in-out-silk, infinite (submit button's sending drops)
  honey-drip: 2.2s ease-in-out-silk, infinite (hero scroll cue)
components:
  button-primary:
    background: '{colors.primary}'
    color: '{colors.on-primary}'
    rounded: '{rounded.full}'
    typography: '{typography.label-caps}'
    minHeight: 48px
    paddingX: 28px
  button-ghost:
    background: transparent
    color: '{colors.primary}'
    border: 1px solid {colors.accent}
    rounded: '{rounded.full}'
    typography: '{typography.label-caps}'
    minHeight: 48px
  card:
    background: '{colors.surface}'
    border: 1px solid {colors.border}
    rounded: '{rounded.lg}'
    shadow: 0 18px 40px rgba(122, 78, 29, 0.08)
  countdown-tile:
    background: '{colors.surface}'
    border: 1px solid {colors.border}
    rounded: '{rounded.md}'
    digit: '{typography.countdown-digit}'
    label: '{typography.label-caps}'
  wish-card:
    background: '{colors.surface}'
    borderLeft: 3px solid {colors.accent}
    rounded: '{rounded.lg}'
    text: '{typography.quote}'
  input:
    background: transparent
    border-bottom: 1px solid {colors.border}
    border-bottom-focus: 2px solid {colors.primary}
    label: '{typography.label-caps}'
    minHeight: 48px
  music-button:
    size: 48px
    background: '{colors.surface}'
    color: '{colors.primary}'
    border: 1px solid {colors.accent}
    rounded: '{rounded.full}'
---

# DESIGN.md — Madhu wedding site

**Read with:** `docs/project-brief.md` (scope, data, API). This file owns look, feel and motion.

## Assets

| File | Use |
|---|---|
| `public/brand/logo-madhu.svg` | "Madhu" wordmark. Admin header only; not used on the public pages. |
| `docs/design/mock-assets/hero-tall.jpg`, `hero-wide.jpg`, `couple.jpg` | Placeholder couple photos (AI-generated, matching the film couple). Move to `public/photos/` as WebP in the build; replaced by the couple's real photos later. |
| `public/brand/seal-mm.svg` | Wax seal (design B, "Interlaced capitals"; see Enhancements). The site's mark: intro gate, nav, footer, favicon (export 32/180/512 px PNGs), section ornaments. |
| `public/brand/seal-options/` | Alternatives A–E in all palettes, kept for the later revisit. |
| `docs/design/intro-mock.html` | Clickable prototype of the intro and every section; the motion reference. |
| `docs/design/colour-directions.html`, `seal-options.html` | Decision records. |
| `scripts/build-brand.mjs` | Regenerates every asset from the font outlines (`npm run brand`). The chosen direction and seal are set in its `CHOSEN` constant; edit colours there, never by hand in the SVGs. |

Fonts: Great Vibes (script), Cormorant Garamond (headings and quotes, italic for quotes), Jost (body and labels).

**Logo SVG anatomy** (class names are the animation hooks): `.logo-script` (the "Madhu" outline, one path), `.logo-fork` (two gold hairlines, stroke only), `.logo-drop` (honey drop at the fork), `.logo-ending-groom` ("SANKA"), `.logo-ending-bride` ("MADHAVI"). Seal: `.seal-wax`, `.seal-well`, `.seal-ring-text`, `.seal-monogram`. The logo no longer animates (admin header only), so a plain `<img>` is fine; inline the seal as a React component wherever it animates (intro gate, ornaments).

## Brand & Style

A printed wedding invitation brought to life. Calm, airy and romantic, with one moment of theatre (the ballet film and cloud reveal) and quiet, confident motion afterwards. The brand idea is **"Madhu" — honey, sweetness, a shared beginning**: both names start with the same word, the logo (admin only) makes that word its centre, and a single honey drop is the recurring ornament. The hero leads with the couple themselves: their photo and their full names. Never cute or cartoonish: no bees, no hexagon patterns, no emoji.

## Colors

- **surface / surface-alt** — cream paper and a warmer band colour; sections alternate between them so the scroll has rhythm.
- **ink** — all body text. **ink-muted** — captions, labels, parents' names.
- **primary** — the hero names, the logo, headings, primary buttons, countdown digits. The strongest colour on the page; keep it to roughly 10% of any screen.
- **accent** — gold for hairlines, the honey drop, dividers, button outlines, the timeline spine. Decorative only: it fails text contrast. Use **accent-ink** whenever gold text is needed (script section titles, kicker labels).
- **highlight / highlight-soft** — blush: selected states, the "attending" chip, the active wish's glow and the calendar heart. Never for text. (The photo hero has no blush glow.)
- **wax trio + seal-letter** — the seal only.
- **error / success** — form feedback only.

All text pairs meet WCAG AA (checked by the generator: ink 12.7:1, primary 6.8:1, accent-ink 5.0:1, on-primary on primary 6.8:1).

## Typography

- **Great Vibes** is reserved for: the hero names, the logo, section titles ("Our Story", "Wedding Details", "Wishes"), and the intro (the names on the gate, "Two hearts, one dance"). Never for paragraphs, buttons or numbers.
- Every section title is a pair: a script word in `accent-ink` above a `display-md` subtitle in `primary` (e.g. *Our Story* / "Two names, one beginning").
- `label-caps` for kickers, countdown units, form labels and buttons.
- Body copy stays within `text-max` (640px) and is centred only in short blocks (three lines or fewer); longer copy is left-aligned.
- Load fonts from Google Fonts with `display=swap`, preloading Great Vibes and the display font only.

## Layout & Spacing

Mobile-first at 360–430px, single column, `margin-mobile` gutters, `section-gap-mobile` between sections. From 768px, two-column layouts appear where noted; content is capped at `content-max`.

| # | Section | Mobile | Desktop (≥ 768px) |
|---|---|---|---|
| 0 | **Intro** | Gate: seal + names + "Tap to begin", centred on `surface`. Then the full-screen ballet film and the cloud reveal (see Motion). | Film centred at full height with feathered edges on a warm gradient. |
| 1 | **Hero** | Full-bleed couple photo panel, 88svh (min 520px), tall crop (`hero-tall`, 9:16). **Top, over the sky:** kicker "Together with their families" (`label-caps`, `accent-ink`), then the names in Great Vibes on three lines ("Madhusanka" / "&" / "Madhumadhavi", `clamp(50px, 13.5vw, 84px)`, `primary`, ampersand 0.62em in `accent-ink`). **Bottom band:** "are getting married", date (`display-md`), venue town. A cream fade at the top (0.8 → 0 over 46%) and a cream fade at the bottom (from 62%) keep text readable without covering faces; text also gets a soft cream `text-shadow`. Countdown tiles overlap the photo's bottom edge by 36px, then the scroll cue (a 1px × 46px gold line with a honey drop dripping down it). No logo, glow or parallax in the hero. Until the couple supplies the date: "Date to be announced" and four tiles showing a dash; until the venue is known: "Venue to be announced". | Wide crop (`hero-wide`, 16:9) via `<picture>` at aspect ≥ 1:1; names on one line with the "&" between, at `clamp(40px, 7.8vw, 84px)` so they fit screens narrower than ~1000px. |
| 2 | **The couple** | One shared couple photo in the arch shape (`min(86vw, 440px)`, 3:4, `object-position: 50% 25%`, soft warm shadow) with the clip-path uncover reveal. Below it, stacked: "Madhusanka" + "Beloved son of …", the seal ornament, "Madhumadhavi" + "Beloved daughter of …". | From 640px the two names sit side by side with the seal between them, under the photo. |
| 3 | **Our story** | Vertical timeline: gold spine on the left, milestone dots, each milestone = date label, title, two lines, optional photo. | Spine centred, milestones alternate left and right. |
| 4 | **Wedding details** | Calendar-week strip with the wedding day inside a glowing, beating heart → schedule timeline (time in `accent-ink`, event in `ink`) → venue card with "Open in Google Maps" + "Add to calendar" buttons → dress code line. | Calendar + schedule left, venue card with an embedded interactive Google Map right (free, no API key, loaded only when the section nears the screen). |
| 5 | **Gallery** *(optional)* | Two-column grid, alternating tall and square tiles; tap opens a full-screen swipeable lightbox. | Three columns. |
| 6 | **RSVP** | Card on `surface-alt`. Deadline in the kicker. Fields: name, phone, attending (two large toggle chips), guest count (− / + stepper, shown only when attending), side (two chips), wish (textarea, 500-char counter). Full-width primary button. | Card max 560px, centred. |
| 7 | **Wishes wall** | One horizontal swipe row, newest first: native CSS scroll-snap (`snap-x snap-mandatory`), each card 85% wide so the next one peeks in, settling with one card at the start edge. The row is a focusable region (`aria-label` "Wishes from our guests, swipe or use the arrow keys to see more"); Left/Right arrows move one card (instant under reduced motion). It also **auto-advances every 5s** (looping to the first card) with the safeguards in Motion → Wishes slider. Below the row: one dot per wish plus a 48px pause/play button. With a single wish: one card in the active style, no auto-advance, no dots, no button. The whole row rises in once (standard reveal). | From 768px: masonry, two columns (three from `lg`), six wishes, then "Show more" adds six and hides when all are shown; cards stagger in and lift on hover. |
| 8 | **Footer** | Wax seal (76px, soft drop shadow), quick links, "© 2026 Madhusanka & Madhumadhavi", "Designed and developed by Madhusanka Nipunajith" in `ink-muted`. | Same, single row for links. |
| — | **Persistent** | Music button bottom-right (48px, safe-area aware). Nav: hidden at top; after the hero a slim bar slides in with the seal monogram + section links in a horizontal scroll. | Nav links fully visible. |
| — | **/admin** | Plain and functional with the same tokens: password field → totals (families attending, total guests, bride side, groom side) → RSVP table → wishes list with Approve / Hide toggles → "Export CSV". No decorative motion. Not linked from the public site; the couple bookmarks the URL. | Table full width. |

## Elevation & Depth

Paper, not glass. One shadow (`components.card.shadow`), warm-tinted and very soft; wish cards lift slightly on hover (desktop only). The seal gets a soft drop shadow so it feels like real wax. No blur or glassmorphism.

## Shapes

Soft and invitation-like: `lg` for cards, `full` for buttons, chips and the music button, `md` for countdown tiles and inputs. Photos use an **arch mask** (rounded top `border-radius: 999px 999px 16px 16px`) as the signature photo shape; gallery tiles use `md`.

## Motion

Library: Motion (`motion/react`). Animate only `transform`, `opacity`, `clip-path` and SVG stroke properties. At most one continuous animation on screen at a time. Named exception: the wishes slider's travelling light and its progress-dot fill run together.

### Ballet film intro (about 7.5s, every visit)

**Reference implementation:** `docs/design/intro-mock.html` (source `scripts/templates/intro-mock.html`). Port its timings and cloud positions into Motion; behaviour must match.

**Assets:** `docs/design/mock-assets/ballet-pirouette.mp4` (6s, 9:16, muted), `ballet-poster.jpg` (first frame), `cloud-1..3.png`. Move them to `public/intro/` in the build. The current clip is a 400×736 draft with AI-generated dancers; it will be regenerated at 1080p (possibly from the couple's photos). Code must not assume its length: read `video.duration`.

1. **Gate (idle):** full-screen `surface`; seal (`seal-mm.svg`, max 190px) breathing (scale 1 → 1.03, 2.4s loop); couple's names in Great Vibes; "♪ Tap to begin" in `label-caps` pulsing. The whole block is one button, `aria-label="Open the invitation"`; Enter and Space work. Preload the video (`preload="auto"`) while idle.
2. **Tap (0ms):** call `video.play()` and start the music **inside the tap handler** (iOS requires it); music fades 0 → 0.6 over 2s. Seal presses (scale 0.92, 140ms), then lifts and fades (scale 1.25, opacity 0, 380ms) with the names and tap label.
3. **Film (≈500ms):** the film layer fades up over 900ms. "Two hearts, one dance" (Great Vibes) + "Our wedding invitation" (`label-caps`) rise in at the top over a cream top-fade, then fade out at ≈3s as the pirouette starts. "Skip intro" appears bottom-right.
   - Phone (aspect ≤ 9:16): video `object-fit: cover`, full screen.
   - Wider screens: video full height, centred, left/right edges feathered with a mask into a warm radial gradient (`#FCEEDB → #F0D9C2 → #E4C6AB`).
4. **Clouds (when 1.4s of video remain, during the embrace):** 11 cloud images roll in from all sides to cover the screen (1200ms, 40ms stagger, `ease-out-soft`); the film blurs and fades under them; a cream fog rises to full at the end of the roll-in.
5. **Reveal:** the intro background turns transparent (the site is already rendered underneath), clouds part outwards and scale up while fading (1500ms, `ease-in-out-silk`), the fog clears, and the hero reveal starts 450ms into the part. The overlay unmounts when the clouds finish.

**Fallbacks:** if `play()` rejects or the video errors, skip straight to the clouds. If audio fails, the intro continues and the music button is hidden. Skip → 400ms fade of the whole overlay, then the hero reveal plays.

**Every visit:** the film plays on every visit so guests can watch it again; "Skip intro" is always available. Nothing about past visits is stored.

**Music:** a soft, copyright-free placeholder chime loop in `public/audio/` plays until the couple supplies a licensed track; the file is named in the content file so the swap happens in one place. It fades 0 → 0.6 over 2s and loops.

The page content is already rendered behind the overlay, so nothing waits on the animation.

### Hero reveal (about 3.5s)
1. **Photo settles:** the couple photo scales 1.12 → 1 over 7s (`ease-out-soft`), a slow Ken Burns push-out.
2. **Names write in:** "Madhusanka" is revealed left to right with `clip-path: inset(-30% 100% -30% -10%)` → `inset(-30% -10% -30% -10%)` plus blur 4px → 0, 1.4s `ease-in-out-silk`, starting at 300ms (the negative insets keep Great Vibes swashes from being clipped).
3. **Ampersand:** at 1.5s, opacity 0 → 1 and scale 0.6 → 1 with a soft overshoot (600ms).
4. **"Madhumadhavi"** writes in the same way at 1.8s over 1.5s.
5. "Together with their families" is visible from the start; "are getting married", date, venue and countdown rise in from 3.1s (standard reveal, stagger 90ms).

### Scroll reveals
- **Standard reveal** (all text blocks, cards): opacity 0 → 1, y `reveal-distance` → 0, `duration-base`, `ease-out-soft`. Triggers when 20% of the element is in view, plays once. Children stagger by `stagger`.
- **Section titles:** the script word fades in with letter-spacing 0.08em → 0 over 900ms; the subtitle follows 150ms later.
- **Photos:** `clip-path: inset(100% 0 0 0)` → `inset(0)` with an inner scale 1.08 → 1 over `duration-slow`, like a photo being uncovered.
- **Story timeline:** the gold spine is a `scaleY` tied to the section's scroll progress (it grows as you scroll); each milestone dot pops in (scale 0 → 1, spring) when the spine reaches it, and its card slides from ±40px on the x axis.
- **Calendar heart:** a 58px heart (24×24 viewBox path, stroke `highlight` 1.3, fill `highlight-soft`) sits behind the wedding day, whose number turns `primary` and semibold. On reveal the outline draws itself (dashoffset, 1.1s `ease-in-out-silk`, 300ms delay), the fill fades to 0.9 (800ms, at 1.2s), then from 1.6s it beats in a loop: a double "lub-dub" pulse (scale 1 → 1.12 → 1 → 1.07 → 1 over 1.6s) with a matching blush-and-gold glow (`drop-shadow` 3px → 10px + 18px). Reduced motion: drawn and filled, no beat.
- **Parallax** (desktop only): section ornaments move at 0.15× scroll speed. The photo hero has no parallax.
- **Countdown:** each digit change rolls vertically (old digit up and out, new digit up and in, 400ms).

### Wishes slider (phones, < 768px)
Reference: the wishes section of `docs/design/intro-mock.html`.
- **Auto-advance:** after a card has been at the start edge for 5s, the row smooth-scrolls to the next one; after the last it returns to the first. A fresh 5s countdown starts whenever a card settles, whether it arrived by timer, swipe, dot or key (unless paused).
- **Safeguards (WCAG 2.2.2):** the countdown stops while a finger, pointer or keyboard focus is on the row and starts a fresh 5s when it leaves (the pill empties); the dots and button sit outside the row region so using them never holds it; it runs only while at least half the row is on screen and the tab is visible; a pause/play button (`aria-pressed`, label "Pause the wishes slideshow" / "Play the wishes slideshow") stops it until pressed again; under reduced motion it never auto-advances and the button is hidden.
- **Active card highlight:** the card at the start edge is the active one: full opacity, scale 1, a soft gold ring and blush glow (`0 0 0 1px` accent at 35% + `0 14px 34px` blush at 28%), and a light that travels around its edge: a 2px conic-gradient border (transparent → accent → blush → transparent) rotating once every 3.2s, masked to the border, with a faint gold `drop-shadow`. Inactive cards sit at opacity 0.62 and scale 0.96; all three properties transition over 500ms `ease-out-soft`. Reduced motion: a static gold-to-blush border, no rotation.
- **Dots:** 9px outlined circles (accent border), each inside a 48px-tall tap target that jumps to its wish (instantly under reduced motion). Wishes already passed are filled at 35% accent. The current dot widens to a 28px pill whose gold fill grows left to right over the 5s countdown (paused while the slider is held or paused; full and still when auto-advance is off). `role="tablist"`, each dot `role="tab"` with "Wish n of N" and `aria-selected`.
- Desktop (≥ 768px) is unchanged: masonry with "Show more", no auto-advance, no dots.

### Interaction states
- **Buttons:** hover lifts by 2px plus shadow (desktop); press scales to 0.97.
- **Inputs:** a focus underline grows from the centre (scaleX 0 → 1, 250ms).
- **Attending toggle:** the selected chip fills with `highlight-soft`; the guest-count stepper expands open with an animated height (300ms) when "Yes" is picked and collapses on "No".
- **Submitting:** the button text swaps to three pulsing honey drops; the button stays the same width.
- **Success:** the card crossfades to a thank-you state: a gold check draws itself, then "Thank you, {first name}!" plus "We can't wait to celebrate with you" (or "You'll be missed — thank you for letting us know" when not attending). Six to eight small petals drift up and fade (one-off, 1.5s).
- **Error:** the field shakes (x ±4px, 3 cycles, 300ms) with an inline message in `error`. A network failure shows "Couldn't send — please try again" above the button, and the entered values are kept.
- **Music button:** while playing, three small bars animate like an equaliser; when muted, the seal monogram shows with a slash. `aria-pressed` reflects the state.
- **Nav:** hides when scrolling down and slides back in when scrolling up (250ms).

### Reduced motion (`prefers-reduced-motion: reduce`)
The tap goes straight to a 400ms crossfade into the site (no film, no clouds); the hero photo and names appear without the zoom or write-in; reveals become opacity only (no movement); parallax, petals, spine growth and digit rolls are off. The music still requires the tap.

## Components

- **Countdown tile** — `countdown-tile` tokens; four tiles in one row on a 360px screen (each tile at least 64px wide). After the wedding time it is replaced with "Today is the day" (on the day) or "Just married" (afterwards).
- **Wish card** — the quote in `quote` italic, the name in `label-caps` `ink-muted`, a gold left rule. **Empty state:** "Be the first to leave a wish" plus a link to the RSVP form. **Loading:** three skeleton cards in `surface-alt` with a soft shimmer (in a row on phones, a three-column grid on desktop). **Error:** hide the section quietly rather than showing a broken wall.
- **Chip toggle** (attending, side) — 48px tall, `full` radius, `border`; the selected chip gets `highlight-soft` fill and a `primary` border. They are radio groups underneath, for keyboard and screen readers.
- **Schedule item** — time (`label-caps`, `accent-ink`) · gold dot on a hairline · event name (`display-md` small) · optional one-line note.
- **Venue card** — `card`; name, address, two buttons ("Open in Google Maps", "Add to calendar" — downloads an `.ics` file, with a Google Calendar link as a fallback).
- **Seal ornament** — a 56px seal between sections and between the couple's names; it rotates in from −8° with a scale spring when revealed.

## Do's and Don'ts

- **Do** keep hero text in the photo's sky and bottom band; never place text over the couple's faces.
- **Do** keep every tap target at least 48px tall and the music button clear of iOS safe areas.
- **Do** compress photos to WebP (hero ≤ 200KB, others ≤ 120KB) with blurred placeholders.
- **Do** use the couple's real content; placeholders read "Date to be announced", never lorem ipsum.
- **Don't** use gold (`accent`) or blush (`highlight`) for text.
- **Don't** put Great Vibes on anything under 32px, or on numbers.
- **Don't** autoplay music or animate anything before the intro tap except the idle seal.
- **Don't** add extra decorative motifs (bees, hearts, confetti cannons, sparkles). The honey drop is the only ornament. Exceptions: the small heart where the seal's two M's meet, the beating heart around the wedding day in the calendar, and the footer butterflies (see Enhancements).
- **Don't** let any animation block reading: content must be readable within 300ms of entering view.

## Enhancements

Dated additions after the first release. Each one overrides anything earlier in this file that it contradicts. Add new ones at the end.

### 2026-12-18 · Seal B, "Interlaced capitals"
The site's seal changes from C to B: two capital M's woven together, one slightly raised, with a small heart where they meet, in the same round wax with "MADHUSANKA" / "MADHUMADHAVI" around the ring. Set `CHOSEN.seal = 'B'` in `scripts/build-brand.mjs`, run `npm run brand`, then `npm run photos` to refresh the favicons. Everything that uses `seal-mm.svg` follows: intro gate, nav, section ornaments, footer, favicon and the muted music icon.

### 2026-12-18 · Butterflies land on the footer seal
Two small butterflies (wings a `wax-light` → `highlight-soft` gradient, body and antennae `accent-ink`, about 22px and 18px wingspan) wait off-screen. When at least half of the footer is in view for the first time, they flutter in from the left and the right on gentle curving paths (2.4s and 2.8s, `ease-in-out-silk`, wings beating about every 180ms), land on the seal's top edge, fold their wings over 400ms and rest. Once per page load: they stay resting and never fly again, so nothing loops. Decorative only (`aria-hidden`). Reduced motion: they are already resting on the seal, with no flight. Named exception to the "no extra decorative motifs" rule.

### 2026-12-18 · A honey drop on each section title
When a section title reveals (The Couple, Our Story, Wedding Details, Gallery, RSVP, Wishes), a single gold honey drop (`accent`, the logo's drop shape, 7 × 9px) forms under the subtitle 300ms after it appears, swells, drips 24px down and fades (1.2s, `ease-in-out-silk`). It drips again, 300ms after the title comes back into view, each time the guest scrolls back to it; the title's own reveal still plays once. Decorative only. Reduced motion: no drop. This replaces the idea of a bee: bees stay off-brand.

### 2026-12-19 · Curtain gate
The intro gate becomes a pair of velvet curtain panels that meet in the middle: vertical folds shading between `wax-dark`, `wax` and `wax-light`, with a thin `accent` gold trim down each inner edge (drawn in CSS or SVG, no image; no blur or glass). Centred over them: seal B (max 150px, breathing as before), "You're invited" (`label-caps`), the names in Great Vibes, "Request the honour of your presence" (Cormorant italic), all in `seal-letter` cream; then an "Open invitation" pill button (min 48px tall, `surface` fill, `accent` border, `primary` `label-caps` label, focused on load) and "Tap to begin" (`label-caps`, pulsing). The button and a tap anywhere on the curtains both open the intro. **Opening:** music and film start inside the tap as before; the gate content fades out (300ms) and the panels slide apart to the screen edges over 1.4s (`ease-in-out-silk`), narrowing as they gather, while the ballet film fades up behind; "Skip intro" appears as they start to part. The film, clouds and hero hand-over then continue unchanged (a film failure parts onto the clouds). Replaces the seal press-and-lift. Reduced motion: the curtains never move; the existing 400ms crossfade into the site. No personal greeting (per-guest links stay a non-goal).

### 2026-12-19 · Butterflies: 3D wings and a slow landing
Updates "Butterflies land on the footer seal". Each wing hinges at the body and swings up and down with perspective (`rotateY` about the body line) instead of squashing flat; about every 180ms in flight. The flights take 4.5s (left) and 5s (right), slowing smoothly as they near the seal; each butterfly then hovers just above its spot for 0.8s with slower beats (about every 360ms) and settles onto the seal's top edge over 0.4s. On touch-down the wings fold upright over 800ms; 1.2s later they open and close once over 700ms, then stay still. Colours, sizes, trigger, once-per-visit, reduced motion and `aria-hidden` are unchanged. Nothing loops.