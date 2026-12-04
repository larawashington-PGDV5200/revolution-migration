# T-042 Thinner lines, consistent focus zoom, county borders, condensed legend

Written 2026-12-04 from Lara's review of T-041 (P-016); her list is the approval. Orchestrator writes it.

## Changes
**Map**
1. Thinner lines: base 0.75 px at alpha 64 (busy corridors no longer read opaque); county tier 1.5 px; open veteran 2.5 px.
2. A journey click folds the legend like a county click, and the journey is fitted to the whole free map area.
3. County zoom: one fit rule every time (first click was fitted with the legend's room still counted); fit the full extent
   of the county's journeys (no trimming, which cut some off).
4. 1840 county borders, thin, no fill, drawn once zoomed in (from `borders.topojson`, already loaded).
5. Choosing Settlement or Native land while zoomed in eases back out to the opening view.

**County panel**
6. Each veteran and land-ad row gets a chevron, so rows read as clickable.
7. Land ads: nearest place only within 100 miles; "No land ads for this county. The nearest is x miles away:"; beyond that,
   "No land ads within 100 miles of this county." Land ads tab in the ad blue.

**Legend and title**
8. Legend squares filled again when on (bug: the new floating-box class also matched the squares).
9. Journeys key: "one line per veteran".
10. Settlement first, then Native land. Each entry, while off: square, title, one-line description only; the key shows when
    its view is on. Descriptions above the key, same pattern for both: "County populations by 1840, showing people per
    square mile." / "Land ceded by Native nations to the United States, 1784–1840, showing the year of each treaty."
    Title "Settlement" (year dropped).
11. Title box: double rule all round. Description: "Mapping Revolutionary War veterans’ journeys as told from their pension
    declarations, revealing the westward expansion of the 19th-century."

**Tooltips**
12. Settlement and Native land tooltips: no dot separators; name, the main figure, then a small table of census years.

## Files
`web/index.html`, `web/src/{config.js, main.js, panel.js, county.js, style.css, layers/base.js, layers/journeys.js,
layers/native.js, layers/settlements.js}`.

## Done when
Build passes; headless run: no console errors, first and repeat county zooms equal; Lara checks on the dev server.

## Result (2026-12-04)
Build passes; headless Chrome on the dev server: no console errors.
Root cause of the uneven zoom: `onViewStateChange` clamped the view on every frame of a fly, and deck.gl cancels a
transition when the view state it sets is changed, so every fly stopped after its first frame (wherever it happened to
be). Now the clamp is skipped while a fly runs and the fly's destination is clamped up front. First and repeat clicks on
St. Joseph Co., MI now land on the same view (zoom 5.64; before: 5.02 and 5.01, target never reached).
Checked: legend squares coloured again; context keys hidden until their view is on; journey click folds the legend and fits
the journey; Settlement chosen while zoomed in eases back to the opening view; 100-mile land-ad cap message; chevrons on
every row; tooltips. A dev-only `window.__rx` hook (state, view, flyTo) stays for headless checks; it is not in the build.
