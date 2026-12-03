# T-039 Right-hand county panel, sidebar, view and deck.gl UX

Written 2026-12-03 from Lara's review of T-038 (P-013). Orchestrator writes it (as D-059).

## Goal
The map opens on the journeys; panels fill the screen and stack cleanly; clicking behaves predictably.

## Changes
- Opening view fits where 99% of stops are (BOUNDS −90.5…−67.5, 32.3…45.6); pan limit unchanged (LIMIT).
- "Hide legend" link → a hide-sidebar icon button; the sidebar slides out and a show button appears at the top left.
- Page scroll bug: panels parked off-screen made the page scrollable sideways; html/body no longer scroll, panel scroll is contained.
- Screen-fill layout: sidebar and right panels docked full height; widths follow the window (sidebar clamp 280–360 px, right 340–460 px).
- deck.gl UX: smooth wheel zoom, short drag inertia, FlyToInterpolator; a journey opened is always flown to the centre of the free map area.
- County panel moves to the right (`county.js`). A veteran or land-ad card stacks over it, below the full county header; the list underneath fades and blurs and can't be tabbed into; clicking the header ("Back to the list") closes the card.
- A click on open map closes every panel.
- Ad cards: "Click to see the whole ad" overlay removed. Legend: "1770–1810" moved into the land-ads note.
- End-circle click still keeps the journeys through that county and fades the rest (unchanged).

## Files
`web/index.html`, `web/src/{county.js (new), main.js, panel.js, drawer.js, config.js, style.css}`, `web/README.md`.

## Done when
`npm run build` passes; headless Chrome load shows no errors; Lara checks the click flows on the dev server.

## Result (2026-12-03)
Build passes; headless load: no errors, no page scroll; sidebar hide/show works. Map clicks could not be driven headless
(the committed version behaves the same in that test), so the county → veteran → back flow is for Lara to check.
