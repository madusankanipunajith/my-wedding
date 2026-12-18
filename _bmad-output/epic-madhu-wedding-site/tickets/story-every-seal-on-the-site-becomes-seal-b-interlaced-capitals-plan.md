---
title: 'Every seal on the site becomes seal B, Interlaced capitals'
type: chore
ticket: '7'
created: '2026-12-18'
status: built
baseline_revision: '8a1b2ae7fe7f2a7ef2cab1d536879a309d2454f6'
route: oneshot
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - _bmad-output/epic-madhu-wedding-site/tickets/story-every-seal-on-the-site-becomes-seal-b-interlaced-capitals.md
  - docs/DESIGN.md
  - docs/design/seal-options.html
  - public/brand/seal-options/seal-b-honey.svg
  - scripts/build-brand.mjs
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** REQ-51; INV-4

**Problem:** The site's wax seal is still design C ("One M, one heart"); the owner chose design B ("Interlaced capitals").

**Approach:** Set `CHOSEN.seal = 'B'` in `scripts/build-brand.mjs`, then regenerate with `npm run brand` (writes `public/brand/seal-mm.svg` and the design pages) and `npm run photos` (copies the seal to `public/favicon.svg` and renders the 32/180/512 px icons). Every place that shows `seal-mm.svg` (intro gate, nav, ornaments, footer, muted music icon) follows with no component change. No SVG is edited by hand; seal sizes, positions, animations and every other brand asset stay as they are. Every requirement line in the story file is an acceptance criterion of this plan.

</frozen-after-approval>

## Implementation Notes

Oneshot: a one-line choice in the brand generator plus regenerated assets; no component code changes.

## Verification

**Commands:**
- `npm run brand`, then `npm run photos` -- expected: both succeed; `git diff --stat` shows only seal-derived files (seal-mm.svg, favicon.svg, icon PNGs, the design pages that embed the seal); `logo-madhu.svg` and `seal-options/` unchanged.
- Compare the `seal-monogram` path data of `public/brand/seal-mm.svg` with `public/brand/seal-options/seal-b-honey.svg` -- expected: identical.
- Search `public/` (excluding `brand/seal-options/`) and `dist/` for seal C's monogram path -- expected: not found.
- `npm run test`, `npm run lint`, `npm run build` -- expected: no failures.

## Review Triage Log

Pass 1 (quick): 1 finding.

- low · defer -- `docs/DESIGN.md` frontmatter `status:` still says "Seal C is in use" while the live seal is now B. Real (the file contradicts its own Assets table and Enhancements entry), but the fix edits the owner's design spec, so it is logged in `deferred-work.md`.
