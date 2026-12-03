# T-028 County population: Forstall (1996) → 1840 density layer

Written 2026-12-02 by the orchestrator under master brief T-026 (workstream B follow-on). Lara adopted Forstall Part III and chose the "1840 density" display on 2026-12-02.

## Brief
```text
Goal: Add a county population layer to the flat map: 1840 counties shaded by people per square mile, with each county's 1790–1840 census series in the tooltip.
Context: research/R12-county-population.md (source, join plan, risks); data/raw/gis/newberry-ahcb-counties/; data/processed/places.parquet; T-027 Result (context layers, countyPopLayers stub in web/src/layers/settlements.js).
Do: 1) fetch Forstall Part III (.txt, Wayback 2013 capture per R12) into data/raw/census_forstall/ + a MANIFEST row; 2) new notebook rx-pipeline/notebooks/S02_county_pop.ipynb: parse 1790–1840 columns ("---" = null, never 0), join to AHCB counties on (state, normalised name) existing on census day, hand override table research/county_pop_overrides.csv, print match report per state; 3) 1840 county polygons from AHCB (as of 1840-06-01), area in an equal-area projection, density = pop 1840 / sq mi; flag counties whose borders changed 1790–1840 (split or gained/lost area); 4) export web/data/counties_1840.topojson (simplified, < 1.5 MB) with id, name, state, density, pop by year, changed flag; 5) fill the countyPopLayers stub: choropleth on a light sand → ochre sequential scale (classed, ~5 bins, legend in /sq mi), under every other layer; enable the "County population" toggle; tooltip = county, state, density, series 1790–1840, "borders changed" note where flagged; unmatched counties drawn hatched or blank with "no census match" in the tooltip.
Don't: re-allocate population across splits; edit V01 or its outputs; change journeys, ads, cessions or towns; add sources beyond Forstall; commit or push; screenshots.
Output: data/raw/census_forstall/ + MANIFEST row; S02_county_pop.ipynb; data/interim/county_pop.parquet (place_id, year, pop); research/county_pop_overrides.csv; web/data/counties_1840.topojson; layer + toggle; Result section here.
Report back: match rate before/after overrides (overall + worst 5 states), 1840 counties drawn vs matched, file size, density bin breaks, build passes, run command + what to click.
```

## Notes from the orchestrator
- Colours: cessions are plum, ads teal, journeys rust, towns solid ink. The sand/ochre ramp must stay lighter than all of them so it reads as ground.
- Density, not totals: county sizes vary widely. Never label it "veterans" or imply veterans made the density.
- Citation for About the data: Forstall, Richard L. 1996. *Population of States and Counties of the United States: 1790–1990.* Washington, DC: US Bureau of the Census. Boundaries: Newberry Library, Atlas of Historical County Boundaries.

## Done when
- S02 runs top to bottom; assertions: no null keys, pop ≥ 0 or null, every 1840 polygon has an area > 0, match rate printed.
- Toggle shows the choropleth + legend; tooltips work; other layers unchanged.
- `npm run build` passes.

## Why an agent
Mechanical parse, join and export following R12's plan, plus a layer into an existing stub.

## Result
2026-12-02, coder.

**Raw copy: blocked, Lara's step.** The permission rules deny writes to `data/raw/`, so I did not create `data/raw/census_forstall/` or add the MANIFEST row. S02 reads the local copy if it exists and otherwise reads the Wayback capture in memory, writing nothing to raw. The file is 693,930 bytes, sha256 `61fb2232b75e8f61…`; the full hash is printed in S02 §2.1. To keep a copy:
```sh
mkdir -p data/raw/census_forstall && curl -L -o data/raw/census_forstall/Population_PartIII.txt "https://web.archive.org/web/2013id_/http://www.census.gov/population/www/censusdata/Population_PartIII.txt"
```
MANIFEST row to add: `2026-12-02 (B-051): census_forstall/Population_PartIII.txt, Forstall (1996) Part III, Wayback capture 20120528221924 of census.gov; public domain US government publication. See research/R12-county-population.md.`

