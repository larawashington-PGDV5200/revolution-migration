# T-026 Story v3: opening veteran shortlist + context layers (master brief)

Written 2026-12-02 (session with Lara). Execute in a new session as orchestrator; Lara approves this master
brief only and trusts the orchestrator to write, dispatch and log the sub-briefs (D-032). Agents never commit or push.

## Decisions (Lara, 2026-12-02)
- **Narrative v3** (replaces the beats in `docs/STORY.md`, which focused only on the pension files):
  1. One veteran's **birthplace** (county), zoomed in; a quote cropped from his pension scan.
  2. His **service**: line to his enlistment place if stated, else his served state line; service years + a service quote.
  3. His **move**: line to the next place; his reason for moving, quoted from the scan.
  4. A **land ad** for that place: cropped page image; highlight the marketing language. Ad date doesn't matter.
  5. **Zoom out**: every journey with 2+ stops drawn (Periscopic-style).
  6. **Native land cessions**, shaded by cession year (1784 → 1840; time as colour, no slider); reserves as points. Wording: shown together, not caused by.
  7. **Settlements**: county population growth (census) + major urban places (Gibson 1998, ≥ 2,500).
  8. **Explore**: flat map with toggles: journeys, ads, Native land, settlements.
- **Cut:** the outcome beat (rejected vs successful, awards); the exploded view stays parked (`v2-exploded` tag, `archive/`).
- **Shortlist criteria:** enlistment place relaxed (served state + service years instead): county/town birthplace, ≥ 1 move, every stop located, a reason-statement quote, a county-level land ad at a stop after birth. 58 candidates on 2026-12-02 (before T-025).
- **Handwriting:** use crops of the real scan; caption "from his declaration", not "in his hand" (clerks wrote most declarations). No handwriting fonts.
- **County population:** go: researcher checks Forstall (1996) first.

## Dependency
**T-025 is in flight** (A05 fixes → A08 → V01 rerun). Workstream A step 2 onward waits for T-025's Result. B, C, D can start at once.

## Workstreams (one sub-brief each, logged verbatim in `log/PROMPTS.md`; tasks/T-NNN files where they write code)

### A. Opening-veteran shortlist (data-analyst; orchestrator reads the files)
```text
Goal: Propose 3–5 opening veterans with quotes and image crops, for Lara to choose one.
Context: criteria above; data/processed/{residences,households,reasons}.parquet; data/interim/ads.parquet; web/data/veterans/*.json; docs/DATA.md.
Do: 1) after T-025 lands, rerun the filter (count before/after); 2) rank by number of stops, quote quality (reason statement length, not formulaic), ad count at the later stop, out-of-state ad bonus, scan legibility unknown; 3) for the top 10, read the declaration pages (transcription/OCR) and pull: birthplace line, service line, reason quote, any striking line; 4) for the top 5, fetch page images (pension `pageImageURL`) and find the quote's block via RevX_OCR_results block_level bbox (collection = pension; page numbers zero-indexed in bbox data, see DATA.md) and crop; 5) for each, pick 1–3 ads naming his later county, crop via the ad's `iiif_service` + `block_bbox`, and quote the selling language.
Don't: download raw datasets (query remotely, save only crops and a small table); edit notebooks; commit.
Output: docs/storyboard/shortlist/ (crops as PNG/JPG, NAID-named) + docs/storyboard/SHORTLIST.md (one section per veteran: stops, service years, quotes with page numbers, ad crops + quoted language, why he's interesting, caveats).
Report back: the 58 → n count after T-025, top 5 with one-line pitches, crop success rate, anything that blocks.
```

### B. County population source (researcher)
```text
Goal: Confirm a public, redistributable county population source for 1790/1800–1840.
Context: Forstall, Richard L. 1996. Population of States and Counties of the United States: 1790–1990 (US Census Bureau). NHGIS is out (no redistribution). Counties must join to Newberry AHCB counties (data/processed/places.parquet).
Do: find the machine-readable version (Census Bureau site or a reliable mirror); check licence (public domain?), coverage per census year, county naming vs historical counties, and how parent/child counties are handled; compare with one alternative (e.g., ICPSR 2896 terms).
Don't: download into data/raw; adopt any source without Lara's OK.
Output: research/R12-county-population.md (source, licence, coverage table, join plan, risks; Chicago author-date).
Report back: recommendation + the join risk in one line.
```

### C. Wording and facts (historian)
```text
Goal: Check the claims beats 6–7 and the opening veteran will make.
Context: docs/STORY.md (to be rewritten), research/R1, R4, R7, R10, R11; PLAN.md "Open for Lara's Native pass" items 5–6 (USFS dates one day early; area 492 attribute).
Do: 1) draft 2–3 sentences for beat 6 (cessions shaded by year; nation names as treaties name them; co-location not cause; what's missing); 2) settle the open Native checks above; 3) one sentence on who wrote pension declarations (clerk vs applicant; signatures and marks); 4) one sentence on urban places vs rural frontier settlement for beat 7.
Don't: write code or data files.
Output: research/R13-story-v3-wording.md, Chicago author-date.
Report back: the beat 6 text and any claim that can't be supported.
```

### D. Context layers back (coder; task file T-027)
```text
Goal: Restore Native cessions (shaded by year) and urban places as web data and toggleable layers in the flat map.
Context: archive/v2-exploded/web/data/{native_land.topojson,reservations.json,settlements.json}; rx-pipeline/notebooks/C01_native.ipynb, S01_settlements.ipynb; current web/ (T-024 Result in tasks/T-024-journeys-map.md).
Do: 1) export from C01/S01 outputs (or copy from the archive if unchanged) only what the layers need: cession polygons with cession year + nation as named, reserves as points, Gibson urban places (≥ 2,500) with census-year populations; drop post offices, pre-1784 zone and removal routes unless trivially kept; 2) add layers: cessions coloured by year on a sequential scale (legend 1784 → 1840), reserves as points, urban places as labelled points sized by 1840 population; 3) toggles in the panel; tooltips (nation, year; place, pop); 4) keep county-population layer as a stub for when B lands.
Don't: build story mode/Scrollama; change journeys/ads behaviour; add sources; commit.
Output: web/data files + web/src/layers/{native.js,settlements.js} + panel toggles; Result section in tasks/T-027.
Report back: counts per file, sizes, build passes, anything dropped.
```

### E. Story rewrite (orchestrator, after A–C report)
Rewrite `docs/STORY.md` for v3 (beats above, watchouts updated: handwriting caption, co-location, urban vs rural, one veteran ≠ typical), and update `docs/storyboard/STORYBOARD.md` + frames with the chosen veteran once Lara picks.

## Not in this task
Story mode build (Scrollama, camera fly-to, TripsLayer animation): next, after Lara picks the veteran and the frames are agreed.

## Done when
A–D report back; `SHORTLIST.md`, `R12`, `R13` exist; T-027 builds; STORY.md v3 drafted; Lara has 3–5 veterans to choose from.

## Retro still owed
PLAN.md rewrite; DECISIONS.md (scope reset 2026-12-02, A05 v2, journeys + context layers v3, outcome beat cut); A07 re-label for A05 v2.
