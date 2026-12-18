# Walkthrough: story 6, phone wishes slideshow

Target: commit `7eca1d36f64541648df35a9de06633a0d2c3a05b` (story 6). Current block: **2**.

## [x] 1. Intent (accepted, unchanged)

From the story ticket ([story 6](../tickets/story-on-phones-the-wishes-row-glides-on-by-itself-pausable-with-t.md), Description, verbatim):

> Story 2's phone wishes row now auto-advances every 5 seconds, looping, and stops while touched, focused, off screen, paused or under reduced motion. The active card glows with a travelling gold edge, and progress dots below show and jump to each wish.

Phones only (< 768 px) and only with two or more wishes. Desktop masonry, loading, empty wall and a single wish behave as in story 2 (a single wish just gets the active look).

## [ ] 2. Broad strokes (in review)

A slideshow layer on top of story 2's native scroll-snap row. The row still scrolls natively; a hook decides *when* to scroll it and *which* card is active, and the component paints the result.

1. [slideshow.ts](../../../src/components/wishes/slideshow.ts): the rules as pure functions: dwell time, which card is nearest, loop, "should the countdown run".
2. [useWishSlideshow.ts:37](../../../src/components/wishes/useWishSlideshow.ts#L37): the hook: holds, the one timer, scroll-settle detection.
3. [WishesSection.tsx:94](../../../src/components/wishes/WishesSection.tsx#L94): `SwipeRow` applies the active/inactive look; `WishNav` ([:155](../../../src/components/wishes/WishesSection.tsx#L155)) draws dots and pause/play.
4. [index.css:119](../../../src/index.css#L119): the travelling light and pill-fill animations.

## [ ] 3. When the row moves (unvisited)

The countdown runs only when `isRunning` says nothing holds it: two or more wishes, no reduced motion, not paused, not touched, not keyboard-focused, at least half on screen, tab visible. One `setTimeout` restarts whenever `running`, the active card, or `cycle` changes; `cycle` goes up each time the countdown starts fresh (a hold ends, play is pressed, or a card settles while playing).

- Rules: [slideshow.ts:29](../../../src/components/wishes/slideshow.ts#L29) `startsFreshCountdown`, [slideshow.ts:34](../../../src/components/wishes/slideshow.ts#L34) `isRunning`.
- Fresh-countdown bump during render: [useWishSlideshow.ts:54](../../../src/components/wishes/useWishSlideshow.ts#L54).
- Touch hold (touch events, because native panning cancels pointer events): [useWishSlideshow.ts:84](../../../src/components/wishes/useWishSlideshow.ts#L84).
- Focus hold, keyboard focus only (`:focus-visible`): [useWishSlideshow.ts:115](../../../src/components/wishes/useWishSlideshow.ts#L115).
- Half on screen: [useWishSlideshow.ts:126](../../../src/components/wishes/useWishSlideshow.ts#L126). Hidden tab: [:133](../../../src/components/wishes/useWishSlideshow.ts#L133).
- The timer: [useWishSlideshow.ts:144](../../../src/components/wishes/useWishSlideshow.ts#L144).

## [ ] 4. Which card is active (unvisited)

Nothing sets the active card directly. Timer, dot, swipe and story 2's arrow keys all just scroll; 120 ms after scrolling stops, the card nearest the start edge becomes active. A dot tap on the card already at the start fires a synthetic scroll so it still settles.

- Settle listener: [useWishSlideshow.ts:69](../../../src/components/wishes/useWishSlideshow.ts#L69), using `nearestIndex` [slideshow.ts:15](../../../src/components/wishes/slideshow.ts#L15).
- Scroll to a card (smooth, or instant under reduced motion): [useWishSlideshow.ts:22](../../../src/components/wishes/useWishSlideshow.ts#L22).

## [ ] 5. What the guest sees (unvisited)

Every card carries `wish-light` (a hidden, paused border light); the active card adds the ring, glow, full size and `wish-light-on`, which fades the light in and lets it orbit. Under reduced motion the light is a still gradient border. The active dot is a pill whose fill is keyed on `cycle`, so it restarts empty, and it freezes while the countdown is held.

- Card classes: [WishesSection.tsx:85](../../../src/components/wishes/WishesSection.tsx#L85) and [:131](../../../src/components/wishes/WishesSection.tsx#L131); row padding for the glow: [:126](../../../src/components/wishes/WishesSection.tsx#L126).
- Light: [index.css:131](../../../src/index.css#L131), [index.css:167](../../../src/index.css#L167). Pill fill: [index.css:67](../../../src/index.css#L67).
- Dots and button: [WishesSection.tsx:158](../../../src/components/wishes/WishesSection.tsx#L158), [:176](../../../src/components/wishes/WishesSection.tsx#L176), [:188](../../../src/components/wishes/WishesSection.tsx#L188).

## [ ] 6. Tests (unvisited)

Node-only tests (no DOM): the pure rules, plus static HTML renders for labels, tabs and the single-wish case, plus `scrollToCard` with a fake row.

- [slideshow.test.ts](../../../src/components/wishes/slideshow.test.ts), [wishNav.test.ts](../../../src/components/wishes/wishNav.test.ts).

## [ ] 7. Periphery (unvisited)

- [Story 6 plan](../tickets/story-on-phones-the-wishes-row-glides-on-by-itself-pausable-with-t-plan.md): plan, implementation notes, review triage.


