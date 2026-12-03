# T-040 Line weight tiers, county header as back, scrolling

Written 2026-12-03 from Lara's review of T-039 (P-014). Orchestrator writes it.

## Changes
- "Back to the list" link removed; under a card the county header is the way back (click, or Enter when focused).
- Three line tiers, each heavier tier with a paper keyline (`TIERS`, `KEYLINE` in config.js): base 1 px; journeys through the
  selected county 2 px in their stop colour, opaque, keyline 1.25 px a side, drawn above the base lines and ad circles;
  hovered / open veteran 3 px ink, keyline 1.75 px a side, numbered stops ringed with the same keyline. The county tier fades
  to 45% while a veteran is hovered or open, so it sits a tier below.
- Scrolling: one scroll area per panel, contained, stable scrollbar gutter, thin scrollbar; the county list no longer redraws
  the map for rows passing under the pointer while it scrolls (hover paused during scroll, one redraw per frame); wheel zoom
  back to the deck.gl default (the smoothed zoom lagged).

## Files
`web/index.html`, `web/src/{config.js, layers/journeys.js, main.js, county.js, style.css}`.

## Result (2026-12-03)
Build passes; headless load clean. Click and scroll feel for Lara to check.
