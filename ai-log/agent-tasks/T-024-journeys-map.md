# T-024 Journeys map: rebuild the web viz as a flat map of veteran journeys

Written 2026-12-02 (session with Lara; she approved the direction and asked for this brief). Execute in a new session.

## Brief
```text
Goal: Replace the exploded six-layer stack with a flat map of veteran journeys (county grain) plus land ads, and a click-a-place → veteran card interaction.
Context: Data was re-extracted this session (A05 v2, A08 rerun); read "Decisions" and "Data" below, then web/src (deck.gl + Vite) and rx-pipeline/notebooks/V00_export.ipynb for the old export pattern.
Do: 1) archive the current app locally, 2) write V01_journeys export, 3) strip and rebuild web/ (steps below).
Don't: commit or push (Lara does); edit data/raw; add new data sources; add name search; build the state view; touch the Native/infrastructure research files (archive them, don't delete them from git yet: Lara decides in the retro).
Output: rx-pipeline/notebooks/V01_journeys.ipynb; web/data/{journeys_county.json, veterans.json, ads_counties.json, borders.topojson (keep)}; rebuilt web/src; archive/v2-exploded/ (git-ignored, runs with npm run dev).
Report back: counts per output file, screenshots of the default view, one county list open, one veteran card open; anything that didn't work; open questions.
```

## Decisions (Lara, 2026-12-02)
- **Story:** follow individual veterans' journeys from pension declarations. Veterans are not the population: never label anything "population".
- **Grain:** county view only for now: journeys whose every stop is at town or county level. **State view is saved for later** (it should eventually cover almost the whole dataset: state-level stops plus served state → applied-from state).
- **No timeline.** Everything at once; most moves have no year, so a journey is a **sequence**, not dated.
- **Cut:** exploded stack, decade slider, flows, Native land layers (L2, L5), infrastructure (L6), relief, post offices / settlements, $/acre, bounty land as a layer, death places, name search.
- **Lines:** one line per veteran, one curve per move, bending left of travel direction; thin, low opacity (no width encoding).
- **Number of stops:** colour by stops (light = 2 → darkest = 5+), many-stop journeys drawn on top; a dot at each stop; filter chips **All · 2 · 3 · 4 · 5+**.
- **Endpoint circles:** one per county, sized by veterans whose journey **ends** there (also the click target).
- **Ads:** county circles in a hue distinct from the rust lines; **filled = in-state** (land in the paper's own state), **hollow ring = out-of-state**; toggle in-state / out-of-state / both.
- **Click:** a county circle → side panel lists veterans who stopped there (sorted by stops; tag born / moved / ended here). Hover a name = highlight his journey, dim the rest; click = lock + veteran card.
- **Veteran card:** name, file type + claim result (S allowed / R rejected / W widow), served state, service years, each stop in order with kind, place, year if stated, and the declaration snippet + page number; reasons-for-moving quotes if any.
- **Featured veterans:** a short list (4–5) in the **side panel's empty state** (what the panel shows before anything is clicked), under a one-line intro. Candidates from this session (verify they're still fully located after A05 v2, swap if not; read their pages before featuring): 54272555 John Collyer (10 stops), 111745470 William Wilson (DE→PA→KY→IN, dated), 144342542 Barnabas Tobey (MA→ME, towns), 111534880 James Weekes (b. 1724).
- **Basemap (added 2026-12-02):** flat US land with state borders only; no rivers, lakes or Canada.
- **Claim result** as a filter: later, not in this task.

## Data (state after this session)
- `data/processed/residences.parquet`: A05 v2. Columns: NAID, seq, person, place_id, state, precision (town/county/state), kind (born, enlisted, married, removed_to, now_resides), date, pageNumber, snippet, method, **town, county, lat, lon** (lat/lon only for towns; county stops use `places.lat/lon`).
- `data/processed/households.parquet`: one row per file; now includes `service_start`, `service_end`. `claim_type` = S/W/R/BLWT; `served_state`; `reason_codes`.
- `data/processed/reasons.parquet`: A06 output; use `source = 'reason_statement'` only (declaration-near-move hits are unreliable, see DATA.md).
- `data/interim/ads.parquet`: one row per printing; use `is_run_first`. `place_id`/`state` = land named; `paper_place_id` = paper's place → in-state if the two states match. Skip `is_fallback` rows.
- Backups of the v1 outputs (scratchpad, may be gone): not needed.

**Journey rule (tested this session, 7,845 veterans, 18.7k stops; stops 2: 5,605 · 3: 1,644 · 4: 443 · 5–9: 153):**
1. `person == 'veteran'`, kind in born, enlisted, removed_to, now_resides (drop married and `method == 'most_frequent'`).
2. Coordinates: town lat/lon if precision = town, else the county's `places.lat/lon`.
3. Place key = town|state for towns, else place_id. Sort by seq; drop a stop equal to the previous one.
4. Keep veterans with ≥ 2 stops and every stop precision ≠ state.

