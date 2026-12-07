# T-038 UI clean-up: legend as layer switch, type rules, cards

Written 2026-12-03 from Lara's review of T-037 (P-012). Orchestrator writes it (as D-059, D-065).

## Goal
A cleaner explore page: a structured legend that is also the layer switch, one type hierarchy with explicit rules, and
simpler veteran and land-ad cards.

## Decisions (Lara, 2026-12-03)
- Type: title not in caps; subtitle not italic; italic only for quotes transcribed from the files; caps, bold and sizes defined.
- Legend: no "Off" chips (click an entry again to turn it off); no stops filter (the count of places depends on how much a declaration says); keys in their own sections; end-circle sizes stated, not drawn; Native land and settlement as separate sections; panel can be hidden.
- No in-state / out-of-state filter. "How to use" text removed; the intro line sits under the subtitle.
- About → Methodology and Sources, with Native land and settlement sources.
- Viewer: no Zoom / Fit button. Card: claim and served on their own lines, no stop count, no dot separators, lighter quotes.
- Ad card: no highlights; no "up to 6" in the heading; method, in/out-of-state context and the per-paper counts in "About these ads".
- Map: no sideways slide at the opening zoom.

## Orchestrator call (for Lara to confirm)
Ad circles merged into one per county (all ads). Out-of-state ads are 1,325 of 6,336 county-level ads, and are mostly
Maryland land in DC and Alexandria papers (Prince George's 108, Montgomery 81 …), a cross-river local market, not a migration
signal. Context kept in the Methodology and each ad card.

## Files
`web/index.html`, `web/src/{style.css, panel.js, drawer.js, viewer.js, main.js, config.js, layers/ads.js, layers/native.js, layers/settlements.js}`, `web/README.md`, `web/package.json` (EB Garamond in, Libre Caslon Text out).

## Done when
`npm run build` passes; the page loads with no console errors (headless Chrome); Lara reviews on the dev server.

## Why an agent
Lara's call; the orchestrator holds the T-037 context.

## Result (2026-12-03)
Done as above. Build passes; headless load shows no errors. Click flows (cards, viewer) not run headless: Lara to check.
Open: Chicago sets titles of works in italics; the Sources list follows the italics rule instead (titles roman). Lara to confirm.
