# T-037 Final web pass: county snap + UX/UI refinements

Written 2026-12-03 by the orchestrator after an audit of `web/` against the latest data. Decisions by Lara, same session.

## Goal
Make every journey stop, end circle and county list sit on the same county point, and refine the explore map's
legibility, legend and type before the story is built from the storyboard frames.

## Decisions (Lara, 2026-12-03)
1. **Snap + merge.** Every journey stop sits on its county's centre (`places.lat/lon`), not the town's. Stops in the
   same county in a row merge into one (the earlier stop's kind, year, snippet; the earlier town name, else the later).
   Veterans left with fewer than 2 counties drop out. The town name stays in the card text. Applied-from points snap too.
   Why: towns were drawn at the town (43% of stops) while circles and lists used the county centre; 492 town
   geocodes sat > 60 km from their own county (up to 518 km, same-named towns).
2. **UI scope:** legibility (2-stop colour and county-population ramp pass the dataviz ordinal check), legend (line
   colour = stops told; end-circle size key), polish and clean-up, type voice (serif headings).
3. **Look:** archival, National Geographic atlas. Keep the current paper colours and layout; small refinements only.
   References: NGM "Coastal Canines" (2015), *World Geo-Graphic Atlas* (Container Corporation of America 1953), *Fortune*
   US defence map (1940s).
4. **Freeze the map** to the drawn extent: no panning into the unrendered West.
5. **The orchestrator writes it** (exception to "Lara writes the viz code", as in D-059).

## Files
- `rx-pipeline/notebooks/V01_journeys.ipynb` §1.1 (rule), §1.4 applied points, markdown, assertions; rerun → `web/data/`.
- `rx-pipeline/scripts/W01_scans.py` rerun (pages cited by the merged cards) → `web/data/scans/`.
- `web/src/` (config, main, panel, data, layers/journeys, layers/settlements), `web/index.html`, `web/src/style.css`, `web/README.md`.
- Not touched: A05, A08, `docs/STORY.md`, storyboard (new numbers listed for Lara).

## Done when
- V01 runs top to bottom with nbconvert; assertions pass, including: every stop at its county centre, no two stops in a row in one county.
- No stop is drawn away from its end circle / county ring; `npm run build` passes.
- Ordinal checks (dataviz `validate_palette.js --ordinal`) pass for the stops ramp, or the reason is recorded.
- Lara reviews on the dev server (no screenshots).

## Why an agent
Mechanical from Lara's decisions; the orchestrator already holds the audit context.

## Result (2026-12-03, orchestrator)
**Data (V01 §1.1, §1.4, §1.5, assertions; reran with nbconvert `revx`, all pass; W01 rerun, 11,905/11,905 covered):**
| | before | T-037 |
|---|---|---|
| journeys / stops | 12,226 / 29,431 | **11,905 / 28,541** |
| 2 · 3 · 4 · 5+ | 8,654 · 2,583 · 696 · 293 | 8,511 · 2,451 · 665 · 278 |
| journeys starting at a birthplace | 9,385 | 9,137 |
| applied points with a born journey | 8,709 | 8,472 |
| reason files with a located journey | 530 | 529 |
| stops off their county's point | 12,755 | 0 |
Unchanged: applied points 47,041 (now on the county point), ads, last_residence circles (only `n_single_place` moved, 27,175 → 27,494). Burnham (54114332): still 9 stops.
**Web:** stops ramp `#d39468 #bf6a3a #9a431e #5e220c` (ordinal check: all pass), line alpha 80 → 96; county-population ramp re-stepped (ΔL passes; light end < 2:1 on purpose, ground layer); key: line colour + end-circle sizes (10 / 50 / 150); numbered markers merge a county told twice and widen to fit; map frozen to LIMIT (−100…−66.5, 24.9…48) with minZoom 0.4 below the opening fit; Caslon (titles, names, quotes) + Jost (spaced-caps labels), self-hosted via @fontsource; focus rings; faint paper grain over the map; dead `soon` code and per-journey filterRange calls removed. `npm run build` passes.
**Not done:** ad-gallery state-level entries (22) left in (needs a W02 remote rerun; may serve the story). Runtime console not checked (Chrome extension not connected).
**For Lara (not edited):** `docs/STORY.md` beat 5 and caveat 10 (12,226 → 11,905; 8,654 → 8,511; 293 → 278), `docs/storyboard/STORYBOARD.md` frame 5.