**Data.** New notebook `rx-pipeline/notebooks/S02_county_pop.ipynb`. It runs top to bottom with nbconvert on the revx kernel, and all assertions pass.
- Parse: 3,300 rows in 51 sections, of which 1,285 county rows have a 1790–1840 value (4,311 values). "---" is stored as null.
- Census unit only: SC districts and LA parishes. AHCB's overlapping SC counties and parishes and the Orleans counties are dropped, along with 4 Orleans lake areas. Texas, Indian Territory and Oregon are outside the census.
- Join: modern state (the AHCB ID prefix) plus normalised name. Then a former name from Forstall's notes (5 slots), then overrides (11 slots, 8 rows in `research/county_pop_overrides.csv`: DC total → Washington Co. DC 1810–40, Alexandria 1800, Michigan's 1810 civil districts, 2 Indiana New Purchase areas).
- `data/interim/county_pop.parquet`: 4,484 rows (place_id, year, pop), one per AHCB county per census day it existed, 4,278 with pop. 1840 sum 17,062,544. 98% of place_ids are in `places.parquet`.

**Match rate.** "County slots" means county × census day, without AHCB non-county areas.

| | before overrides | after |
|---|---|---|
| county slots 1790–1840 | 97.3% | 97.6% |
| all slots (incl. NCA) | 95.2% | 95.4% |
| 1840 counties | 96.4% | 96.5% |

Worst 5 states after overrides: MI 52.9% (49.0% before), DC 71.4% (0%), IA 81.8%, OH 93.4%, MO 95.0%. Most misses are counties that existed on paper but were not yet enumerated, e.g. Michigan's 1840 northern counties and Iowa/Missouri counties attached to others. Those are correct nulls. 37 Forstall values (0.9%) are not placed:
- SC 1790, which is reported by counties inside the districts (not summed)
- the DC subdivisions (their total is placed)
- timing: Perry PA 1820, Monroe MS 1820 and St. Croix WI 1840, which AHCB dates after census day
- a few with no AHCB unit: MI 1800, Sevier TN 1790, AR 1810, Walton NC 1810, LA 1810 Attakapas

**1840 layer.** `web/data/counties_1840.topojson` is 0.84 MB with 1,352 polygons, of which 1,276 are matched and 76 have no match (29 of those are non-county areas). Polygons are the AHCB versions on 1840-06-01, clipped to the 1840 land in `borders.topojson`. Area is measured in EPSG:5070. Shapes are coverage-simplified (0.01°), so neighbours share edges with no slivers. Properties: id, name, type, state (as of 1840), area, density, pop by year, changed, matched; `meta.breaks`.
- **Changed flag:** 640 counties. AHCB area differs by 1 sq mi or more between versions from the county's first census to 1840.
- **Bins (people per sq mi):** under 2 / 2–6 / 6–18 / 18–45 / 45–90 / 90+. These are the census's own 19th-century classes. That makes 6 bins, not ~5. Counties per bin: 87 / 195 / 397 / 439 / 126 / 32. Density runs from under 0.1 (Hillsborough FL) to 15,857 (New York County).

**Web.**
- `layers/settlements.js`: `countyPopLayers` is filled in. It draws an opaque classed sand → ochre fill under every other layer, with state lines redrawn on top. Counties with no census match are blank paper.
- Tooltip: county + type, state, density, people and area, the 1790–1840 series, and a "borders changed" note where flagged. Unmatched counties show "No census match for 1840".
- `config.js`: `COUNTY_POP`; the toggle is enabled.
- `data.js`: `loadCountyPop()` loads the file on the first toggle.
- `main.js`: layer order and tooltip.
- `panel.js` + `style.css`: classed key in /sq mi.
- `index.html`: Forstall + AHCB credit in About the data.
- Journeys, ads, cessions and towns are unchanged, apart from the B-050b relabel in T-027.

**Tested.** S02 assertions pass: no null or duplicate keys, pop ≥ 0 or null, every override placed, every 1840 polygon has area > 0, density only where matched, arcs valid, < 1.5 MB. All 1,352 features decode with topojson-client (2,747 rings, 0 broken). `npm run build` passes, and `dist/data/` has the file. Not opened in a browser.

**See it:** `cd web && npm run dev`. In Context, click "County population": the counties fill and the key shows the 6 classes plus "no census match". Hover a county for its density and series; try Suffolk MA or Pitt NC for the "borders changed" note, and northern Michigan for the no-match ones. Click the chip again to turn it off.