## Steps
1. **Archive.** Copy `web/` (minus node_modules) to `archive/v2-exploded/`, add `archive/` to `.gitignore`, check `npm install && npm run dev` runs there. Lara will also tag the commit `v2-exploded`.
2. **V01_journeys export** (streamlined notebook, markdown only to describe source, grain, counts, caveats; assertion cell at the end):
   - `journeys_county.json`: per veteran `{NAID, stops: [[lon, lat, place_label, kind, year|null, snippet_idx], …]}` or a flat columnar form; keep it small (round coords to 3 dp).
   - `veterans.json`: card data keyed by NAID (name, claim_type, served_state, service_start/end, n_stops, per-stop snippet + page, reason quotes).
   - `ads_counties.json`: per county: lon, lat, label, n_in_state, n_out_state, papers.
   - Report file sizes; split veterans.json by first letter of NAID or lazy-load if > ~5 MB.
3. **Web.** Remove stack/camera-explode/frames/focus/timeline code and layers L1 (keep only plain state borders + water lines if cheap), L2, L5, L6. Rebuild L4 as journeys (PathLayer or ArcLayer with the bend; colour by stops; stop dots) and L3 as ads (in/out). Flat top-down view, pan/zoom. Side panel: empty state = intro + featured list; county click → list; hover/lock → highlight + card. Filters: stops chips, ads toggle. Keep the existing palette feel (rust lines on warm paper).
4. **Check** in the browser at desktop and narrow width: default view, a county list, a veteran card, filters. Screenshots for Lara.

## Done when
- `archive/v2-exploded/` runs locally and is git-ignored.
- V01 runs top to bottom; assertions pass; counts printed match the journey rule (± small changes).
- The new app shows journeys, endpoint circles, ads (in/out), stop filters, county → list → card, featured list; no timeline, no Native/infrastructure/post-office layers.
- `npm run build` succeeds (GitHub Pages workflow builds `web/`).
- **Addendum T-024a folded in (2026-12-02):** V01 also exports everything in `tasks/T-024a-story-data-addendum.md` (applied.json, outcome, has_born, stop index, reason themes, ads.json with year + scope, stop years, awards/acres, story_stats.json); counts printed vs its "Expected" column; journeys layer and filters shaped for TripsLayer / DataFilterExtension. No beats or animation yet.

## Why an agent
Mechanical rebuild of existing code and an export notebook, from decisions Lara made in this session.

## Caveats to carry onto the page (short)
- Pension files describe veterans who applied (mostly 1818–1850s), not the whole population.
- Stops come from regex on declaration text (A05 v2): about 90–95% right for born/enlisted, about 85% for moves (spot check, not yet re-labelled in A07).
- Order of moves = order told in the declaration; most moves have no year.
- Ads 1770–1810 mostly advertise land in the paper's own state; surviving papers skew to VA, PA, DC.

## Later (not this task; for the retro)
- State view (whole dataset), claim-result filter, reasons view.
- Re-label A07 for A05 v2; rewrite `docs/PLAN.md`; DECISIONS.md entries (scope reset, county grain, A05 v2, cuts); log this session in `log/PROMPTS.md`; decide whether to delete archived notebooks/tasks/research from git.
- A05 v2 known errors: misspellings → wrong state; army movements read as moves; foreign birthplaces skipped.

## Result (2026-12-02, agent; T-024 + addendum T-024a + basemap change)
**Changed**
- `archive/v2-exploded/`: copy of the old `web/` (no node_modules/dist); `archive/` added to `.gitignore`. `npm install && npm run build` pass there and `npm run dev` serves (checked with a short-lived server). It holds every file dropped from `web/data`.
- `rx-pipeline/notebooks/V01_journeys.ipynb` (new): runs top to bottom with `nbconvert --execute`; assertions pass. §1.1 journeys · §1.2 featured check · §1.3 ads · §1.4 story data (T-024a) · §1.5 export · §1.6 story stats + counts vs Expected · assertions.
- `web/`: rebuilt `index.html`, `src/{main,config,data,panel,style}.js|css`, `src/layers/{base,journeys,ads}.js`, `README.md`. Removed `camera, focus, frames, stack, ui` and `layers/L1–L6`. `npm run build` passes (dist 11 MB, almost all data).
- `web/data`: removed (they're in the archive; not `git rm`'d): ads_places, flows, nodes, paths.json + paths/, native_land, infrastructure, removal_routes, reservations, settlements, relief.png, relief_terrarium.png, relief_bounds, **water.topojson** (Lara: no rivers, lakes or Canada).

**Journey rule counts:** 7,825 veterans, 18,696 stops (2: 5,590 · 3: 1,640 · 4: 442 · 5+: 153), 862 counties. That's 20 fewer than the T-024 test (7,845) because I also dropped non-S/W/R/BLWT files (13 number_blank, 3 not_rev, 2 roll_header, 2 other), following DATA.md.

