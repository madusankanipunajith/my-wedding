- source_plan: `_bmad-output/epic-madhu-wedding-site/tickets/story-guests-open-on-the-couple-s-photo-their-names-writing-in-and-plan.md`
  summary: Add the `honey-drip` and `honey-pulse` animation tokens to the front matter of `docs/DESIGN.md` so `src/index.css` mirrors it again.
  evidence: `src/index.css` says its tokens mirror DESIGN.md, but `--animate-honey-drip` (story 3) and `--animate-honey-pulse` (story 1) exist only in CSS; DESIGN.md is the owner's document.

- source_plan: `_bmad-output/epic-madhu-wedding-site/tickets/story-every-seal-on-the-site-becomes-seal-b-interlaced-capitals-plan.md`
  summary: docs/DESIGN.md frontmatter `status:` (line 4) still says "Seal C is in use"; it should name seal B, matching the Assets table and the 2026-12-18 Enhancements entry.
  evidence: Story 7 switched the live seal to B (CHOSEN.seal = 'B'); DESIGN.md now contradicts itself. Deferred because the fix edits the owner's design spec.
