# T-027 Context layers back: Native cessions + urban places in the flat map

Written 2026-12-02 by the orchestrator under master brief T-026 (workstream D; Lara approved the master brief, D-032).

## Brief
```text
Goal: Restore Native cessions (shaded by year) and urban places as web data and toggleable layers in the flat map.
Context: archive/v2-exploded/data/{native_land.topojson,reservations.json,settlements.json}; rx-pipeline/notebooks/C01_native.ipynb, S01_settlements.ipynb; current web/ (T-024 Result in tasks/T-024-journeys-map.md). Decisions in tasks/T-026-story-v3-master.md.
Do: 1) export from C01/S01 outputs (or copy from the archive if unchanged) only what the layers need: cession polygons with cession year + nation as named, reserves as points, Gibson urban places (≥ 2,500) with census-year populations; drop post offices, pre-1784 zone and removal routes unless trivially kept; 2) add layers: cessions coloured by year on a sequential scale (legend 1784 → 1840), reserves as points, urban places as labelled points sized by 1840 population; 3) toggles in the panel; tooltips (nation, year; place, pop); 4) keep county-population layer as a stub for when B lands.
Don't: build story mode/Scrollama; change journeys/ads behaviour; add sources; commit.
Output: web/data files + web/src/layers/{native.js,settlements.js} + panel toggles; Result section in tasks/T-027.
Report back: counts per file, sizes, build passes, anything dropped.
```

## Notes from the orchestrator
- The archive's data folder is `archive/v2-exploded/data/` (not `web/data`).
- T-025 is rerunning A05 → A08 → V01 in another session and rewrites the V01 outputs in `web/data/`. Don't edit V01 or its outputs. If an export notebook is needed, make a new one (`rx-pipeline/notebooks/V02_context.ipynb`), with print checks.
- Layers sit under journeys and ads; off by default in the explore map. Keep the warm-paper palette; the cession scale must not clash with the rust journey lines or the ad hue.
- Tooltip wording: nation names as the treaty names them; "ceded" + year. No causal wording.
- No screenshots: when done, give the run command and what to click.

## Done when
- New web data files exist, each with a count printed and size reported (aim < 1.5 MB each; simplify polygons if needed).
- Toggles show/hide cessions, reserves, urban places; tooltips work; legend for cession years.
- Journeys and ads behave as before.
- `npm run build` passes.

## Why an agent
Mechanical restore of layers built earlier (C01, S01, T-019) into the T-024 app.

## Result
2026-12-02, coder.

**Data.** New notebook `rx-pipeline/notebooks/V02_context.ipynb` reads the C01/S01 outputs in `archive/v2-exploded/data/` (C01 and S01 are unchanged since they wrote them) and writes 3 new files to `web/data/`. Assertions at the end check row counts, unique keys, no null keys, cession years within 1784–1840, valid arc indices and sizes under 1.5 MB. All pass.

| File | Rows | Size | Fields |
|---|---|---|---|
| `cessions.topojson` (object `cessions`) | 260 polygons (274 arcs) | 0.48 MB | royce, year, date, nation (as named, `SCHDTRB`) |
| `reserves.json` | 59 points | 0.01 MB | id, name, nation (as in source), kind, established, ended, start/end year, lon, lat |
| `urban_places.json` | 111 places | 0.02 MB | id, name, state, lon, lat, pop by census year, carried_1840, unverified |

No simplification was needed. The cession polygons keep C01's quantisation.

**Dropped.**
- Cessions: 177 ceded after 1840, 7 with no geometry, 2 with no cession year. Also 4 removal-destination polygons flagged `todo_no_assigned_date` (Royce 504, 417, 418, 430, west of Missouri): their 1832/1836 date may be the year the land was assigned to the nation, not the year it was ceded.
- Reserves: 7 of 66 have no coordinates.
- Everything else as briefed: post offices, the pre-1784 zone, its lines and the left-open areas, the 5 New York state-cession points, removal routes.

**Year used.** The cession year is C01's `cession_year`, the first treaty date for the area. For removal destinations C01 redated it to the later cession, so Miami 329/330 show 1840 and Winnebago 267 shows 1837. The USFS one-day-early check is still open with the historian (T-026 C).

**Web.**
- `src/layers/native.js`: cessions on a plum sequential ramp, light 1784 → dark 1840, translucent. Reserves are dark plum dots with a paper outline.
- `src/layers/settlements.js`: urban places as grey ink circles sized by √ of the last census listed (1840 for 100 places, 1830 for the 10 carried ones, 1820 for Raleigh), with labels thinned by population (CollisionFilterExtension). `countyPopLayers` is an empty stub.
- `config.js`: CESSION, RESERVE, URBAN, CONTEXT_TOGGLES.
- `data.js`: `loadContext()` loads the 3 files on the first toggle, so the opening load is unchanged.
- `main.js`: the context layers sit under the journeys and ads. Added tooltips.
- `panel.js`, `index.html`, `style.css`: a "Context" chip row (Native land ceded · Reserves · Towns ≥ 2,500 · County population, which is disabled as a stub) and a key that shows only the layers that are on, including the 1784–1840 year ramp. Source credits for the context layers are in "About the data". USFS is CC BY 4.0, so it needs the credit.
- Tooltips: cession = nation as named, "ceded YEAR", Royce area. Reserve = name, nation, established/ended. Town = name, state, last census population and the series.

**Tested.** I ran V02 top to bottom and the assertions pass. In Node, all 260 cession features decode from the TopoJSON with no broken rings, and the colour ramp spot-checks are right. `npm run build` passes, and `dist/data/` contains the 3 new files. I did not open the page in a browser (no screenshots), so how it looks still needs Lara's review on the dev server.

**Not touched:** V01 and its outputs, journeys and ads code, `web/README.md` (its file table does not list the 2 new layer files yet).

**See it:** `cd web && npm run dev`. All context layers are off at first. In the panel's Context row:
- "Native land ceded": shaded areas and the year key. Hover an area for the nation and the year.
- "Reserves": dots. Hover one for its dates.
- "Towns ≥ 2,500": labelled circles. Hover one for its populations.

Click a chip again to turn its layer off. Journeys and ads should behave as before, with the context layers drawn under them.

### Follow-up B-050a (2026-12-02, Lara's decisions)
- **Label:** the toggle, key, About-the-data credit and code comments now say "Towns 4,000+", not "≥ 2,500". The 1840 list is Gibson's top 100 (≥ 4,226), plus 10 places carried from 1830 (historian).
- **Circles:** town circles are now a solid ink fill with a paper edge, no transparency. They still draw under journeys and ads.
- **Tooltip:** the "Not in the 1840 list" note now shows for every place whose last census is not 1840. That is the 10 carried places plus Raleigh, NC, which is listed for 1820 only.
- **Caveat:** 11 places drawn under "4,000+" have a last listed population below 4,000. These are the 10 carried from 1830 (2,623–3,925) and Raleigh (2,674 in 1820). The tooltip explains them, but the label is not literally true for them.
- **Removal destinations:** the 4 removal-destination areas (Royce 504, 417, 418, 430) stay out. This is Lara's decision (2026-12-02).
- **Not changed:** V02's markdown still describes the source data as Gibson places ≥ 2,500 in some census, which is accurate for the file.
- **Tested:** `npm run build` passes.

### Follow-up B-050b (2026-12-02, Lara)
The towns toggle, key, About-the-data credit and code comments now say "Largest towns": Gibson (1998) 1840 top 100 + an earlier census for 11 places. The 11 places and their "Not in the 1840 list" tooltip note are unchanged. `npm run build` passes.