**Files (web/data)**
| File | Rows | Size |
|---|---|---|
| journeys_county.json | 7,825 journeys, 18,696 stops, 862 counties | 1.6 MB |
| veterans.json + veterans/0–9.json | 7,825 cards (5.5 MB in total, so split by the last digit of NAID; a card loads one part, ~0.55 MB) | 0.55 MB each |
| ads_counties.json | 255 counties: 5,011 in-state, 1,325 out-of-state (county-level ads only) | 0.07 MB |
| ads.json | 6,963 runs (5,303 in / 1,660 out; 627 state-level on the state centroid) | 0.19 MB |
| applied.json | 42,289 applied-from points | 1.5 MB |
| reasons_index.json | 4 themes, 1,630 files | 0.03 MB |
| story_stats.json | — | 2 KB |
| borders.topojson | kept | 3.0 MB |

**T-024a counts vs Expected**
| Measure | Expected | V01 |
|---|---|---|
| applied-from points | ~42,263 | 42,289 |
| has_born | 6,526 | 6,507 journeys start at a birthplace; 6,185 of them have an applied point |
| journeys 2 · 3 · 4 · 5+ | 5,605 · 1,644 · 443 · 153 | 5,590 · 1,640 · 442 · 153 (claim filter) |
| reason-statement files / with a journey | 1,638 / 279 | 1,630 / 278 (8 files have only pension_admin) |
| ads in / out | ~5,300 / ~1,660 | 5,303 / 1,660 |
| dated removals / ≤ 1810 | 5,890 / 4,199 | 5,890 / 4,199 |
| files with an award rate | 7,029 | 7,027 (4 hits parse to $0, skipped) |
| files with bounty acres | 3,068 | 3,068 |
| rejection by places 1 → 5+ | 13 → 19 → 22 → 23 → 25 % | 13.0 → 19.1 → 21.9 → 22.7 → 24.8 % |
| S median award | ≈ $80 (1,730 S files) | $80 (1,730); most common $96; IQR $36–105 (story says $40–120) |
| no readable declaration, % rejected | 44 % (STORY.md) | 39.1 % (15,329 S+R files with no veteran stop) |

**Featured** (all pass the rule; I read their stops and snippets): Adam Wisner 111753435, Adam Rickabaugh 144222899, Israel Clark 54226180, Stephen Kelley 196101173, Gideon Deming 54410312 (he has a reason quote). Swapped out: Collyer 54272555, Tobey 144342542 and Weekes 111534880 now have state-level stops under A05 v2; Wilson 111745470 passes, but his `enlisted` stop carries his birth year (1739).

**Web.** Flat top-down map (pan and zoom only) of US land with 1840 state borders. Journeys are drawn one curve per move, bending left, 1 px at low alpha, coloured by stops; a dot marks each stop. Endpoint circles are sized by journeys ending in each county; ads show as teal filled (in-state) or ring (out-of-state) circles. Chips: stops All · 2 · 3 · 4 · 5+; ads Both · In-state · Out-of-state · Off. Click a circle or a stop dot to open the county list; journeys not through that county dim. Hover a name or line to highlight it (ink, numbered stops). Click to lock it and open the card. Esc steps back. A narrow screen gets a bottom sheet. The story data shape (T-024a): journeys and stop dots filter on the GPU (DataFilterExtension: stops class, outcome, has_born, theme; `state.outcome/hasBorn/theme` have no UI yet). Each journey has `timestamps` (stop index along the path), ready for a TripsLayer. `loadStory()` loads applied/ads/reasons_index/story_stats on demand. `adRunsLayer` (scope × year filter) is written but not mounted. The card shows reason quotes with theme tags; award fields are exported but not shown (v0, unchecked).

**Tested:** nbconvert run + assertions. `npm run build` in web/ and archive/. A headless Chrome run on the built app (GPU) covered tooltip, county click → list, name → card, Esc twice, featured card with reason quote, all chips, ad tooltip, narrow layout; no console errors. No screenshots kept.

**Deviations / issues**
- deck.gl 9.4: the default tooltip sat under the cursor and swallowed clicks. Fixed by setting the tooltip to `pointer-events: none` with a 12 px offset.
- On software WebGL (no GPU), a pick takes ~3 s and clicks don't register. On a GPU it's ~20 ms.
- Where an endpoint circle covers an ad circle, the tooltip shows the endpoint.
- `package.json` still lists deps the new app doesn't import (`@deck.gl/geo-layers`, `mesh-layers`, `@math.gl/core`). I left them to avoid lockfile churn.

**Open questions**
1. **`nys_newyork` (New York County) is a sink:** A05 v2 resolves "said county / state of New York" to it. 656 `now_resides` rows; 144 journeys end there, and most snippets I read are elsewhere in NY. Fix it in A05, or drop those stops in V01?
2. Born stops sometimes carry the declaration year (e.g. 1832); cards show years as stated.
3. Stops from different pages interleave (summary page vs declaration), so some journeys zig-zag. Order = A05 `seq`.
4. Should the explore map count non-S/W/R/BLWT files (rule as tested = 7,845)?
5. STORY.md numbers to update: 44 % → 39 % for no readable declaration (my definition: no veteran stop); IQR $36–105 for S files, not $40–120.
