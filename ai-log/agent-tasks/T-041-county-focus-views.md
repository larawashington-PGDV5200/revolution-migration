# T-041 County focus, title box, context views, county tabs

Written 2026-12-03 from Lara's review of T-040 (P-015). Orchestrator writes it. Approved by Lara 2026-12-03.

## Goal
Clicking a county becomes a focused view of that place (its journeys and its land ads); the left panel shrinks to a title
box on the map; Native land and Settlement become separate context views, not filters.

## Changes
**Map, county click**
1. Journeys not through the selected county go to opacity 0 and are not pickable (lines and stop dots).
2. The map flies in to fit the journeys through that county (outlier stops trimmed, so one far stop doesn't zoom it out).
3. One line colour: STOP_CLASSES step 4 (#9a431e) for every journey. Hovered / open veteran: darkest rust #5e220c, not black.
   Stop-count classes leave the legend, layers and county list.

**Left panel → title box**
4. Title always visible in its own box on the map (top left). Legend sits under it as a second box.
5. A county click hides the legend box; the title box stays. Closing the county brings the legend back.
6. Legend reorganised in two parts:
   - Veterans + Land ads: "Journeys" (one line swatch) and "Land for sale". Note: "Circles: where journeys end, sized by
     number of veterans."
   - A one-line lead-in ("Explore the wider historical context"), then two view buttons, Native land and Settlement.
     Each view hides journeys and ads and shows only its own layers; a second click returns to journeys.
     - Native land: cessions + reserves together, one toggle, both keys kept. Ramp flipped: darkest = 1784, lightest = 1840.
     - Settlement: county population only. Largest towns removed (layer, data load, legend, methodology, source).
7. Methodology opens upwards to fill the panel instead of pushing below the fold (same for Sources).

**County choropleth**
8. Log-spaced classes instead of the census classes, ramp stretched for the most contrast:
   < 1, 1–3, 3–10, 10–30, 30–100, 100+ people / sq mi (counties: 37, 101, 296, 511, 305, 26).
   Density runs 0 to 15,857 (New York); median 16, 99th percentile 182, so it is log-shaped: a square root still crushes
   the low end and an exponential scale makes it worse.
9. "No data" becomes its own legend swatch (blank paper with a border), not a sentence.

**County panel (right)**
10. Two tabs under the county name: Veterans (default) and Land ads.
11. Land ads tab: the ads whose county matches (245 of 255 ad places match a journey county directly). The 10 that don't
    (old counties such as Bute NC, Tryon NC, Kentucky Co. VA: 56 ads) go to the nearest journey county by centroid.
    The tab opens the existing ad gallery card. This replaces clicking ad circles under the journeys.
12. When a card is open on top, the county header shrinks to the name only (count line hidden, smaller type).
13. Widow's file tag removed (markup, CSS); the claim line already says it.

**Interaction pass**
14. Check panel scrolling and the map's re-fit as panels open and close left and right.

## Decisions (Lara, 2026-12-03)
- Other counties' end circles stay, faded and clickable, so you can jump county to county.
- A county no ad names shows the nearest ad place, labelled with its distance.
- Context views are context only: journeys, ads and the county click are off until you return to journeys.

## Files
`web/index.html`, `web/src/{config.js, main.js, panel.js, county.js, drawer.js, data.js, style.css,
layers/journeys.js, layers/native.js, layers/settlements.js}`, `web/README.md`.

## Done when
`npm run build` passes; headless load shows no console errors; Lara checks the click flows on the dev server.

## Why an agent
UI refinement of agent-written web code under the master-brief rule (as T-039, T-040).

## Result (2026-12-03)
Built by the orchestrator. `vite build` passes. Headless Chrome (1440 × 900), driven over the DevTools protocol: no console
errors; context views switch and return; Methodology fills the legend box and closes; a county click (Racine Co., WI) opens
the panel on Veterans and folds the legend; Land ads tab shows the nearest place (St. Clair Co., IL, 312 mi); an ad row opens
the gallery stacked, header shrinks to the name; header click goes back; closing the county brings the legend back; no page
scroll. Not checkable headless: the look of the fade and the fly-in, for Lara on the dev server.
`web/data/urban_places.json` is no longer loaded; left in place for Lara to delete or keep.
