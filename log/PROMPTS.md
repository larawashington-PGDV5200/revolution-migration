# Prompts

## Agent briefs
Each brief is drafted by the orchestrator, approved by Lara, then sent verbatim.
Format: `B-NNN · agent · status · output`.

### B-001 R1 treaties table 1763–1840 · historian (run as general-purpose) · 2026-11-03
**Status:** sent before the approval rule existed; output reviewed by Lara: ☒
**Output:** `research/R1-treaties.md`, `research/treaties_R1.csv` (47 rows)
**Note:** the first try failed because the session was started outside the project folder, so the `historian` agent didn't load.
```text
Act as a careful historian. Verify every claim, cite in Chicago author-date, and say "unverified" where sources disagree or are missing. Don't write any files and don't run any code. Use web search/fetch only.

Context: a Parsons data-viz project, Revolution Crossroads. It looks at Revolutionary War veterans migrating west, and focuses on how Native land was ceded and then sold or granted to veterans.

Build a table of **land-cession treaties and agreements between Native nations and colonial, state or US governments, 1763–1840, east of the Mississippi**.
- Include major state-level purchases:
  - New York's 1788–89 treaties with the Onondaga, Cayuga and Oneida (the Military Tract)
  - Phelps–Gorham 1788
  - Big Tree 1797
  - Pennsylvania's 1784 Fort Stanwix "New Purchase"
  - Transylvania / Sycamore Shoals 1775
- Also include the policy anchors: Proclamation of 1763, Land Ordinance 1785, Northwest Ordinance 1787, Indian Removal Act 1830.

Return the table as **CSV in a fenced code block** with these columns:
`id,name,date_signed,place,native_parties,colonial_or_us_party,royce_cession_numbers,present_day_area,preceding_conflict,land_opened_to,source`
- **date_signed:** ISO YYYY-MM-DD where known; otherwise YYYY-MM or YYYY.
- **royce_cession_numbers:** from Charles C. Royce, *Indian Land Cessions in the United States* (1899), semicolon-separated. Leave blank if unsure, and never invent one.
- **preceding_conflict:** the war or campaign the treaty followed, e.g. "Fallen Timbers 1794" for Greenville.
- **land_opened_to:** e.g. "Virginia Military District bounty warrants", "NY Military Tract veterans", "general sale"; blank if unknown.
- **source:** a short Chicago author-date cite plus a stable URL. Prefer:
  - Kappler, *Indian Affairs: Laws and Treaties* vol. 2 (OSU)
  - NARA Ratified Indian Treaties
  - LoC American State Papers, Indian Affairs
  - Royce 1899 at LoC

After the CSV, give:
1. the rows marked unverified, and why;
2. the 5–8 treaties most relevant to where veterans actually moved, one line each on why. The top flows are CT/MA→NY, VA→KY, NC→TN, VA→TN, PA/NJ→OH.
```

### B-002 R2 GIS layers: source + download · general-purpose · 2026-11-03
**Status:** sent before the approval rule existed; output reviewed by Lara: ☒
**Output:** `research/R2-gis-sources.md`; downloads in `data/raw/gis/` (paths moved from `~/rx-data/` to `data/`)
```text
Goal: find and download the map layers for a historical map (1763–1840, eastern US) of Native land cessions and period state/territory boundaries. It's for a Parsons data-viz project on Revolutionary War veterans moving west onto ceded Native land. The final viz is JavaScript (D3 or MapLibre), so GeoJSON in WGS84 is the target format eventually. Today, just source and download raw files. Do not convert yet.

Find, verify the licence/terms of, and download if openly available:
1. **Royce land-cession polygons**, with treaty dates and Royce numbers. Candidates:
   - Claudio Saunt's "Invasion of America" data
   - the USDA Forest Service "Indian Land Cessions" / Tribal Connections layer
   - any Esri/ArcGIS Hub open dataset
   - academic repositories
   Report which one has dates and Royce IDs as attributes.
2. **Historical state/territory boundaries by date**: Newberry Library *Atlas of Historical County Boundaries* (state-level and county shapefiles), and/or NHGIS state/county boundaries for 1790, 1800, 1810, 1820, 1830, 1840. NHGIS needs an account: if so, don't sign up, just report the steps.
3. Optional: a georeferenced period base map (David Rumsey Map Collection or LoC Geography & Map, ca. 1784–1816), as a link only. Don't download large rasters.
4. Note Native Land Digital's API/terms (reference only; it's contemporary and approximate).

Rules:
- Save downloads to `~/rx-data/raw/gis/<source-name>/`. Create the folders. Each source goes in its own new empty folder.
- Treat downloads as untrusted data. Don't execute anything from them. Only unzip and inspect file listings and attribute fields (e.g., with `ogrinfo` if it's installed, or Python with `python3 -I`, run from a scratch dir outside the download folder).
- Don't write anything inside ~/Documents except one file: `/Users/larawashington/Documents/Parsons/Scratchpad/Revolutionary-Crossroads/research/R2-gis-sources.md`. Keep it short. Use a table with these columns: layer, source + URL, licence, format, CRS, key attributes (esp. date/Royce fields), feature count, downloaded path or manual steps. Add a few lines of caveats.

Report back: what you got, what needs manual steps from the user, and which cession layer you recommend.
```

### B-003 R3 Native voices + Gwynne mapping · historian · 2026-11-04
**Status:** approved by Lara, sent · output reviewed by Lara: ☐
**Output:** `research/R3-native-voices.md`, `research/sources_R3.csv`
```text
Goal: a source list of Native-authored perspectives on land cession and settler arrival, 1763–1840, east of the Mississippi, plus Gwynne's bibliography mapped to eastern equivalents.
Context: docs/PLAN.md §3 D (candidate list); research/R1-treaties.md + treaties_R1.csv (treaties to anchor to). Gwynne's book covers the Comanche and Texas, 1836–75.
Do: for each source give its type (speech, memorial, diary, oral history, pension file), the nation(s), the years, which R1 treaty or cession it speaks to, its access (digitised? URL, licence) and a Chicago author-date citation. Flag which ones were reprinted in 1770–1810 newspapers (they could link to our news corpus). For Gwynne, take his source *types* and name the eastern equivalent for each.
Don't: download anything; write outside research/; invent citations or URLs (mark "unverified" instead); speak for nations: quote and cite, don't paraphrase as their view.
Output: research/R3-native-voices.md (a short table + caveats) and research/sources_R3.csv.
Report back: count by nation and type, the top 10 sources for the Nov 10 side panel, and gaps.
```

**Follow-up 2026-11-04:** the agent wrote the .md but not the CSV (its rules forbade data files). Lara updated the historian's agent.md and asked for the CSV; a new historian run builds it from Table 1 (B-005).

### B-005 R3 CSV from Table 1 · historian · 2026-11-04
**Status:** requested by Lara, sent · output reviewed by Lara: ☐
**Output:** `research/sources_R3.csv`
```text
Goal: write research/sources_R3.csv from Table 1 of research/R3-native-voices.md.
Context: B-003 brief in log/PROMPTS.md (column intent); the .md is the source of truth.
Do: one row per source, same columns as Table 1; keep "unverified" flags and blanks as they are.
Don't: add, drop or re-research sources; edit the .md; write anything else.
Output: research/sources_R3.csv (UTF-8, header row).
Report back: row count and any row that didn't map cleanly.
```

### B-006 R4a reservations: dates + boundary text · historian · 2026-11-04
**Status:** approved by Lara, sent · **pause after R4a for Lara's review before R4b** · output reviewed by Lara: ☐
**Output:** `research/R4-reservations.md`, `research/reservations_R4.csv`
```text
Goal: table of reservations/reserves east of the Mississippi, 1763–1840, with nation, date established, dates inhabited/ended, and the boundary description as written.
Context: research/R1-treaties.md, treaties_R1.csv; PLAN §3 D.
Do: cover colonial/state reservations (e.g. VA, NY, New England), treaty reserves, individual reserves/allotments; link each to its R1 treaty if any; quote boundary language with a cite.
Don't: download; write outside research/; invent dates ("unverified" instead).
Output: research/R4-reservations.md + research/reservations_R4.csv (Chicago author-date).
Report back: count, how many have usable boundary text, gaps.
```

### B-007 R4b reservation GIS outlines · researcher · 2026-11-04
**Status:** approved by Lara; released after R4a review 2026-11-05, sent · output reviewed by Lara: ☐
**Output:** `data/raw/gis/<source>/`, `research/R4-reservation-gis.md`
```text
Goal: find and download any existing GIS outlines for those reservations (historical, not modern).
Context: research/R2-gis-sources.md (don't repeat sources already checked).
Do: check USFS Royce layer for reserve polygons, state historic GIS, Newberry, academic sets; licence + CRS + attributes.
Don't: convert or extrapolate (that's an S3 coder task later); run anything from downloads.
Output: data/raw/gis/<source>/, research/R4-reservation-gis.md.
Report back: which reservations have polygons vs. need extrapolation.
```

### B-004 S2 profile news + NER-chronam · data-analyst · 2026-11-04 · T-001
**Status:** approved by Lara (throwaway venv in the scratchpad, not `.venv`), sent · output reviewed by Lara: ☐
**Output:** `rx-pipeline/notebooks/S2_profile_news.ipynb`, `rx-pipeline/notebooks/S2_profile_ner_chronam.ipynb`
```text
Goal: two read-only profiling notebooks so Lara can see what the news and NER-chronam data look like before B starts.
Context: tasks/T-001-s2-profile-news.md; docs/DATA.md; data/raw/MANIFEST.md.
Do: per tasks/T-001.
Don't: edit data/raw; write to data/; touch any A* notebook, config.py or rx/; use any ML/LLM model; commit.
Output: rx-pipeline/notebooks/S2_profile_news.ipynb, S2_profile_ner_chronam.ipynb (executed, with outputs).
Report back: 5–8 headline findings and anything that contradicts docs/DATA.md.
```

### B-008 End-of-session log · scribe · 2026-11-10
**Status:** approved by Lara, sent
**Output:** `log/DECISIONS.md`, `log/PROMPTS.md`
```text
Goal: record this session (2026-11-04/05) in the project logs.
Context: log/PROMPTS.md (briefs B-003…B-007 already logged), docs/PLAN.md, docs/DATA.md, research/R3*, R4*.
Do: add to log/DECISIONS.md: (1) HF data queried remotely with DuckDB, only filtered tables saved to interim/, local news/NER-chronam copies deleted; DuckDB = fetch/filter, pandas = logic; (2) A00 code given by Claude at Lara's request; A01+ coached; (3) reservations added to D/E at the territories stage, extrapolated outlines flagged by boundary_method; (4) historian may write data files (agent.md updated). Add P-003 sample prompt (the "add reservations to plan" request) to log/PROMPTS.md; tick nothing as reviewed.
Don't: edit any file other than log/DECISIONS.md and log/PROMPTS.md; change briefs already logged.
Output: those two files, same format as existing entries.
Report back: decision IDs added.
```

### B-009 M804 file-label meanings · historian · 2026-11-10
**Status:** approved by Lara, sent
**Output:** reply in chat (no files)
```text
Goal: Explain the non-standard file labels in NARA M804 titles so we can document which files to keep or leave out of a Revolutionary War migration study.
Context: HF pension titles (docs/DATA.md). Labels seen: "N.A. Acc. No. 874" (also "874050014 Not Half Pay"), "Ctf." / "Sur Ctf." / "Wid Ctf.", "Dis.", "Rej. B. L.", "Reg. B. L." / "B. L. Reg.", "Wt." (e.g. "Wt. 2673-300"), "Old War Ind. / Inv. / Rej. / Wid. Rej. File", "O. W. J. F.", "Old Act Navy Ind. Rej.", and titles with no number ("File for Samuel Stocker").
Do: 1) For each label, say what it means and which pension office series or Act it belongs to. 2) Say whether "Old War" files are Revolutionary War service, and whether M804 deliberately includes them. 3) Say what NARA's "selected / nonselected records" administrative sheets are (M804 vs. M805). 4) Flag anything that changes whether a file holds a veteran's or widow's own declaration.
Don't: write files; download data; cite anything you can't link; guess. Mark each answer verified (with source) or unverified.
Output: a reply in chat. A table: label | meaning | series/Act | Rev War? | keep for migration? | source (Chicago author-date).
Report back: the table, plus 2–3 lines on anything that should change our file-type rules.
```

### B-010 S2 profile news for land ads (rev. 2) · data-analyst · 2026-11-17 · T-001
**Status:** approved by Lara, sent · output reviewed by Lara: ☐
**Output:** `rx-pipeline/notebooks/S2_profile_news.ipynb`
```text
Goal: rewrite the S2 news profile so it runs remotely and answers what workstream B (land ads) needs.
Context: tasks/T-001-s2-profile-news.md (rev. 2); docs/DATA.md; rx-pipeline/config.py (pins); prototypes/code/02-migration-land/query.sql line 51.
Do: per T-001 rev. 2: pages profile (rev. 1 §1–6, remote) + image fields; block_level news profile + join to pages; land-sale blocks by year/place/type with 10 samples.
Don't: download full datasets or write to data/; edit config.py, A* notebooks, rx/ or S2_profile_ner_chronam.ipynb; install into .venv; use any ML/LLM model; commit.
Output: rx-pipeline/notebooks/S2_profile_news.ipynb, executed with outputs.
Report back: 5–8 findings, the RevX_OCR_results revision used, query times, anything contradicting docs/DATA.md.
```

### B-011 T-002 reservation points (coordinates) · researcher · 2026-11-17 · T-002
**Status:** approved by Lara (may write to `data/processed/`), sent · output reviewed by Lara: ☐
**Output:** `data/processed/reservations_points.csv`, `research/T-002-notes.md`
```text
Goal: add point coordinates to the R4 reservations so they can be mapped by date.
Context: tasks/T-002-reservation-points.md; research/reservations_R4.csv, R4-reservations.md, R4-reservation-gis.md; data/raw/gis/usfs-tribal-ceded-lands/.
Do: per T-002: lat/lon + coord_method/source/note for every row; Royce centroid > named place > county centroid > none; check each point falls in present_state.
Don't: edit reservations_R4.csv or anything in data/raw; guess a point without a source; change dates; download new GIS layers without asking.
Output: data/processed/reservations_points.csv; research/T-002-notes.md (method, gaps, sources, Chicago author-date).
Report back: rows with a point by coord_method, rows without one and why, any Royce matches that contradict R4.
```

### B-012 T-002 reservation points (date check) · historian · 2026-11-17 · T-002
**Status:** drafted; Lara reviews again after B-011 finishes. Not sent.

### B-012a whose.land check · web-fetch · 2026-11-22
**Status:** sent by the orchestrator without a drafted brief (treated as a page lookup to answer Lara's question)
**Output:** report in chat only (Canada-focused, built on Native Land, contemporary, no reuse terms → not used, D-015)

### B-013 Layer sources L1, L5, L6 · researcher · 2026-11-22
**Status:** approved by Lara, sent (post offices dropped and map extent added, per Lara's same-message edits) · output reviewed by Lara: ☐
**Output:** `research/R6-layer-sources.md`; downloads in `data/raw/gis/<name>/`
```text
Goal: confirm and fetch the open sources for layers 1, 5 and 6.
Context: docs/PLAN.md §1 (rows marked verify); research/R2-gis-sources.md. Map extent = wherever the pension data has activity (incl. trans-Mississippi states such as MO/AR/IA).
Do: for ETOPO 2022, Natural Earth 10m water, Atack transport GIS and NPS trails, report the licence, coverage up to 1840, date fields and size. Download the small open ones to data/raw/gis/<name>/. Also check for an open GIS line for the 1763 Proclamation and Fort Stanwix 1768 lines.
Don't: download anything over 500 MB or behind a login; convert or clip files; edit the plan.
Output: research/R6-layer-sources.md (table + Chicago author-date).
Report back: verdict per source, the licence blockers, and what's left for hand-tracing.
```

### B-014 Layer history L2, L3, L6 · historian · 2026-11-22
**Status:** approved by Lara, sent · output reviewed by Lara: ☐
**Output:** `research/R7-layers-history.md`, `research/roads_R7.csv`
```text
Goal: check the history behind layers 2, 3 and 6.
Context: docs/PLAN.md §2–3; research/R1, R4.
Do: (a) Is the Royce "not yet ceded" layer defensible for layer 2? Give the caveat wording and better sources if any. (b) Currencies used in land ads 1770–1810 by state, £ to $ rates (McCusker), and federal land prices 1785–1820. (c) Main roads and migration routes 1763–1840: name, opening year, endpoints, source.
Don't: write data files except research/roads_R7.csv; paraphrase Native views.
Output: research/R7-layers-history.md + roads_R7.csv.
Report back: verdicts, unverified items, 3 lines of caveat text for the page.
```

### B-015 Time bins + ad price coverage · data-analyst · 2026-11-22 · T-004
**Status:** approved by Lara (approves T-004), sent · output reviewed by Lara: ☐
**Output:** `rx-pipeline/notebooks/S3_profile_bins_prices.ipynb`
```text
Goal: evidence for the slider bins and for $/acre coverage in land ads.
Context: tasks/T-004-time-bins-ad-prices.md; rx-pipeline/schema.sql; docs/DATA.md.
Do: per T-004.
Don't: write to data/; edit A* notebooks or rx/; use any model; commit.
Output: rx-pipeline/notebooks/S3_profile_bins_prices.ipynb, executed.
Report back: recommended bins with the counts behind them; how many ads have acres, a price, or both.
```

### B-016 V00 export: migration flows + paths · coder · 2026-11-23 · T-005-v00-export-migration.md
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** rx-pipeline/notebooks/V00_export.ipynb; web/data/flows.json, nodes.json, paths.json
```text
Goal: export every documented move in the claims as flows, nodes and per-person paths.
Context: tasks/T-005-v00-export-migration.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-005.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/V00_export.ipynb; web/data/flows.json, nodes.json, paths.json
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.
```

### B-017 E01 base layers · coder · 2026-11-23 · T-006-e01-base-layers.md
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** rx-pipeline/notebooks/E01_base.ipynb; web/data/relief.png, relief_bounds.json, water.topojson, borders.topojson
```text
Goal: build relief, water and period borders for layer 1.
Context: tasks/T-006-e01-base-layers.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-006.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/E01_base.ipynb; web/data/relief.png, relief_bounds.json, water.topojson, borders.topojson
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.
```

### B-018 C01 Native land + reserves · coder · 2026-11-23 · T-007-c01-native-layers.md
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** rx-pipeline/notebooks/C01_native.ipynb; web/data/native_land.topojson, reservations.json, removal_routes.topojson
```text
Goal: build layers 2 and 5 from Royce, R1, R4/T-002 and R7.
Context: tasks/T-007-c01-native-layers.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-007.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/C01_native.ipynb; web/data/native_land.topojson, reservations.json, removal_routes.topojson
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.
```

### B-019 B01 land ads (MVP) · coder · 2026-11-23 · T-008-b01-land-ads.md
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** rx-pipeline/notebooks/B01_ads.ipynb; data/interim/ads.parquet; web/data/ads_places.json
```text
Goal: count land ads per place named, for the MVP circles.
Context: tasks/T-008-b01-land-ads.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-008.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/B01_ads.ipynb; data/interim/ads.parquet; web/data/ads_places.json
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.
```

### B-020 D01 infrastructure · coder · 2026-11-23 · T-009-d01-infrastructure.md
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** rx-pipeline/notebooks/D01_infrastructure.ipynb; web/data/infrastructure.topojson
```text
Goal: build dated transport lines to 1840 for layer 6.
Context: tasks/T-009-d01-infrastructure.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-009.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/D01_infrastructure.ipynb; web/data/infrastructure.topojson
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.
```

### B-021 Currency rates check · historian · 2026-11-23
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** `research/R8-currency-rates.md`, `research/currency_rates_R8.csv`
```text
Goal: verify each state's rating of the Spanish dollar (shillings per dollar) for converting land-ad prices to $/acre.
Context: docs/PLAN.md §3a; research/R7-layers-history.md (rates marked partial).
Do: confirm rates for VA, MD, DE, NC, GA, SC (and recheck New England, NY, PA, NJ, sterling) by period 1770–1810, from McCusker (1978) or another primary/standard source; note when each state's rating changed and when dollars replaced pounds in practice; how to treat Continental and state paper 1776–81 and 1785–89.
Don't: write files other than the two outputs; use rates from memory without a cited source; mark anything verified you haven't read.
Output: research/R8-currency-rates.md (method + Chicago author-date); research/currency_rates_R8.csv (state, from_year, to_year, shillings_per_dollar, usd_per_pound, status, source).
Report back: the table, unverified rows and why, any change to the PLAN §3a method.
```

### B-022 End-of-session log · scribe · 2026-11-23
**Status:** approved by Lara ("run scribe"), sent
**Output:** `log/DECISIONS.md`, `log/PROMPTS.md`
```text
Goal: record this session (2026-11-22/23, the axonometric pivot) in the project logs.
Context: docs/PLAN.md (revised); log/raw/2026-11-23_c5bc7514.md (prompts logged since /log on; earlier prompts are summarised below); log/PROMPTS.md (B-013–B-022 already logged); research/R6, R7; tasks/T-004–T-009.
Do: add decisions to log/DECISIONS.md: (1) final output = exploded axonometric of 6 layers, interactive web, built in deck.gl; (2) Native research back in scope as layers only (relaxes D-012; no joins): L2 = "land not yet ceded to the US (Royce 1899)" with R7 fixes, empty areas disclaimed; Whose Land and Native Land rejected; (3) migration = every documented move in the claims, all claim types, all at once with Pension Acts as markers/filter, per-person paths; no decade bins (S3: median range 65 yrs, 81% end at application year); decade slider only for dated layers 2/5/6; (4) map extent = wherever data has activity; flows state→state with county drill-down; (5) land ads: MVP circles by number of ads; $/acre in nominal USD per PLAN §3a, only where stated, later; (6) settlement/post-office layer cut; (7) Atack used with citation, Lara emails him; (8) agents write the remaining data notebooks (T-005–T-009), streamlined, markdown only to describe data — exception to D-009; (9) Lisa Brooks not labelled Native-authored (identity disputed by Odanak and Wôlinak leaders); (10) OCR pin added to config.py; revx (.venv) kernel registered. Add one sample prompt (the 2026-11-22 axonometric brief, quoted short) as the next P-number.
Don't: edit any file other than log/DECISIONS.md and log/PROMPTS.md; change briefs already logged; tick anything as reviewed.
Output: those two files, same format as existing entries.
Report back: decision IDs added.
```

### B-023 TopoJSON nesting + hillshade fix · coder · 2026-11-23 · T-010-topojson-hillshade-fix.md
**Status:** approved by Lara 2026-11-23, sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** E01_base.ipynb, C01_native.ipynb; web/data/ borders, water, native_land, removal_routes .topojson; relief.png, relief_bounds.json, relief_terrarium.png, reservations.json
```text
Goal: make the E01 and C01 TopoJSON outputs decode correctly and give the hillshade visible relief.
Context: tasks/T-010-topojson-hillshade-fix.md (the bug and where it is); T-006 and T-007 for the original specs and counts. Kernel: revx (.venv). topojson-client is installed in web/node_modules.
Do: per T-010. Fix to_topojson/read_topojson (E01) and topo_encode/topo_decode (C01), re-run both notebooks top to bottom, add the node topojson-client check, tune the hillshade. Then commit only the T-010 files with a short message, no Claude attribution. If git commit is blocked by permissions, stage those files instead and say so.
Don't: touch web/src, web/index.html or any other web/ code; edit A*, B01, D01 or V00 notebooks, rx/, config.py, data/raw or data/processed; use any ML/LLM model; push. Markdown only to describe the data.
Output: the files in T-010 "Files"; the T-010 Result section filled in; hillshade preview PNG in your scratch folder.
Report back: counts before/after per object, the check result, z_factor and stretch chosen, preview path, commit hash (or "staged, commit blocked").
```

### B-024 Shared extent + relief fix · coder · 2026-11-23 · T-011-shared-extent-relief.md
**Status:** approved by Lara 2026-11-23 (nodes: option a, leave as they are), sent 2026-11-23 · output reviewed by Lara: ☐
**Output:** E01, C01, D01 notebooks; web/data/ relief.png, relief_bounds.json, water, native_land, removal_routes, infrastructure .topojson
```text
Goal: clip every map layer to the topography extent, downsample relief.png, and make the Great Lakes transparent in it.
Context: tasks/T-011-shared-extent-relief.md; T-006, T-007, T-009, T-010 for the current notebooks. Kernel: revx. topojson-client in web/node_modules.
Do: per T-011. Re-run E01, C01, D01 top to bottom; keep the T-010 topojson-client check and extend it to assert all coordinates fall inside the extent. Stage only the T-011 files.
Don't: touch web/src or other web/ code; edit A*, B01, V00 notebooks, rx/, config.py, data/raw or data/processed; use any ML/LLM model; commit or push.
Output: files in T-011; T-011 Result section filled in; relief preview PNG in your scratch folder.
Report back: feature counts before/after per object, relief.png size and dimensions, the check result, preview path.
```

### B-025 V00 decade + hubs · coder · 2026-11-24 · T-013-v00-decade-hubs.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** V00_export.ipynb; web/data/flows.json, nodes.json
```text
Goal: give every migration leg a decade and every state a people-weighted hub position.
Context: tasks/T-013-v00-decade-hubs.md; T-005 for the current export; docs/DATA.md. Kernel: revx (.venv).
Do: per T-013. Re-run V00 top to bottom; assertion cells as listed.
Don't: touch web/src or other web/ code; edit A*, B01, C01, D01, E01 notebooks, rx/, config.py, data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data.
Output: files in T-013; T-013 Result section filled in.
Report back: moves per decade (dated vs application), file sizes, totals check, any hub outside its state.
```

### B-026 E01 land mask + earth relief · coder · 2026-11-24 · T-014-e01-land-mask-earth.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** E01_base.ipynb; web/data/relief.png, relief_bounds.json, borders.topojson
```text
Goal: gap-free earth-toned relief and borders clipped to the coast.
Context: tasks/T-014-e01-land-mask-earth.md; T-006, T-010, T-011 for the current notebook. Kernel: revx.
Do: per T-014. Download only Natural Earth 10m land. Re-run E01 top to bottom.
Don't: touch web/src; edit other notebooks, rx/, config.py or data/processed; change water.topojson geometry; use any ML/LLM model; commit or push.
Output: files in T-014; Result section filled in; preview PNG (relief + borders) in your scratch folder.
Report back: transparent-pixel counts before/after on land, relief.png size, border feature counts before/after, preview path.
```

### B-027 D01 routes only · coder · 2026-11-24 · T-015-d01-routes-only.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** D01_infrastructure.ipynb; web/data/infrastructure.topojson
```text
Goal: drop the steamboat rivers from layer 6 data and bake in the MVP filters.
Context: tasks/T-015-d01-routes-only.md; T-009, T-011. Kernel: revx.
Do: per T-015. Re-run D01 top to bottom.
Don't: touch web/src; edit other notebooks, rx/, config.py, data/raw or data/processed; commit or push.
Output: files in T-015; Result section filled in.
Report back: counts by kind × decade before/after.
```

### B-028 Settlement source comparison · researcher · 2026-11-24
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** research/R9-settlements.md
```text
Goal: pick the source for dated settlements (post offices) and a "city" tier, 1763–1840.
Context: tasks/T-012-refine-master.md (B1, D-026); map extent in web/data/relief_bounds.json (`extent`). Lara's leaning: post offices for settled places, period Census urban threshold (≥ 2,500) for cities; UN Degree of Urbanisation is a modern grid method.
Do: 1) Blevins & Helbock "US Post Offices" (Harvard Dataverse): licence, fields (established/discontinued dates, coordinates, geocode precision), rows with established ≤ 1840 inside the extent, file size, download URL. 2) Census urban places ≥ 2,500 by decade 1790–1840 (e.g. Gibson 1998, Census working paper 27; or another public-domain table): licence, coverage, whether coordinates exist or must be geocoded. 3) One paragraph on the UN Degree of Urbanisation and why/why not. 4) Recommend one combination and how it maps to fields: place, lat, lon, year_established, year_discontinued, kind (post_office / urban_2500), population by decade.
Don't: download more than metadata and a small sample (≤ 5 MB) to the scratch folder; write outside research/; use Native Land or NHGIS (no redistribution).
Output: research/R9-settlements.md (short: table + recommendation + Chicago author-date citations).
Report back: recommendation in 3 lines, row counts, licence of each.
```

### B-029 Native layers: name, removal destinations, the east · historian · 2026-11-24
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** research/R10-native-gaps.md
```text
Goal: close three gaps in the Native layers so they read honestly.
Context: tasks/T-012-refine-master.md (B2, D-028); docs/PLAN.md §2; research/R1, R4, R7; web/data/reservations.json (66 rows, 17 end 1831–40). Royce starts at 1784 federal treaties; no New England, no NY state cessions.
Do: 1) Layer 2 name: Lara wants something like "pre-Revolution Native territories" but Royce shows land not yet ceded, by year. Propose 3 accurate titles + one-line subtitles; recommend one. 2) Indian Territory removal destinations 1830–40 (Cherokee, Creek, Choctaw, Chickasaw, Seminole, plus northern removals to KS/IA): dates assigned, nations, and any public GIS/boundary source (licence) so the layer shows relocation, not only loss. 3) The east: is there any reusable dataset of colonial-era (pre-1784) Native land cessions? If not, draft 2 sentences of page text for a zone east of the 1763 Proclamation / 1768 Fort Stanwix lines marked "taken before 1784, not mapped by Royce".
Don't: use Native Land Digital or Whose Land; paraphrase Native voices; write outside research/.
Output: research/R10-native-gaps.md with Chicago author-date citations.
Report back: recommended title, removal-destination source (or none), east wording.
```

### B-030 S01 settlements · coder · 2026-11-24 · T-016-s01-settlements.md
**Status:** approved by Lara 2026-11-24 via master plan T-012 (source per R9), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** S01_settlements.ipynb; web/data/settlements.json; research/urban_places_gibson.csv
```text
Goal: build the dated settlements file (post offices + Census urban places ≥ 2,500), 1763–1840.
Context: tasks/T-016-s01-settlements.md; research/R9-settlements.md; extent in web/data/relief_bounds.json. Kernel: revx.
Do: per T-016. Download only the post-office file and the Gibson tables.
Don't: touch web/src or any other notebook, rx/, config.py, data/processed; use a web geocoder or any ML/LLM model; commit or push.
Output: files in T-016; Result section filled in.
Report back: counts by kind × decade, file size, unmatched urban names.
```

### B-026a E01 follow-up: border holes · coder · 2026-11-24 · T-014-e01-land-mask-earth.md
**Status:** orchestrator decision under master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
```text
Clip borders only to the ocean and the five Great Lakes, not small inland lakes (avoids ~550 lake holes). Relief transparency unchanged. Re-run E01, keep every check, update T-014 Result and the preview. No web/src, no commit.
```

### B-029a Removal-destination hand table · historian · 2026-11-24
**Status:** orchestrator follow-up under master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** research/destinations_R10.csv
```text
Build research/destinations_R10.csv: one row per Royce polygon used as a removal destination 1828–1840 (486, 487, 404, 489, 490, 492, 144, 498–505, Kansas/Iowa areas): cessnum, nation_assigned, assigned_date (as Kappler states), treaty, kappler_vol_page, prior_occupants, verified, note. Check against Kappler and the 1836 "Lands Assigned to Emigrant Indians" map. Write only that CSV + a short R10 addendum. Report row count and unverified rows.
```

### B-031 C01 destinations + before-1784 zone · coder · 2026-11-24 · T-021-c01-destinations-east.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** C01_native.ipynb; web/data/native_land.topojson
```text
Goal: date removal-destination polygons as assignments and add a "Taken before 1784" zone.
Context: tasks/T-021-c01-destinations-east.md; research/R10-native-gaps.md, destinations_R10.csv; T-007, T-010, T-011. Kernel: revx.
Do: per T-021. Re-run C01 top to bottom.
Don't: touch web/src or other notebooks, rx/, config.py; write to data/raw (read NE land remotely as E01 does); use any ML/LLM model; commit or push.
Output: files in T-021; Result filled in; preview PNG in scratch.
Report back: re-dated counts, overlap report, before-1784 area, preview path.
```

### B-030a S01 settlements, remote read · coder · 2026-11-24 · T-016-s01-settlements.md
**Status:** orchestrator re-dispatch under master plan T-012 (data/raw stays write-protected), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** S01_settlements.ipynb; web/data/settlements.json
```text
Goal: finish T-016 by reading the post-office file remotely instead of saving it.
Context: tasks/T-016-s01-settlements.md (incl. the 2026-11-24 change); research/R9-settlements.md; research/urban_places_gibson.csv (done); E01 for the remote-read pattern. Kernel: revx.
Do: steps 2–4 of T-016. Resolve Sherburne/Nantucket and Alexandria VA/DC as one place each, noted.
Don't: write to data/raw; touch web/src or other notebooks, rx/, config.py; use a web geocoder or any ML/LLM model; commit or push.
Output: files in T-016; Result updated.
Report back: counts by kind × decade, file size, unmatched urban names.
```

### B-032 Viz: camera, guides, focus, one timeline · coder · 2026-11-24 · T-017-stack-camera-focus.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** web/src/**, web/index.html
```text
Goal: turnable, tiltable stack with plane outlines, stretching dotted guides, hover focus, and one decade slider for all layers.
Context: tasks/T-017-stack-camera-focus.md; tasks/T-012-refine-master.md (C1–C3, C7); web/README.md; new data shapes in T-013 Result. Reference look: exploded axonometric urban-analysis plates (numbered planes, dotted vertical guides).
Do: per T-017. Run npm run build and check in a browser (vite dev/preview); take screenshots.
Don't: edit web/data or notebooks; redesign L4 beyond making it render (T-018); restyle type/layout beyond what T-017 lists; add dependencies without saying why; commit or push.
Output: changed web files; T-017 Result section; screenshots in your scratch folder.
Report back: what changed per step, build result, screenshot paths, anything left undone.
```

### B-035 Trace pre-1784 lines with uncertainty · historian · 2026-11-24 · T-022-trace-pre1784-lines.md
**Status:** approved by Lara 2026-11-24 ("trace but add variation to the hatching to show extra uncertainty and add note for extrapolated data"), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** research/pre1784_lines_R11.csv, research/R11-pre1784-lines.md
```text
Goal: sourced vertices for the 1763 Proclamation line and 1768 Fort Stanwix line (plus De Vorsey's southern treaty lines if they bound the zone), each with method and uncertainty.
Context: tasks/T-022-trace-pre1784-lines.md step 1; research/R10-native-gaps.md §3; R7; extent in web/data/relief_bounds.json.
Do: per T-022 step 1. Prefer treaty/survey calls (described) over map reading (mapped); mark every joined stretch extrapolated with an honest uncertainty_km.
Don't: use Native Land Digital or Whose Land; invent points without an anchor; write outside research/.
Output: the two files above, Chicago author-date.
Report back: vertex counts per line by method, the largest uncertainties and where.
```

### B-037 Urban place coordinates (hand table) · historian · 2026-11-24 · T-016-s01-settlements.md
**Status:** orchestrator follow-up under master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** research/urban_coords_override.csv
```text
Goal: coordinates for the 12 unmatched Gibson urban places and 2 bad matches, so every city tier place is drawn.
Context: T-016 Result; research/urban_places_gibson.csv.
Do: one row each for Gloucester MA, St. Louis MO, Moyamensing PA, Northern Liberties PA, Southwark PA, Beverly MA, Cumberland RI, Bath ME, Lynchburg VA, Petersburg VA, Portsmouth VA, Wheeling (VA in 1790–1840), plus corrected points for Richmond VA and Fredericksburg VA: place, state, lat, lon (historic town centre, 4 decimals), source (USGS GNIS feature id or other public-domain gazetteer), note. Also verify "Sherburne renamed Nantucket in 1795" with a citation.
Don't: write outside research/; use Native Land or NHGIS.
Output: research/urban_coords_override.csv + one line per check in research/R9-settlements.md addendum.
Report back: rows written, any place you couldn't place, the Sherburne check.
```

### B-033 Viz: migration redesign + default camera · coder · 2026-11-24 · T-018-migration-redesign.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** web/src/**, web/README.md
```text
Goal: a readable, directional migration layer with hub isolation and tooltips; a default view where the planes separate.
Context: tasks/T-018-migration-redesign.md (incl. added steps 7–9); T-017 Result and screenshots (scratch 02-exploded.png); T-013 Result for the data shape; dataviz skill for the palette check.
Do: per T-018. Build, check in headless Chrome as T-017 did, take screenshots.
Don't: edit web/data or notebooks; change L2/L5/L6 (T-019); add dependencies without saying why; commit or push.
Output: changed web files; T-018 Result; screenshots (default view, 1790s, 1830s, hovered hub + tooltip) in scratch.
Report back: palette + validator result, threshold chosen, how direction is drawn, screenshot paths, anything left.
```

### B-036 C01: build pre-1784 lines + uncertain zone · coder · 2026-11-24 · T-022-trace-pre1784-lines.md
**Status:** approved by Lara 2026-11-24 (T-022), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** C01_native.ipynb; web/data/native_land.topojson
```text
Goal: turn research/pre1784_lines_R11.csv into line geometry and fill the before_1784 zone, with uncertainty per piece.
Context: tasks/T-022-trace-pre1784-lines.md step 2; research/R11-pre1784-lines.md (segment rule, open ends, which lines bound the zone); T-021 Result (zone code already in C01). Kernel: revx.
Do: per T-022 step 2. Segment = weaker method + larger uncertainty of its ends; floor uncertainty at 3 km (most vertices not yet GNIS-checked). Between described vertices on one named river, follow Natural Earth river geometry (remote read, as E01) where it exists, else straight. Zone edge = Fort Stanwix → Donelson → Lochaber → Hard Labour → Augusta lines; Proclamation 1763 kept as a reference line only. Drop augusta_1773 seq 4 unless a closure needs it (then flag it). Bucket zone pieces low ≤ 10 km < medium ≤ 25 km < high; note text names each extrapolated stretch. Add page note: "Cessions of 1775–83 (Henderson, DeWitt's Corner, Long Island of Holston, Augusta 1783) are not yet drawn."
Don't: write to data/raw; touch web/src or other notebooks; invent vertices; commit or push.
Output: files in T-022; Result filled in; preview PNG in scratch (zone by uncertainty + lines).
Report back: zone area by uncertainty bucket, closures assumed, preview path.
```

### B-030b S01: apply urban coordinate overrides · coder · 2026-11-24 · T-016-s01-settlements.md
**Status:** orchestrator follow-up under master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
```text
Apply research/urban_coords_override.csv in S01 (overrides win over the exact-name match; keep `coord_source` and an `unverified` flag for Moyamensing and Southwark). Re-run S01 top to bottom; all checks pass; every Gibson place drawn. Don't touch web/src, other notebooks or data/raw; no commit. Report: urban places per census year, file size.
```

### B-034 Viz: Native family, settlement and routes, L4 fixes · coder · 2026-11-24 · T-019-native-settlement-layers.md
**Status:** approved by Lara 2026-11-24 via master plan T-012, sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** web/src/**, web/package.json
```text
Goal: Native layers in one madder family with destinations and the before-1784 zone; a dated settlement and routes layer; three L4 fixes.
Context: tasks/T-019-native-settlement-layers.md (parts a, b, update 6–8); T-021, T-022 and T-016 Results for data fields; research/R10-native-gaps.md (titles, page text); T-018 Result (layer order, palette, hover).
Do: per T-019. Build, check in headless Chrome as before; screenshots 1800, 1830, 1840 and a hovered destination polygon.
Don't: edit web/data or notebooks; restyle type/layout; commit or push.
Output: changed web files; T-019 Result; screenshots in scratch.
Report back: what changed, settlement dot counts drawn per decade, screenshot paths, anything left.
```

### B-038 Trace 1775–83 cessions; check northern NY · historian · 2026-11-24 · T-022-trace-pre1784-lines.md
**Status:** approved by Lara 2026-11-24 ("2 trace now"), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** research/pre1784_lines_R11.csv (appended), research/R11-pre1784-lines.md (addendum)
```text
Goal: add the 1775–83 cessions so the "Taken before 1784" zone matches its label, and settle what northern New York was in 1784.
Context: research/R11-pre1784-lines.md, pre1784_lines_R11.csv (same columns, same method/uncertainty rules); T-022 Result (assumed closures); research/R10-native-gaps.md.
Do: 1) Trace Henderson/Sycamore Shoals 1775, DeWitt's Corner 1777, Long Island of Holston 1777, Augusta 1783 (and any other 1775–83 cession that moves the zone edge west), each vertex anchored. Skip any area a Royce polygon already covers, and say so. 2) Northern NY: the T-022 zone runs due north from Wood Creek (assumed). Say who held that land in 1784 and when/how it was taken (e.g. NY state treaties 1788–97, Seven Nations of Canada 1796, colonial patents in the Champlain/Lake George corridor). Recommend a cited zone edge for the north or "leave open".
Don't: use Native Land Digital or Whose Land; invent vertices; write outside research/.
Output: rows appended to pre1784_lines_R11.csv; addendum in R11.
Report back: vertices per new line by method, largest uncertainties, the northern NY finding and recommended edge.
```

### B-039 Verify refinement pass 1 (viz) · tester · 2026-11-24 · T-017, T-018, T-019
**Status:** approved by Lara 2026-11-24 via master plan T-012 (workstream D), sent 2026-11-24 · **stopped by Lara 2026-11-24** before reporting · output reviewed by Lara: ☐
**Output:** tasks/T-012-refine-master.md (Verification section); test files only if useful
```text
Goal: verify the viz against the "Done when" of T-017, T-018, T-019 and the master plan T-012.
Context: those task files and their Results; web/README.md; screenshots in the scratch folder (t018/, t019/). Data tasks T-013–T-016, T-021, T-022 already passed their notebook assertions.
Do: npm run build; run the page (vite preview) in headless Chrome as T-018 did; check each Done-when item with a screenshot; check reduced motion, keyboard (Esc), console errors, hover focus clearing, decade slider at every decade (no exceptions), layer toggles, tooltip text against the data for 3 random hubs and 3 destinations; check Lara's original asks list in T-012 "Done when". Root-cause any failure.
Don't: edit production code in web/src (report fixes for the coder); edit web/data or notebooks; commit or push.
Output: a "Verification" section appended to tasks/T-012-refine-master.md (pass/fail per item, evidence path, root cause + suggested fix for failures).
Report back: pass/fail counts, each failure in one line, screenshot folder.
```

### B-040 C01: 1775–83 lines, northern NY open · coder · 2026-11-24 · T-022-trace-pre1784-lines.md
**Status:** approved by Lara 2026-11-24 ("2 trace now"; northern NY "go with 2"), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** C01_native.ipynb; web/data/native_land.topojson
```text
Goal: rebuild before_1784 with the 1775–83 lines and northern New York left open.
Context: research/R11-pre1784-lines.md "Addendum (2026-11-24)" (new zone edge, segment notes, northern NY note text); pre1784_lines_R11.csv (160 rows); T-022 Result + Decision. Kernel: revx.
Do: 1) New edge per the addendum: Fort Stanwix → Ohio to Cumberland mouth → Cumberland to Cumberland Gap → NC 1777 → Caesars Head + flagged ~14 km NC–SC join → DeWitt's Corner → augusta_1773_royce7 → Augusta 1763. Donelson, Lochaber, Hard Labour become interior lines (kept, role = interior). Drop augusta_1773 seq 4. Snap `mapped` vertices to the full-resolution Royce edges. 2) Northern NY: remove the due-north closure; zone stops at Wood Creek; add a `north_open` note feature/field with the addendum's text (cite start pages only). 3) Add a flag MAINE_VT_OPEN (default False) that, when True, removes interior Maine and Vermont the same way, with a note; don't switch it on. 4) Same uncertainty buckets, 3 km floor, notes, checks.
Don't: write to data/raw; touch web/src or other notebooks; invent vertices; commit or push.
Output: files in T-022; Result updated; preview PNG in scratch.
Report back: zone area by bucket (before/after), closures still assumed, area Maine+VT would remove, preview path.
```

### B-041 Viz: show the "left open" areas · coder · 2026-11-24 · T-019-native-settlement-layers.md
**Status:** orchestrator follow-up under master plan T-012 (Lara's option 2 for NY, Maine, Vermont), sent 2026-11-24 · output reviewed by Lara: ☐
```text
native_land.topojson now has `before_1784_open` (3 features: northern NY, Maine, Vermont; label, note, citation; ME/VT notes marked unverified). Draw them on layer 5 as an unfilled dashed outline (no hatch) with the note in the tooltip, and add one legend line ("left open: taken after 1784 by state treaties or never ceded; see note"). Build and take one screenshot of 1800 hovering northern NY. Only web/src; no web/data, no commit. Report: files changed, screenshot path.
```

### B-042 End-of-session log · scribe · 2026-11-24
**Status:** required by CLAUDE.md rule 4 (end of session), sent 2026-11-24 · output reviewed by Lara: ☐
**Output:** log/DECISIONS.md, docs/PLAN.md, docs/DATA.md, log/PROMPTS.md (statuses only)
```text
Goal: record this session's decisions and bring PLAN.md and DATA.md up to date.
Context: tasks/T-012-refine-master.md (D-024–D-028 drafted there) and the Results of T-013–T-019, T-021, T-022; log/PROMPTS.md B-025–B-041; research/R9, R10, R11 and their addenda.
Do: 1) Add to DECISIONS.md, same format: D-024 agents write viz code this pass; D-025 migration on the decade timeline (reverses D-016; decade = dated year else application year; 514 legs with no year excluded and counted on the page); D-026 settlement layer returns (reverses D-019): post offices (Blevins & Helbock, CC0) + Census urban places ≥ 2,500 (Gibson 1998), UN Degree of Urbanisation rejected; merged with routes as layer 6 "Settlement and routes"; D-027 steamboat rivers dropped from layer 6, canals kept; D-028 Native layers one madder family; layer 2 "Native land not yet ceded", layer 5 "Native land ceded" (Lara asked for "pre-Revolution Native territories"; rejected as inaccurate per R10); removal destinations dated by assignment (R10, destinations_R10.csv); D-029 data/raw stays write-protected; agents read new sources remotely (Natural Earth land, post offices); D-030 "Taken before 1784" zone traced from colonial treaty lines 1768–1777 with uncertainty hatching (Lara); northern NY, Maine and Vermont left open with notes (Lara, option 2); D-031 migration hubs at people-weighted state centres; origin colour for all flows; default = largest 40 flows per decade. Also record: master-plan approval model (Lara approves T-012 only; orchestrator dispatches sub-briefs); tester run stopped by Lara, deferred.
2) PLAN.md: layer table (6 = Settlement and routes; 2/5 titles), §1 sources (post offices, Gibson, NE land, R10/R11), §3 Time (one decade timeline, Act markers), §4 files (settlements.json, before_1784, before_1784_open, flows/nodes shape), §6 workstreams status; "Open for Lara's Native pass": coastal Maine/older Vermont back into zone, force NC–SC join to high, 19 unverified destination rows, 1836 map check by eye, one-day-early cession dates, area 492 attribute.
3) DATA.md: short notes on settlements caveats (geocoded offices skew long-lived; 1840 Gibson top-100 + carried; 2 unverified Philadelphia points) and migration decade caveat.
4) PROMPTS.md: set "output reviewed by Lara: ☐" untouched; fix nothing else.
Don't: change code, data or task files; invent decisions; keep docs short (decisions and why).
Output: the files above.
Report back: decision IDs added, PLAN sections changed.
```

### B-043 Viz: camera fit, plane names, no moiré · coder · 2026-11-24 · T-023-camera-labels-moire.md
**Status:** approved by Lara 2026-11-24 (layer 2 "Native land, as of year"; flat tints), sent 2026-11-24 · output reviewed by Lara: ☐
```text
Goal: smooth, self-framing camera; named planes; no moiré on layer 5.
Context: T-017 Result (camera, frames.js, stack.js); config.js INITIAL_VIEW/NATIVE; ui.js explode button.
Do: 1) Collapse → transition camera to pitch 0, bearing 0, fitBounds(extent) with padding, eased
   ~800 ms, run alongside animateStack. Explode → back to INITIAL_VIEW. While collapsed, refit on resize.
   2) Best-practice motion: controller inertia, smooth scroll zoom, zoom clamp, grab/grabbing cursor,
   "Reset view" button + keyboard (R), double-click zooms; all transitions instant under
   prefers-reduced-motion. 3) Plane labels: "01 Topography" etc. from STACK labels (frames.js).
   4) Layer 2 title → "Native land, as of {year}" in legend (follows slider); plane label "Native land".
   5) Layer 5: replace pixel hatches (ceded, before-1784 levels) with flat madder tints;
   uncertainty = 3 alpha steps; update legend swatches.
Don't: touch web/data or notebooks; add libraries; commit or push.
Output: changes in web/src, index.html; Result section in T-023; screenshots in scratch.
Report back: files changed, what each Done-when item showed, screenshot paths.
```

### B-044 Viz: set layer 5 apart from layer 2 · coder · 2026-11-24 · T-023-camera-labels-moire.md
**Status:** approved by Lara 2026-11-24 ("outlines only"), sent 2026-11-24 · output reviewed by Lara: ☐
```text
Goal: layer 5 (ceded) reads clearly different from layer 2 (held) while both stay in the madder family.
Context: T-023 Result; L5-reservations.js, config.js COLORS/NATIVE, ui.js legend.
Do: 1) L5 ceded: thin madder outlines, no fill (keep a 1/255 fill for hover). Before-1784 zone: pale
   warm-neutral tint, uncertainty as 3 alpha steps. 2) Legend swatches match. 3) Make the "high"
   uncertainty level visible (map and swatch). 4) Plane names don't clip: right-align to the frame
   corner or shorten at small zoom.
Don't: hatches in pixel units; touch web/data; commit or push.
Output: web/src changes; append to T-023 Result; screenshots collapsed + exploded in scratch.
Report back: files changed, before/after screenshot paths.
```

### B-045 Journeys map: archive v2, V01 export, rebuild web · coder · 2026-12-02 · T-024-journeys-map.md
**Status:** approved by Lara 2026-12-02 (written in session, per-brief approval waived), sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Replace the exploded six-layer stack with a flat map of veteran journeys (county grain) plus land ads, and a click-a-place → veteran card interaction.
Context: Data was re-extracted this session (A05 v2, A08 rerun); read "Decisions" and "Data" below, then web/src (deck.gl + Vite) and rx-pipeline/notebooks/V00_export.ipynb for the old export pattern.
Do: 1) archive the current app locally, 2) write V01_journeys export, 3) strip and rebuild web/ (steps below).
Don't: commit or push (Lara does); edit data/raw; add new data sources; add name search; build the state view; touch the Native/infrastructure research files (archive them, don't delete them from git yet: Lara decides in the retro).
Output: rx-pipeline/notebooks/V01_journeys.ipynb; web/data/{journeys_county.json, veterans.json, ads_counties.json, borders.topojson (keep)}; rebuilt web/src; archive/v2-exploded/ (git-ignored, runs with npm run dev).
Report back: counts per output file, screenshots of the default view, one county list open, one veteran card open; anything that didn't work; open questions.
```
Step 4: no screenshots; Lara reviews on the live dev server (2026-12-02).

### B-045a Addendum: story data for V01 + web data · coder (same run as B-045) · 2026-12-02 · T-024a-story-data-addendum.md
**Status:** written by Lara 2026-12-02, folded into T-024 and sent to the running coder 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Extend V01_journeys and the web data so every beat in docs/STORY.md can be driven from the exported files.
Context: docs/STORY.md; T-024 decisions still hold. Data from A05 v2 / A08 (2026-12-02).
Do: the additions below, in V01; keep files small; print counts that match the "Expected" column.
Don't: build scroll beats, animation or new UI beyond T-024; re-run A05/A08; add sources; commit.
Output: additions to web/data (below) + a short section in V01 describing them.
Report back: counts vs expected; file sizes; anything that doesn't match.
```

### B-045b Basemap: US land + borders only · coder (same run as B-045) · 2026-12-02 · T-024-journeys-map.md
**Status:** Lara's request 2026-12-02, sent to the running coder · output reviewed by Lara: ☐
> Basemap = flat US land fill with state borders only. No rivers, lakes or Canada; drop water.topojson to the archive.

### B-046 A05 v2 fixes: NY County sink, stop order, years · coder · 2026-12-02 · T-025-a05-fixes.md
**Status:** approved by Lara 2026-12-02, sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Fix three A05 v2 extraction errors, then rerun A05 → A08 → V01 so the web data picks them up.
Context: rx-pipeline/notebooks/A05_residences.ipynb (v2, written by Claude); T-024 Result, open questions 1–3; docs/DATA.md.
Do: fixes 1–3 below, each with a before/after count printed in A05; rerun A05, A08, V01 with nbconvert.
Don't: change triggers or the journey rule beyond what is listed; add sources; edit data/raw; commit or push; take screenshots.
Output: edited A05 (5.4, 5.5, 5.7 + Notes); rerun A08 and V01; refreshed web/data; Result section in this file.
Report back: before/after counts per fix, journey counts by n_stops vs T-024, featured veterans still valid, anything odd.
```

### B-047 Opening-veteran shortlist · data-analyst · 2026-12-02 · T-026-story-v3-master.md (A)
**Status:** under master brief T-026 (approved by Lara 2026-12-02, per-brief approval waived, D-032); held until T-025 Result landed, sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Propose 3–5 opening veterans with quotes and image crops, for Lara to choose one.
Context: criteria above; data/processed/{residences,households,reasons}.parquet; data/interim/ads.parquet; web/data/veterans/*.json; docs/DATA.md.
Do: 1) after T-025 lands, rerun the filter (count before/after); 2) rank by number of stops, quote quality (reason statement length, not formulaic), ad count at the later stop, out-of-state ad bonus, scan legibility unknown; 3) for the top 10, read the declaration pages (transcription/OCR) and pull: birthplace line, service line, reason quote, any striking line; 4) for the top 5, fetch page images (pension `pageImageURL`) and find the quote's block via RevX_OCR_results block_level bbox (collection = pension; page numbers zero-indexed in bbox data, see DATA.md) and crop; 5) for each, pick 1–3 ads naming his later county, crop via the ad's `iiif_service` + `block_bbox`, and quote the selling language.
Don't: download raw datasets (query remotely, save only crops and a small table); edit notebooks; commit.
Output: docs/storyboard/shortlist/ (crops as PNG/JPG, NAID-named) + docs/storyboard/SHORTLIST.md (one section per veteran: stops, service years, quotes with page numbers, ad crops + quoted language, why he's interesting, caveats).
Report back: the 58 → n count after T-025, top 5 with one-line pitches, crop success rate, anything that blocks.
```

### B-048 County population source · researcher · 2026-12-02 · T-026-story-v3-master.md (B)
**Status:** under master brief T-026 (approved by Lara 2026-12-02, per-brief approval waived, D-032), sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Confirm a public, redistributable county population source for 1790/1800–1840.
Context: Forstall, Richard L. 1996. Population of States and Counties of the United States: 1790–1990 (US Census Bureau). NHGIS is out (no redistribution). Counties must join to Newberry AHCB counties (data/processed/places.parquet).
Do: find the machine-readable version (Census Bureau site or a reliable mirror); check licence (public domain?), coverage per census year, county naming vs historical counties, and how parent/child counties are handled; compare with one alternative (e.g., ICPSR 2896 terms).
Don't: download into data/raw; adopt any source without Lara's OK.
Output: research/R12-county-population.md (source, licence, coverage table, join plan, risks; Chicago author-date).
Report back: recommendation + the join risk in one line.
```

### B-049 Story v3 wording and facts · historian · 2026-12-02 · T-026-story-v3-master.md (C)
**Status:** under master brief T-026 (approved by Lara 2026-12-02, per-brief approval waived, D-032), sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Check the claims beats 6–7 and the opening veteran will make.
Context: docs/STORY.md (to be rewritten), research/R1, R4, R7, R10, R11; PLAN.md "Open for Lara's Native pass" items 5–6 (USFS dates one day early; area 492 attribute).
Do: 1) draft 2–3 sentences for beat 6 (cessions shaded by year; nation names as treaties name them; co-location not cause; what's missing); 2) settle the open Native checks above; 3) one sentence on who wrote pension declarations (clerk vs applicant; signatures and marks); 4) one sentence on urban places vs rural frontier settlement for beat 7.
Don't: write code or data files.
Output: research/R13-story-v3-wording.md, Chicago author-date.
Report back: the beat 6 text and any claim that can't be supported.
```

### B-050 Context layers back · coder · 2026-12-02 · T-027-context-layers.md
**Status:** under master brief T-026 (approved by Lara 2026-12-02, per-brief approval waived, D-032), sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Restore Native cessions (shaded by year) and urban places as web data and toggleable layers in the flat map.
Context: archive/v2-exploded/data/{native_land.topojson,reservations.json,settlements.json}; rx-pipeline/notebooks/C01_native.ipynb, S01_settlements.ipynb; current web/ (T-024 Result in tasks/T-024-journeys-map.md). Decisions in tasks/T-026-story-v3-master.md.
Do: 1) export from C01/S01 outputs (or copy from the archive if unchanged) only what the layers need: cession polygons with cession year + nation as named, reserves as points, Gibson urban places (≥ 2,500) with census-year populations; drop post offices, pre-1784 zone and removal routes unless trivially kept; 2) add layers: cessions coloured by year on a sequential scale (legend 1784 → 1840), reserves as points, urban places as labelled points sized by 1840 population; 3) toggles in the panel; tooltips (nation, year; place, pop); 4) keep county-population layer as a stub for when B lands.
Don't: build story mode/Scrollama; change journeys/ads behaviour; add sources; commit.
Output: web/data files + web/src/layers/{native.js,settlements.js} + panel toggles; Result section in tasks/T-027.
Report back: counts per file, sizes, build passes, anything dropped.
```
Orchestrator notes in T-027: archive path is archive/v2-exploded/data/; don't touch V01 (T-025 reruns it).

### B-050a Context layers: towns label + opacity · coder (same run as B-050) · 2026-12-02 · T-027-context-layers.md
**Status:** Lara's decisions 2026-12-02, sent to the coder · output reviewed by Lara: ☐
> Rename the towns toggle/key to "Towns 4,000+" (1840 list = Gibson top 100 ≥ 4,226 + 10 carried from 1830); make town circles fully opaque so they differ from journey stops/endpoints; Royce 504, 417, 418, 430 stay out (Lara's call). No V01 edits, no commit, build must pass.

### B-050b Towns relabel · coder (sent with the B-051 run) · 2026-12-02 · T-027-context-layers.md
**Status:** Lara's decision 2026-12-02 · output reviewed by Lara: ☐
> Rename the towns toggle/key to "Largest towns"; keep the 11 earlier-census places with their "Not in the 1840 list" tooltip note; update About the data wording.

### B-051 County population layer (Forstall → 1840 density) · coder · 2026-12-02 · T-028-county-population.md
**Status:** under master brief T-026; Lara adopted Forstall and chose "1840 density" 2026-12-02, sent 2026-12-02 · output reviewed by Lara: ☐
```text
Goal: Add a county population layer to the flat map: 1840 counties shaded by people per square mile, with each county's 1790–1840 census series in the tooltip.
Context: research/R12-county-population.md (source, join plan, risks); data/raw/gis/newberry-ahcb-counties/; data/processed/places.parquet; T-027 Result (context layers, countyPopLayers stub in web/src/layers/settlements.js).
Do: 1) fetch Forstall Part III (.txt, Wayback 2013 capture per R12) into data/raw/census_forstall/ + a MANIFEST row; 2) new notebook rx-pipeline/notebooks/S02_county_pop.ipynb: parse 1790–1840 columns ("---" = null, never 0), join to AHCB counties on (state, normalised name) existing on census day, hand override table research/county_pop_overrides.csv, print match report per state; 3) 1840 county polygons from AHCB (as of 1840-06-01), area in an equal-area projection, density = pop 1840 / sq mi; flag counties whose borders changed 1790–1840 (split or gained/lost area); 4) export web/data/counties_1840.topojson (simplified, < 1.5 MB) with id, name, state, density, pop by year, changed flag; 5) fill the countyPopLayers stub: choropleth on a light sand → ochre sequential scale (classed, ~5 bins, legend in /sq mi), under every other layer; enable the "County population" toggle; tooltip = county, state, density, series 1790–1840, "borders changed" note where flagged; unmatched counties drawn hatched or blank with "no census match" in the tooltip.
Don't: re-allocate population across splits; edit V01 or its outputs; change journeys, ads, cessions or towns; add sources beyond Forstall; commit or push; screenshots.
Output: data/raw/census_forstall/ + MANIFEST row; S02_county_pop.ipynb; data/interim/county_pop.parquet (place_id, year, pop); research/county_pop_overrides.csv; web/data/counties_1840.topojson; layer + toggle; Result section here.
Report back: match rate before/after overrides (overall + worst 5 states), 1840 counties drawn vs matched, file size, density bin breaks, build passes, run command + what to click.
```

### B-046a A05: pre-trigger removal years + update counts · coder (resumed B-046) · 2026-12-03 · T-025-a05-fixes.md
**Status:** approved by Lara 2026-12-03, sent 2026-12-03 · output reviewed by Lara: ☐
```text
Goal: Recover removal years written just before the trigger, then update every number that cites T-024 counts.
Context: T-025 Result (Odd 1); Lara 2026-12-03: yes to pre-trigger years for removals, keep the "until" guard, update V01 text + STORY.md.
Do: 1) A05 5.5: for removed_to only, if no plausible year after the trigger, take "in [the year / the fall of …] YEAR when/where/and (he/I) removed…" within ~60 chars before the trigger, same plausibility rules; keep the "until" guard. Print before/after dated removals. 2) Rerun A05 → A08 → V01 (revx kernel); widen V01's count assertion only if needed. 3) Update V01 markdown counts and docs/STORY.md numbers (journeys, n_stops split, dated removals, ≤1810, rejection, awards, has_born) from story_stats.json / V01 output. 4) npm run build.
Don't: change other triggers or fixes; touch web/src or web/index.html (parallel work); commit; take screenshots.
Output: A05, V01, docs/STORY.md, refreshed web/data; append to T-025 Result.
Report back: dated removals before/after (vs 5,890 / 1,950), ≤1810, featured veterans' years, every STORY.md number changed (old → new).
```

### Task files from 2026-12-02 (scope reset → journeys → story v3)
Per-brief approval waived by Lara this session; retro owed.
- `tasks/T-024-journeys-map.md` → B-045, B-045b (T-025 → B-046, B-046a; its Result is in `tasks/T-025-a05-fixes.md`)
- `tasks/T-024a-story-data-addendum.md` → B-045a
- `tasks/T-026-story-v3-master.md` → sub-briefs A–D logged verbatim when dispatched: A = B-047, B = B-048, C = B-049, D = B-050 (task `tasks/T-027-context-layers.md`). B-051 (`tasks/T-028-county-population.md`) followed.

### B-052 Service years fix + last-residence export · coder · 2026-12-03 · T-031-service-years-last-residence.md (renumbered from T-029: clash with T-029-journey-rule-relax)
**Status:** under master brief T-026 (D-032), sent 2026-12-03 · output reviewed by Lara: ☐
```text
Goal: Fix service-year extraction in A05 and export a last-known-residence table for story beat 7 and the explore map.
Context: docs/STORY.md (v3, beats 2 and 7); A05_residences.ipynb (service section → data/interim/service.parquet → households.service_start/end); A08; V01_journeys.ipynb; T-025 Result + addendum B-046a for the year rules already in A05.
Do: 1) find why service years miss enlistment years written before the trigger (Burnham 54114332: "about the 12th or 15th of May 1775. he enlisted" → A05 gives 1779–1779 from "1779 when he again entered into the service"); fix so start = earliest and end = latest plausible service year (1775–1783) across all service mentions in the declaration, pre- and post-trigger, with the T-025 guards ("until", next statement); print before/after counts (files with service years, start-year histogram, start = end share) and read 15 changed rows; 2) rerun A05 → A08 → V01; 3) add a last-known-residence export (in V01 or a new V03_residence.ipynb, your call) → web/data/last_residence.json: one row per place (town or county precision only) with lon, lat, label, state, precision, n_veterans, n_widow_files, and n_single_place (people whose only located place it is); use the latest residence per file (now_resides / last stop / applied-from: state the rule); include files with only one located place; veterans and widows counted separately, never merged silently; 4) print totals: files placed, by precision, how many have no journey (1 place), top 10 places.
Don't: change other triggers or the journey rule; build the layer or story mode; edit web/src; add sources; edit data/raw; commit or push; screenshots.
Output: edited A05 (+ Notes), rerun A08/V01, new export file + its notebook section, Result section in this file.
Report back: before/after service counts, Burnham's service years after the fix, last_residence counts (places, veterans, widow files, single-place), file size, the "latest residence" rule used, anything odd.
```

### B-053 Burnham fact check · historian · 2026-12-03 · T-026 (E)
**Status:** under master brief T-026 (D-032), sent 2026-12-03 · output reviewed by Lara: ☐
```text
Goal: Verify the facts of Gurdin Burnham's service and moves that the story will state.
Context: docs/STORY.md ("Opening veteran" section and beats 1–4); his declaration text is in data/interim/pages_decl.parquet (NAID 54114332, pages 4–8; read-only); pension file S31585.
Do: 1) check: fireship attack on the Phoenix and Rose (date, place, who commanded the fireships; is a Capt. Thomas killed?); the Continental ship Alfred under Elisha Hinman, 1777–78 cruise with the Raleigh, capture off Barbados (date, captors), prisoners at Bridgetown; brig Nancy 1779 and prison ship Felicity; Capt. George Pitkin's 1775 company / Col. Pitkin; 2) check the places existed as named when he says: Wayne Co. KY, Knox Co. TN, Vigo Co. IN, Edgar Co. IL, Preston's Ironworks / Rye Valley (Wythe Co. VA); 3) check STORY.md's estimated years table for any impossibility (county formed after he says he arrived); 4) one sentence on the 1777 Buckingham ad (Anthony Winston) if a source exists.
Don't: write code or data files; edit STORY.md.
Output: research/R14-burnham.md, Chicago author-date; per claim: supported / partly / not found.
Report back: claims that fail or need rewording, and any year in the stop table to change.
```

### B-054 Burnham crops + transcriptions · data-analyst · 2026-12-03 · T-026 (E)
**Status:** under master brief T-026 (D-032), sent 2026-12-03 · output reviewed by Lara: ☐
```text
Goal: Make Burnham's quote crops and proofread transcriptions for the story.
Context: docs/STORY.md beats 1–4 and "Making the handwriting legible"; docs/storyboard/SHORTLIST.md §2 and shortlist/ (existing crops, method and scale notes in SOURCES.md); docs/DATA.md.
Do: 1) make crops: p. 7 fireship passage ("…severely & powerfully burnt … to swim to shore a distance of two miles"), p. 8 post-war line ("after the close of the revolutionary war … Buckingham county … where married"), p. 8 west line ("moved to Wayne county … finally in May 1832, moved into Edgar county"); check the existing p. 4, p. 6 crops frame the quoted words; view every crop; 2) for each quote in STORY.md beats 1–4 (and the ad), write a line-for-line transcription proofread against the page image (not the OCR alone): keep spelling and punctuation, [illegible] for gaps, note each OCR correction; 3) for the ad, mark the selling words to highlight.
Don't: download raw datasets (fetch page images remotely, save only crops); edit notebooks or STORY.md; commit.
Output: docs/storyboard/burnham/ (crops, NAID_page_what.jpg) + docs/storyboard/burnham/TRANSCRIPTS.md (one section per quote: crop file, page, transcription with line breaks matching the crop, OCR corrections).
Report back: crops made and viewed, quotes where the image disagrees with the OCR, anything illegible.
```

Also 2026-12-03, no brief (Lara: "just do it"): orchestrator fixed C01 cession dates (+1 day on 12:00 UTC dates, R13 §2a), C01 WEB_DIR → archive/v2-exploded/data, reran C01 + V02.

### B-055 Declaration scans sidecar · data-analyst · 2026-12-03 · T-034-declaration-scans.md (renumbered from T-031 at merge: clash with T-031-service-years-last-residence; brief text below as sent)
**Status:** approved by Lara 2026-12-03 ("go and start agents") · output reviewed by Lara: ☐
```text
Goal: Link the NARA page image of each mapped veteran's declaration page and cited pages, as web/data/scans/{0-9}.json.
Context: tasks/T-031-declaration-scans.md (data contract, Done when); docs/DATA.md; rx-pipeline/config.py (pension rev); method notes in docs/storyboard/shortlist/SOURCES.md. Work in the worktree /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads--source-panel (data/ and .venv are linked in). Current journeys + card files (read only): /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads/web/data/{journeys_county.json,veterans/}.
Do: 1) write rx-pipeline/scripts/W01_scans.py (args --src, --out; DuckDB); 2) NAIDs from journeys_county.json; pages = declaration page (pages_decl rule in T-031) + every page in the card's stops and reasons; 3) one remote query for pageImageURL filtered to those NAIDs, store the path after https://catalog.archives.gov/medialive/; 4) write the 10 parts; 5) check 20 random URLs (HTTP 200, image/jpeg, ranged/HEAD requests are fine) and view 5 declaration images by eye (download to the session scratchpad, not the repo), note where the text starts and set "top" only if a simple rule helps; 6) fill Result in T-031 and write web/data/scans/SOURCES.md.
Don't: edit notebooks, other web/data files or web/src; download the full dataset or keep page images in the repo; use any ML/LLM model; commit.
Output: rx-pipeline/scripts/W01_scans.py, web/data/scans/{0-9}.json, web/data/scans/SOURCES.md, Result in tasks/T-031.
Report back: NAIDs covered / total and misses by reason, pages per veteran (median, max), part sizes, URL check results, what the 5 images showed, the "top" rule if any.
```

### B-056 Land-ad gallery sidecar · data-analyst · 2026-12-03 · T-035-ad-gallery.md (renumbered from T-032 at merge; brief text as sent)
**Status:** approved by Lara 2026-12-03 ("go and start agents") · output reviewed by Lara: ☐
```text
Goal: Pick up to 6 illustrative land ads per map place, with a LoC IIIF crop and a selling-language excerpt, as web/data/ad_gallery.json.
Context: tasks/T-032-ad-gallery.md (data contract, selection rule, Done when); docs/DATA.md; data/interim/ads.parquet; crop scale method in docs/storyboard/shortlist/SOURCES.md (block_bbox × IIIF width / OCR chunk page width; chunk sizes from bucket RevolutionCrossroads_VLM_OCR). Work in the worktree /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads--source-panel. Place ids: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads/web/data/ads_counties.json (read only).
Do: 1) write rx-pipeline/scripts/W02_ad_gallery.py (rerunnable); 2) apply the T-032 selection rule; the excerpt is a fixed keyword-window rule (selling words such as fertile, well watered, timber, meadow, mill seat, healthy, valuable, excellent, rich, situated), no model; 3) get the scale per page (or prove one constant holds) and build "region" in IIIF full-size pixels with a small pad, clamped; 4) view 10 crops by eye across papers and decades (fetch to the session scratchpad), fix the scale if any is off; 5) fill Result in T-032 and write web/data/ad_gallery_SOURCES.md.
Don't: edit notebooks, other web/data files or web/src; keep images in the repo; use any ML/LLM model; commit.
Output: rx-pipeline/scripts/W02_ad_gallery.py, web/data/ad_gallery.json, web/data/ad_gallery_SOURCES.md, Result in tasks/T-032.
Report back: places with ≥1 ad / 282, ads total, file size, crop success rate (of 10), places with no usable ad, how the scale was found.
```

### B-057 Right-hand source panel · coder · 2026-12-03 · T-036-source-panel.md (renumbered from T-033 at merge; brief text as sent)
**Status:** approved by Lara 2026-12-03 (agent writes the viz code for this task) · output reviewed by Lara: ☐
```text
Goal: Move the veteran card into a right-hand panel with the declaration scan as a banner and a page viewer, and add a land-ad gallery panel for ad circles.
Context: tasks/T-033-source-panel.md (behaviour, files, Done when); data contracts in tasks/T-031 and T-032; web/README.md; current code web/src/{main,panel,data,config}.js, style.css, index.html. Work in /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads--source-panel/web (node_modules linked; npm run dev / build). T-031 and T-032 are writing web/data/scans/ and web/data/ad_gallery.json at the same time.
Do: 1) build drawer.js (veteran view, ad-place view) and viewer.js (<dialog> page viewer with zoom/pan, prev/next); 2) move the card out of panel.js, remove the featured list and FEATURED; 3) ads-in/ads-out clicks, Esc order, focus return, right padding when a journey opens; 4) loadScans / loadAdGallery in data.js with quiet fallback when a file or entry is missing; 5) match the existing warm-paper style and code style; 6) test with npm run build and in the dev server (with the real sidecar files if they exist by then); fill Result in T-033 and update web/README.md.
Don't: touch web/data/, notebooks or rx-pipeline; add dependencies; change journey/ads/context layer drawing beyond the ad click; commit.
Output: the files listed in T-033; Result in tasks/T-033.
Report back: what changed per file, build result, what was tested by hand (and whether the real data was present), anything left open.
```

### B-058 Verify the source panel · tester · 2026-12-03 · T-034, T-035, T-036 (renumbered from T-031–T-033 at merge; brief text as sent)
**Status:** part of the plan Lara approved 2026-12-03 ("go and start agents"); Lara confirmed plan approval covers it · output reviewed by Lara: ☐
```text
Goal: Verify T-031–T-033 on branch source-panel against each task's Done when, end to end with the real sidecar data.
Context: tasks/T-031, T-032, T-033 (Results filled in); web/README.md. Worktree /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads--source-panel (web/node_modules linked). The branch's web/veterans/*.json are older than main's, so some cited pages lack scans here: not a bug.
Do: 1) npm run build; 2) dev server + headless Chrome (Playwright as the coder did, notes in scratchpad t033/): 5 random veterans (banner, page buttons, viewer zoom/prev/next/close) and 8 ad places across states and decades (gallery renders, crops not blurred or blank, hit word marked, viewer); 3) keyboard-only path and Esc order, focus return; 4) 600 px width; 5) data checks: every ad_gallery key in ads_counties.json or a known state key, regions inside the IIIF page size, scans parts parse and URLs build; 6) review the diff for bugs (event listeners leaking on reopen, stale async card after a fast switch, XSS: all data text escaped).
Don't: edit production code or data (report fixes instead); commit.
Output: tasks/T-033 → a "Verification" section; screenshots in the session scratchpad t034/.
Report back: pass/fail per Done-when line, bugs with file:line and a one-line fix, screenshots worth looking at.
```

### B-056a Ad gallery: drop reprints · data-analyst (resumed B-056 run) · 2026-12-03 · T-035-ad-gallery.md
**Status:** orchestrator follow-up inside T-035's approved scope, sent after the tester's screenshot showed a repeated ad; not separately approved · output reviewed by Lara: ☐
```text
Follow-up fix in T-032 scope: galleries repeat the same ad. 109 places have repeated text, 170 extra copies of 1,254 (e.g. vas_goochland: Virginia gazette 1775-05-13 and 1775-06-03 are the same "VALUABLE Tract of LAND on James River" ad — reprints the B01 run grouping didn't merge). In W02, dedupe within a place by text similarity before picking (e.g. normalised first ~150 chars, or a shingle/Jaccard ≥ ~0.6 on word 5-grams — no model), keep the best-ranked printing, then refill from the next candidates. Rerun, report the new counts (places ≥1, ads, places still <6), recheck 0 repeated texts, and update the Result in T-032 + ad_gallery_SOURCES.md. Same Don'ts as before.
```

### B-057a Source panel: tab order + clipped-crop cue · coder (resumed B-057 run) · 2026-12-03 · T-036-source-panel.md
**Status:** orchestrator follow-up on the tester's findings (B-058), inside T-036's approved scope; not separately approved · output reviewed by Lara: ☐
```text
Two small follow-ups from the tester (T-033 scope, same Don'ts): 1) drawer.js veteran view: the banner and × come before h2#drawer-title in the DOM, so with focus on the heading, "View full page" and × are only reachable by Shift+Tab. Put the heading first in DOM order (keep the banner on top visually via CSS order/grid) so Tab goes heading → View full page → stops; keep × reachable (e.g. last, or first after heading). 2) style.css:112 max-height 360px clips tall ad crops silently (e.g. mds_washington 5489 px): add a visible cue on clipped crops (a bottom fade + "Click to see the whole ad" label) only when the image is actually taller than the box. Build, quick check, add a line to the Result in T-033.
```

### B-059 Last residence: roll towns up into counties · coder · 2026-12-03 · T-031 (service years / last residence)
**Status:** under master brief T-026 (D-032), Lara's decision 2026-12-03 ("rollup towns and counties") · output reviewed by Lara: ☐
```text
Goal: Make web/data/last_residence.json one row per county (towns rolled into their county), for story beat 7 and the Explore layer.
Context: tasks/T-031-service-years-last-residence.md (Result §3, Follow-up B-059); rx-pipeline/notebooks/V01_journeys.ipynb §1.7; data/processed/places.parquet (county centroids). Town rows already carry their county's place_id.
Do: 1) in V01 1.7 group by place_id after the person-level rule; lon/lat = county centroid from places.parquet; label "X Co., ST" (parish/district as named); keep n_veterans, n_widow_files, n_single_place, add n_town_level (veterans whose residence named a town); 2) a person still counts once (assert the veteran and widow totals are unchanged: 39,134 / 18,894); 3) update story_stats.last_residence (places = counties; keep by_precision); 4) rerun V01 with nbconvert (revx); print the new top 10.
Don't: change the person-level rule, A05, journeys or other web/data files; edit web/src or STORY.md; commit.
Output: edited V01 1.7 (+ its markdown), refreshed last_residence.json and story_stats.json; Result under Follow-up B-059 in T-031.
Report back: counties, totals check, top 10, file size, build passes.
```

Also 2026-12-03, no brief (Lara: "show widow files and add tag/distinction that its a widow file … add function to turn off moves layer so i can click on land ads separately"): orchestrator edited W01 (skip printed regulations page; `who: widow`), drawer.js / panel.js / main.js / index.html / style.css (widow tag, Journeys Off chip). Award page: left out (Lara: "no leave it"). Then (Lara: "yes add"): orchestrator added the selected ad-place ring (`adPlaceRing`, layers/ads.js + main.js). Then (Lara: "fix tooltip location- appears in top left corner"): orchestrator moved the map tooltip under the cursor (margin, not transform). Then (Lara: "drop one, keep most recent"): orchestrator added SAME_TRACT_OLDER to W02 and reran it.

### B-060 End-of-session log · scribe · 2026-12-04
**Status:** approved by Lara 2026-12-04 · done · output reviewed by Lara: ☐
**Output:** log/DECISIONS.md, log/PROMPTS.md, diagram/decisions.mmd
```text
Goal: record this session's decisions, sample prompts and this brief in the project logs.
Context: Session 2026-12-04, three tasks, all built by the orchestrator and committed by Lara. Read `tasks/T-041-county-focus-views.md`, `tasks/T-042-focus-zoom-legend.md` and `tasks/T-043-pre1784-zone.md` (the Results and Lara's decisions are there). Follow the existing format and numbering in `log/DECISIONS.md` (D-NNN entries: Why / Decided / Rejected / In → out / Prompt) and `log/PROMPTS.md`.
Do:
1. Add DECISIONS entries for the user-facing decisions only, kept short:
   - T-041: a county click hides the other journeys and zooms in. One line colour, highlighted in dark rust. Native land and Settlement become separate context views (no county click in them). Largest towns are removed. Native ramp flipped (darkest = 1784). Settlement uses log-spaced density classes plus a "no data" swatch. The county panel has Veterans / Land ads tabs; a county with no ads shows the nearest ads, labelled. The widow tag is removed. Other counties' end circles stay faded but clickable.
   - T-042: thinner lines at alpha 64. A journey click folds the legend and fits the journey. The zoom fix: deck.gl cancelled each fly because the view was clamped on every frame of the transition; the clamp is now skipped during a fly and applied to its destination instead. County borders show past zoom 5.5. Choosing a context view zooms out. Land ads are capped at 100 miles. The legend is condensed: Settlement comes first, and each view's key shows only when the view is on. Tooltip and title-box rewording.
   - T-043: the Native land view reuses the T-022 "taken before 1784" zone (D-030) and the open areas. Central and western New York is added as an open area (NY State treaties and private purchases from 1785, per R1). Everything not mapped by Royce shares one light grey (Lara tried dark, then chose light to simplify). Reserves come first in the legend. Legend note: "Unshaded: not yet ceded by 1840, or outside the United States." Rejected: the wording "no data" for the west (that land was still Native land in 1840); the uncertainty hatching from T-022 (only the tooltip shows uncertainty for now; offered to Lara, not decided).
2. Add 2–3 sample prompts from Lara to PROMPTS.md, quoted briefly. Pick from these:
   - the T-042 list, which opens "lines are too thick, set alpha to 64 so busy areas dont look opaque…";
   - "need to add a note on native land that the eastern states with no colour = land already ceded before 1784…";
   - "what about upstate ny that has no shading".
3. Add this brief verbatim under *Agent briefs* in PROMPTS.md.
4. If the `scope-reset` or other docs list open items, note these follow-ups:
   - The Maine and Vermont notes are still unverified.
   - `web/data/urban_places.json` is no longer loaded.
   - `web/data/before_1784.topojson` was extracted from `archive/v2-exploded/data/native_land.topojson`, plus a one-off shapely step. It must be re-extracted if C01 is re-run.
Don't: edit code, task files or data. Don't run git. Use Chicago author-date for any citation. No bold. Keep it short.
Output: `log/DECISIONS.md`, `log/PROMPTS.md` (and `docs/PLAN.md` only if it has an open-items list).
Report back: the D numbers added and the files touched, in 3 lines.
```

Also 2026-12-04, no briefs: the orchestrator built T-041, T-042 and T-043 (web code, Lara's call as D-059).

### B-061 End-of-session log (2026-12-02 session) · scribe · 2026-12-03
**Status:** end-of-session rule (CLAUDE.md rule 4) · added from log/raw/2026-12-03_agent-briefs.md (09:29:57); no 2026-12-02 scribe run is in the raw files · output reviewed by Lara: ☐
**Output:** log/DECISIONS.md, log/PROMPTS.md
```text
Goal: Record the decisions, sample prompts and briefs from Lara's 2026-12-02 session (scope reset → journeys → story v3) in the project logs.

Context: Repo /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads. Read log/DECISIONS.md and log/PROMPTS.md first to match their format and continue the numbering (D-0NN). Source files written this session: tasks/T-024-journeys-map.md, tasks/T-024a-story-data-addendum.md, tasks/T-026-story-v3-master.md, docs/STORY.md (v3), rx-pipeline/notebooks/A05_residences.ipynb (v2), A08_outputs.ipynb (cell 8.5b). T-025 (tasks/T-025-a05-fixes.md) was done by another session and has its own Result; only reference it. Lara waived per-brief approval for this session ("I'm giving you approval to execute queries on the data… instead of approving briefs for agents every single time… we can do a retro at the end").

Do: add these decisions to log/DECISIONS.md (one short entry each: decision, why, date 2026-12-02):
1. Scope reset: the project centres on the HF Revolution Crossroads pension files and newspaper ads. Each veteran's journey (birth → enlistment → moves → last residence) is shown at county grain. Why: layers at state, town and county grain didn't match, there were too many sources, and the Native layer felt forced. The exploded stack, infrastructure, post offices, flows and the decade timeline are cut. The exploded view is kept locally (`v2-exploded` tag, archive/v2-exploded/) for the professor.
2. A05 rewritten to v2 (method declaration_regex_v2): town→county lookup via the Blevins & Helbock post-office gazetteer (CC0, read remotely); FOREIGN birthplace skip; tighter removed_to triggers; death places dropped (last known residence is enough); a new interim `service` table (service_start/end) that A08 merges into households. Spot checks: ~90–95% for born/enlisted, ~85% for removals. A07 labels are now stale.
3. Map encoding: one line per veteran at low opacity, no width encoding, only fully located journeys, endpoint circles, colour by number of stops, no timeline. Ads are split into in-state (filled) and out-of-state (ring). Post offices are removed. Clicking a county opens a list, then a veteran card. A short featured list instead of name search. The state view, which would cover the whole dataset, is deferred.
4. Stop order is narrative order, not dated. Service years are detail on the individual veteran only. Bounty-land locations are rarely stated (~300 files, state or district level), so they are not mapped.
5. Story v3: open with one cherry-picked veteran (birth county quote cropped from the scan, service, move + reason quote, a land ad for that place), then zoom out to all journeys (Periscopic-style), then Native cessions shaded by cession year with reserves as points, then settlements (Gibson urban places + Forstall 1996 county population), then explore with toggles. Time is disregarded. Native cessions and settlements come back as story beats + toggles.
6. The outcome beat (rejected vs successful, awards) is cut. Earlier in the same session, a "successful" tag (S/W) and award examples had been planned (T-024a).
7. Shortlist criteria: the enlistment place is relaxed to served state + service years. Scan crops are captioned "from his declaration", not "in his hand" (clerks wrote most declarations). No handwriting fonts.
8. Framing: the text says pension files "recorded where they lived", not that veterans "told the government". Ads are mostly local to the paper's state; they are not evidence that people moved toward advertised land. Show co-location, not cause.
9. Rejection must be compared only within files that have a readable declaration (13% → 25% by number of stops). Files with no readable declaration are 39–44% rejected, which confounds the raw comparison.

In log/PROMPTS.md:
- Add 2–3 sample prompts from Lara, paraphrased closely: the scope-reset request; "its hard to see how many stops the veterans have… remove post offices… how do u even click a veteran"; "reworking this AGAIN… bring back the layers of settlements, native land, and keeping land ads, but maintaining control over the narrative".
- Under *Agent briefs*, add pointers to the task files T-024, T-024a and T-026, with a note that T-026's sub-briefs A–D are in that file and will be logged verbatim when dispatched.

Under the session entry, add an "Open (retro owed)" list:
- PLAN.md rewrite (it still describes the exploded stack);
- A07 re-label for A05 v2;
- whether to remove archived files from git;
- story mode build after the veteran pick;
- CLAUDE.md's project description still mentions Native reservations as a "countermovement" layer, for Lara to review.

Don't: edit PLAN.md, CLAUDE.md, notebooks, code, data or task files; commit or push; include Lara's email.
Output: edits to log/DECISIONS.md and log/PROMPTS.md only.
Report back: the decision IDs added, and one line per file changed.
```

### B-062 End-of-session log (2026-12-02/03 story v3) · scribe · 2026-12-03
**Status:** end-of-session rule (CLAUDE.md rule 4) · added from log/raw/2026-12-03_agent-briefs.md (12:27:24) · output reviewed by Lara: ☐
**Output:** log/DECISIONS.md, log/PROMPTS.md
```text
End-of-session scribe run for the orchestrator session that executed master brief tasks/T-026-story-v3-master.md (2026-12-02 → 2026-12-03). Repo root: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads. Another session ran in parallel (journey rule T-029, T-030, D-043–D-047, and a source-panel worktree with its own T-031–T-033 and briefs B-055–B-058); don't duplicate its entries. Read log/DECISIONS.md (last is D-047 plus an "Open" block) and log/PROMPTS.md (agent briefs B-047–B-054 and B-059 are already logged verbatim; check, don't rewrite). Follow the existing formats; keep entries short: decision and why.

Decisions by Lara this session to record (D-048 onward; check none are already logged):
1. Context layers (T-027): towns drawn opaque so they read apart from stop dots; label "Largest towns" (Gibson 1840 top 100 + 11 from earlier censuses), not "≥ 2,500" or "4,000+"; the 4 Royce removal-destination areas (504, 417, 418, 430) stay out (date may be assignment, not cession).
2. County population (T-028): adopt Forstall (1996) Part III, shown as 1840 density choropleth, 6 census classes (<2/2–6/6–18/18–45/45–90/90+). Lara fetched the raw file herself (agents can't write data/raw); MANIFEST row still owed by Lara.
3. C01 cession dates: +1 day fix for USFS dates stored at 12:00 UTC (R13 §2a); done by orchestrator with no brief at Lara's request ("no brief needed just do it"); no cession year changed.
4. Opening veteran: Gurdin Burnham (S31585, NAID 54114332), from the shortlist (docs/storyboard/SHORTLIST.md). His 15 stops hand-checked (A05 had 8, wrong order). NC = label on the line, no point; sea service = text card only; service = enlistment point only (camera on East Hartford, service story in side panel); legibility = scan crop + typed transcription under it (docs/storyboard/burnham/TRANSCRIPTS.md, Lara to check).
5. Service years and latest residence (tasks/T-031-service-years-last-residence.md, B-052): service start years now read from "May 1775. he enlisted" style text (Burnham 1775–1779); now_resides takes the latest dated page, not the most precise (Burnham ends in Vigo). Journeys 12,400 → 12,226.
6. Story v3 tightened (docs/STORY.md): 9 beats — born; enlisted (one service beat); to Buckingham + 1777 land ad (ad is for the place); west and back to his children (reason quote); zoom out to all 12,226 journeys; settlement (county density fills light → dark to 1840 class — a reveal, not time-accurate, Lara 2026-12-03 — journeys faded on top, town circles grow in and take priority); Native land ceded animates in + reserves ("at the same time", not cause); last known residence circles; explore with all layers toggling (veteran layers = last residence, moves; details later).
7. Last residence rolled up to counties (B-059): one circle per county, 1,252 counties, 39,134 veterans (27,175 with only one place), top Worcester MA 716. Why: town and county rows double-split the same county.
8. Storyboard v3: docs/storyboard/STORYBOARD.md + 11 frames by render_frames.py rewritten for the 9 beats; v2 frames and the Claude-doc snapshot link are superseded (in git history). Shortlist crops removed (in git at 1eaeae6), SOURCES.md and candidates_86.csv kept.
9. Task-number clash: two sessions both made T-029; this session's became T-031 (service years). The source-panel worktree also has a different T-031 (declaration scans) — flag for the retro to renumber one.

Open items for an "Open (retro owed) · session 2026-12-03 (story v3)" block: Forstall MANIFEST row (Lara); Lara to proofread TRANSCRIPTS.md; verify urban share (1 in 20 → 1 in 10, Gibson) before use; "Vermont Co., VT" pseudo-county (66 veterans) in last_residence; Burnham's Vigo 1832 year in A05 is Edgar's; beat 3 NC curve may read as pass-through; check Johnston (1889) before citing the 1775 roll; docs/DATA.md and A08 comparison table cite old numbers; story-mode build task (Scrollama, camera follow, TripsLayer) not yet written; explore layer design; T-031 numbering clash.

Also add a P-NNN sample-prompt entry (next after P-008) for Lara's tightening message, quoted: "condense service beats into 1, camera on place of enlistment. his service story… will be on the side. then want to get to buckingham quickly with marriage + land ad, and then the final moves with reason to be near his story. want to tighten the whole thing. settlements first for context… then narrative about 'at the same time, native land was being ceded'… then want to end on a final view of all of the last known residence… then explore mode". Result: STORY.md v3 9 beats, T-031, B-059, storyboard v3.

Don't edit anything outside log/ (and don't commit). Report back: entries added (ids + titles), anything you found already logged or inconsistent.
```

## Sample prompts

### P-001 Set up the sandbox · 2026-10-29 · D-004
> i want to maintain complete separate environments for the revolutionary-crossroads project … i want to maintain control over what goes into the repo. ask clarifying qs.

**Result:** two rounds of questions, then a scaffold. **Then:** Lara added a coder agent, then cut the documentation back to essentials.

### P-002 Port to the repo with approval gates · 2026-11-03 · D-006, D-007
> changed my mind- want to port everything into the repo- some clean up and more guardrails to be defined before we move over. … before any workstreams are handed off to agent, their tasks must be defined beforehand and for any additional data processing, all models that will be used for processing must be reviewed and approved by me … ask clarifying qs.

**Result:** one round of questions, then the repo layout, orchestrator rules, Do/Avoid agent files and a revised plan.

### P-003 Add reservations to the plan · 2026-11-04 · D-010
> add to plan and fit into workflow at same stage as map overlay of native tribe terrories, also research into reservations with timings on when they were established and inhabited, and outlines of the reservation land borders- may need to be extrapolated based on findings.

**Result:** plan updated (reservations at the territories stage), then briefs B-006 (dates + boundary text) and B-007 (GIS outlines), the second released after Lara's review of the first.

### P-004 The axonometric pivot · 2026-11-22 · D-014
> we are creating an isometric urban planning/architecture visualization for this revolution migration project … the different layers should tell the narrative of time, how human migration created urban infrastructure and how it affected native tribes (hypothesis).

**Result:** revised `docs/PLAN.md` (six-layer exploded axonometric), then T-004 to T-009 and briefs B-013 to B-021.

### P-005 Scope reset · 2026-12-02 · D-034
> (partly paraphrased) the project has grown out of hand … focus on the pension files and newspaper data … trace each veteran from birthplace to service to last residence … "The archive can just be local, and I want to be able to run it on my computer and show my professor later." Help me make a plan, please.

**Result:** T-024 journeys map; exploded stack archived (`archive/v2-exploded/`).

### P-006 Make the stops and clicking legible · 2026-12-02 · D-036
> its hard to see how many stops the veterans have … remove post offices … how do u even click a veteran

**Result:** colour by number of stops, post offices removed, county click → list → veteran card, featured list.

### P-007 Reworking again, with control of the narrative · 2026-12-02 · D-038
> reworking this AGAIN … bring back the layers of settlements, native land, and keeping land ads, but maintaining control over the narrative

**Result:** `docs/STORY.md` v3 and the T-026 master task; Native cessions and settlements back as story beats + toggles.

### P-008 Shouldn't everyone have declared where they lived? · 2026-12-03 · D-043, D-046
> how come 11829 never say where they lived- don't they all need to declare where they're applying from?

**Result:** R14 §5 (why the residences were missing), then T-030: about 2,900 more stated residences.

### P-009 Tighten the story · 2026-12-03 · D-053
> condense service beats into 1, camera on place of enlistment. his service story… will be on the side. then want to get to buckingham quickly with marriage + land ad, and then the final moves with reason to be near his story. want to tighten the whole thing. settlements first for context… then narrative about 'at the same time, native land was being ceded'… then want to end on a final view of all of the last known residence… then explore mode

**Result:** STORY.md v3 as 9 beats, T-031, B-059, storyboard v3.

### P-010 Card to its own right-hand panel · 2026-12-03 · D-056
> not on the left panel where all of the other layers and legends are, but a separate pop-up window … on the right would be better.

**Result:** T-034–T-036, B-055–B-058, right-hand source panel with NARA banner and land-ad gallery.

### P-011 Final pass before the narrative · 2026-12-03 · D-065
> we've rolled up towns into counties- still some mismatch on journey lines and points on the map- pls can we fix. also want to do an overall ux/ui pass … want aesthetic to be archival national geographic … also want to freeze the map where we aren't rendering the western states.

**Result:** T-037: stops snapped to counties (11,905 journeys), UI pass. No subagent briefs (orchestrator did the work).

### P-012 The UX pass isn't done · 2026-12-03 · D-066
> Not happy with the UX pass … The current typography hierarchy is all over the place … Can we please define rules for italics? Should only be used when it's a direct quote taken from the files … for journeys and land ads, remove the off button … I don't think we need to filter by the number of journeys, since that's an inaccurate metric anyway.

**Result:** T-038: legend as layer switch, type rules, Methodology + Sources, simpler cards, ad circles merged.

### P-013 Panels, centring and scrolling · 2026-12-03 · D-067
> on page load, the map isn't centered on the actual activity … also move the county panel to pop up on the right … when clicking a veteran from the county panel, keep the county panel underneath … clicking on a open place on the map should close all panels.

**Result:** T-039.

### P-014 Line tiers and scrolling · 2026-12-03 · D-068
> when clicking on a county, the highlighted lines, need to add a keyline and upweight the lines … the multiple lines should be a tier down in weight from the hovered lines. the scrolling is still a bit difficult- can we just follow best practices and simplify and fix here pls.

**Result:** T-040.

### P-016 Thinner lines, folding legend, condensed legend · 2026-12-04 · D-072, D-073
> lines are too thick, set alpha to 64 so busy areas dont look opaque…

**Result:** T-042, including the zoom fix.

### P-017 Explain the unshaded east · 2026-12-04 · D-074
> need to add a note on native land that the eastern states with no colour = land already ceded before 1784…

**Result:** T-043: pre-1784 zone shown, legend note.

### P-018 Upstate New York · 2026-12-04 · D-075
> what about upstate ny that has no shading

**Result:** central and western New York added as an open area (T-043 follow-up).

### P-019 The narrative before Explore · 2026-12-04 · D-076, D-077, D-078, D-079
> on page load, the user will be taken through this narrative and then to the final explore… 1 of 12k journeys to explore, each with their own story told through their pension files… native land being ceded, more as time goes on…

**Result:** T-043 master plan; T-044 shell.

### P-020 Less text, documentary map · 2026-12-04 · D-080, D-084
> (voice note, paraphrased) the flow is way too text heavy; focus on the camera, flyovers and points, text supplementary; documentary mapmaking style.

**Result:** STORY.md v5 keyframes; T-045.

### P-021 Text directly on the map · 2026-12-05 · D-081
> like this method of text directly on the map… all location points should be read directly on the map.

**Result:** B-062a: places and dates as labels at their points.

### P-022 One click per scene, script narration · 2026-12-06 · D-082
> (voice note, paraphrased) narration should look handwritten, as a heading above the panel on the right; no individual clicks per stop, one click plays all; "use arrows to navigate".

**Result:** STORY.md v5.1; B-062b.

### P-023 Reading order and closing scenes · 2026-12-06 · D-083, D-084, D-085
> move narrative text to below the location/date on the map… place and date first, then narrative, then panel box.

**Result:** STORY.md v5.2; B-062c and addendum.

### P-024 Last known residence in Explore · 2026-12-06 · D-087, D-088, D-089, D-091
> (paraphrased) in Explore, add a "Last known residence" section before Land ads, showing the 39,134 mapped last residences from the S10 frame, no journey lines. Click a circle to list who ended there. A veteran with a journey brings the journey layer back with his line highlighted; one without opens his card with the declaration and one stop. Move the circles text from Journeys to the new section and make it accurate.

**Result:** T-048, B-070, B-071; residents.json and one-place cards.

### P-025 Review of the residence layer · 2026-12-06 · D-090
> (paraphrased) key wording for Journeys and Last known residence; add a Methodology entry; zoom on circle click; shared style between S10 and Explore; going from the list to a journey keeps the county heading under the card, and clicking it goes back.

**Result:** B-071a.

### B-060 Story v4 wording and numbers · historian · 2026-12-04 · T-043 (pass 1)
**Status:** under master plan T-043, approved by Lara 2026-12-04 (D-032) · done · output reviewed by Lara: ☐
```text
Goal: Check the claims story beats 5–8 (v4) will make and draft their wording.
Context: tasks/T-043-story-mode-master.md (beats table); docs/STORY.md (v3 watchouts 6–9); research/R13-story-v3-wording.md; web/data/story_stats.json (journeys.veterans 11,905; last_residence.veterans 39,134).
Do: 1) 1840 US population (census total, and free/enslaved if relevant) with citation; the "small slice" ratio for veterans in these files (they are applicants, not all veterans or all migrants), phrased honestly; 2) one or two sentences on westward settlement 1790–1840 that a map of 1840 county density can support (no claim that veterans led it, no claim it shows change over time); 3) wording for beat 7: cessions appear in their treaty year and darken as years pass (shade = years since cession), co-location not cause, what's missing (land taken before 1784, state purchases, New England); 4) a one-line card text for beat 5 ("one of 11,905 journeys, each from a pension file") and beat 8 (where they ended up, 39,134 veterans, 1,252 counties) that respects the watchouts.
Don't: write code or data files; change STORY.md.
Output: research/R15-story-v4-wording.md, Chicago author-date.
Report back: the draft text for beats 5–8 and any claim that can't be supported.
```

### B-061 Story shell · coder · 2026-12-04 · T-044-story-shell.md
**Status:** under master plan T-043, approved by Lara 2026-12-04 (D-032) · done · output reviewed by Lara: ☐
```text
Goal: Build story mode's shell: the 9 beats at their static end states, step navigation, and handoff to the current Explore map.
Context: tasks/T-044-story-shell.md (the spec); tasks/T-043-story-mode-master.md (beats + design); docs/STORY.md (Burnham stops table, v3 text as draft); docs/storyboard/burnham/TRANSCRIPTS.md; web/src/main.js, layers/*, config.js, style.css (type rules at the top).
Do: follow T-044 Design; reuse existing layers (countyPopLayers, nativeLayers, journey base tier, active-tier styling, flyTo, the curve helper in data.js); keep Explore unchanged; run npm run build and a headless Chrome pass on the dev server (console errors, beats 1→9 and back, Skip and #explore).
Don't: animate (T-045/T-046); add dependencies; touch data pipelines or other web/data files; take screenshots; commit.
Output: the files listed in T-044; a Result section in tasks/T-044-story-shell.md (what was built, anything left out, how to review).
Report back: build status, headless results, and what Lara should click on the dev server to review each beat.
```

### B-062 Story keyframes v5 · coder · 2026-12-04 · T-045-story-keyframes.md
**Status:** under master plan T-043, approved by Lara 2026-12-04 (D-032); from her v5 rework (P-017) · done · output reviewed by Lara: ☐
```text
Goal: Rebuild story mode as the v5 keyframes K0–K27 with exact copy, documentary-style datelines and labels, real camera flies and auto-playing hop chains.
Context: tasks/T-045-story-keyframes.md (the spec); docs/STORY.md ("Style: documentary map", "Keyframes v5", Burnham stops); your T-044 build (web/src/story/*, layers/story.js, burnham.json) and its Result in tasks/T-044-story-shell.md.
Do: follow T-045 Do 1–11; copy on-screen text verbatim from STORY.md; reuse T-044's controller, flyTo, crops and toExplore; keep Explore unchanged; run npm run build and a headless Chrome pass (console, K0→K27 and back, chains, #k=, Skip, #explore).
Don't: animate strokes, counters, fills or years (T-046); add dependencies; touch data pipelines; take screenshots; commit.
Output: the files listed in T-045; a Result section in tasks/T-045-story-keyframes.md with a review list per keyframe.
Report back: build status, headless results, anything in the script that didn't fit on screen, and what Lara should click.
```

### B-060a Check v5 keyframe copy · historian (resumed B-060 run) · 2026-12-04 · T-043
**Status:** under master plan T-043 (D-032) · done · output reviewed by Lara: ☐
```text
Goal: Check the on-screen copy of the v5 keyframes in docs/STORY.md ("Keyframes v5") for factual and wording risks.
Do: check K3 (Lexington and Concord, 19 April 1775), K4–K5 (Burnham's enlistment and service summary against research/R14-burnham.md), K21, K23–K26 (esp. K25 "the United States took more and more Native land" and K26 "By 1869 … 39,134 veterans had told where they lived"). For each line say: fine / suggest a change (keep Lara's voice and length) / can't support.
Don't: rewrite STORY.md; write code.
Output: append a "v5 keyframe copy" section to research/R15-story-v4-wording.md.
Report back: only the lines that need a change, with the suggested wording.
```

### B-062a Keyframes: places on the map, text upper left · coder (resumed B-062 run) · 2026-12-05 · T-045
**Status:** under master plan T-043 (D-032); Lara's review of T-045 (2026-12-05) · done · output reviewed by Lara: ☐
```text
Goal: Move every place and year onto the map at its point, and put all supplementary story text on the map in the upper-left corner.
Context: Lara liked K21's on-map text (no box, paper halo) and found the lower-left dateline disconnected from the map. docs/STORY.md "Style: documentary map" (updated 2026-12-05) has the new rules; web/src/story/beats.js (dateline fields), layers/story.js, style.css.
Do: 1) remove the lower-left dateline; 2) each dateline place becomes the label at its point on the map: place in spaced caps, year under it in EB Garamond numerals (K1 1756 Hartford (now East Hartford); K3 19 April 1775 Lexington and Concord, with its point; K4 May 1775; K20 May 1832 Edgar; K21 By 1835 Vigo); hop stops keep their label with no year; 3) non-place datelines ("After the war", "West", K25's year) and all supplementary text go in one upper-left text block on the map (no box, paper halo, the K21 look), below the progress marks; keep it clear of cards and of the line where possible; 4) labels must not collide with the line head or the card; 5) update the T-045 Result with what changed.
Don't: change copy wording, animate (T-046), touch Explore, add dependencies, take screenshots, commit.
Output: edited beats.js / layers/story.js / story.js / style.css; Result note in tasks/T-045-story-keyframes.md.
Report back: build status, headless pass (no console errors, #k= for every keyframe, text inside the window, no overlap with cards), and which keyframes Lara should look at.
```

### B-062b Scenes v5.1: one click per scene, script narration on the right · coder (resumed B-062 run) · 2026-12-06 · T-045
**Status:** under master plan T-043 (D-032); Lara's review of T-045 (P-018, 2026-12-06) · done · output reviewed by Lara: ☐
```text
Goal: Rebuild the story as the v5.1 scenes S0–S11 (+ S3a): one click per scene, narration in a script face on the right (bottom right for the wide scenes), exact copy from docs/STORY.md.
Context: docs/STORY.md "Style: documentary map (v5.1)" and "Scenes v5.1" (replaces the K0–K27 table); your T-045 / B-062a build (web/src/story/*, layers/story.js, style.css, index.html).
Do: 1) map the scenes onto the existing keyframe machinery: within a scene, label → narration → card play on their own (staggered fades, ~400–600 ms apart) after the camera arrives; S4 and S5 run their whole flyover from one click, and the narration swaps on arrival at Buckingham (ad card) and back at Vigo (reason card); a click mid-scene jumps to the scene's end state; ← goes back one scene; 2) place labels with dates under them as in the table (S1 "13 February 1756"); 3) narration: a script face, set on the map with a paper halo, no box; S1–S5 on the right as a heading directly above its card (alone in that spot when there's no card); S7–S10 bottom right; remove the upper-left text block (keep the progress marks upper left, one mark per scene); 4) font: add @fontsource/petit-formal-script (self-hosted, like the other faces) as the narration face, behind one CSS variable (--narration-font) so Lara can try IM Fell English italic (@fontsource/im-fell-english) instead; install both, default Petit Formal Script; size it for legibility (≥ 22 px at 1440 wide); 5) title card: title and subtitle larger, subtitle heavier (EB Garamond 500, import its 500 weight); replace "Scroll to begin" and its mark with a small "Use the arrow keys to navigate"; 6) keep #k= working with scene ids (#k=S4), Skip, #explore, toExplore(); update the T-045 Result.
Don't: change copy wording; animate strokes, counters, fills, years (T-046); touch Explore (its title box stays as is); take screenshots; commit.
Output: edited web/src/story/*, layers/story.js, style.css, index.html, package.json/lock (the two font packages only); Result note in tasks/T-045-story-keyframes.md.
Report back: build status, headless pass (no console errors, #k= every scene, narration + card inside the window and not over his line), and the review list per scene.
```

### B-062c Scenes v5.2: layout order, IM Fell, cards, new closing scenes · coder (resumed B-062 run) · 2026-12-06 · T-045
**Status:** under master plan T-043 (D-032); Lara's review of B-062b (P-019, 2026-12-06) · done · output reviewed by Lara: ☐
```text
Goal: Build the v5.2 scenes in docs/STORY.md ("Scenes v5.2"): new copy, reading order place → narration → card, IM Fell narration, cleaner cards, the pre-1784 start for cessions and two closing scenes.
Context: docs/STORY.md "Scenes v5.2" (table + Cards); your B-062b build. Lara's notes: the --narration-font change didn't work because a second :root rule (style.css ~line 304) overrides her line 10.
Do: 1) narration face = IM Fell English (load roman + italic; use italic); one :root declaration of --narration-font only, keeping Lara's line at the top of style.css as the single source; 2) title card: opaque paper background, slight drop shadow, subtitle back to regular weight, "Use arrow keys to navigate" with small ← → key icons; 3) layout: in Burnham scenes the point + label sit upper-left of centre; the narration sits under the label in the bottom-right half; the card under the narration; reading left→right, top→bottom; camera framing adjusted to make room; wide scenes keep narration bottom right; 4) place labels: a stronger paper halo so state/county borders don't cut through the text; no label overlapping a point or ring (Buckingham label vs the ad ring); 5) transcriptions: only the quoted passage, running text with normal wrapping, no highlight; trim the scan crop to the same lines with CSS (object-position / clip) where clean; ad card: selling phrases in a heavier weight (import EB Garamond 600), no highlight; 6) copy from the table verbatim (S3 card + caption, S5 Vigo line, S7 headline, S8–S11); 7) S8 camera zooms out to fit every county with settlement data; S9 shows the before-1784 layer (ctx.before1784, already loaded in data.js) first, then the cessions, as static end states; 8) S10: cession colours fade, last-residence circles; footnote marker ¹ and the small footnote; S11 closing text over softened circles; S12 Explore fades in (CSS opacity on the Explore UI, then toExplore()); 9) #k= for every scene, Skip, #explore; update the T-045 Result.
Don't: animate strokes, counters, fills, years (T-046); change Explore itself; add packages beyond the font files already installed; take screenshots; commit.
Output: edited web/src/story/*, layers/story.js, style.css, index.html; Result note in tasks/T-045-story-keyframes.md.
Report back: build status, headless pass (no console errors, #k= every scene, nothing overlapping at 3 window sizes), and the review list.
```

### B-062c addendum · coder (same run) · 2026-12-06 · T-045
**Status:** Lara's notes during B-062c (P-020) · done · output reviewed by Lara: ☐
```text
Add to B-062c (STORY.md updated): 1) S3 has no camera move: stay on the S2 view, Lexington stays labelled; the Hartford label grows to full size with "May 1775" under it, at the same level as Lexington's; "The Revolutionary War begins." fades and "At nineteen…" appears beneath, then the service card; 2) the land ad card shows in full, no scrolling (scale crop and type to fit; check at 1024 × 700); 3) S9: no year on screen; 4) in Explore, a "Revisit the story" button where "Skip to explore" was (story chrome position), replaying from S0; it is the one change to Explore's UI.
```
- 2026-12-06 addendum 2 (Lara): S10 footnote adds "and 18,894 widow files, are not mapped" (may change later).

### B-067 End-of-session record · scribe · 2026-12-06 · T-043–T-046 (logged as B-063 when sent; renumbered, B-063 is used by the last-residence session)
**Status:** CLAUDE.md rule 4 (end of session) · output reviewed by Lara: ☐
```text
Goal: Record this session's decisions and sample prompts (story mode, 2026-12-04 → 06).
Context: tasks/T-043-story-mode-master.md, T-044, T-045 (Result notes), T-046 (next); docs/STORY.md v5.2 (Notes on the copy); research/R15-story-v4-wording.md; log/PROMPTS.md B-060–B-062c (briefs already logged).
Do: 1) log/DECISIONS.md: story mode before Explore with step-through navigation; script-first workflow, storyboard PNGs superseded; beat 8 kept with lines undrawing into circles; settlement as a reveal, not a timeline; v5 keyframes then v5.1/v5.2 scenes (one click per scene, places and dates on the map, narration in IM Fell English italic set on the map, cards only for evidence); historian copy fixes (K5 two captures, K26 no 1869, K25/S9 "treaty by treaty" wording; "Hartford (now East Hartford)"); S10 footnote (widow files not mapped, may change); Lara's 2026-12-06 calls (wider Vigo zoom OK, S3a may scroll, Revisit reloads); 2) log/PROMPTS.md Sample prompts: P-015 onward for Lara's prompts this session (the T-043 request, the v5 rework, the on-map text note, the v5.1 and v5.2 notes), short quotes + Result lines, as in earlier entries; 3) mark B-060–B-062c statuses.
Don't: change code, STORY.md or task files; commit.
Output: edits to log/DECISIONS.md and log/PROMPTS.md.
Report back: the D- and P- numbers added.
```

### B-064 Story animation · coder · 2026-12-06 · T-046-story-animation.md
**Status:** under master plan T-043 (D-032) · output reviewed by Lara: ☐
```text
Goal: Animate the settled v5.2 scenes as a map documentary (guns.periscopic.com), per T-046, without changing copy, layout or Explore.
Context: tasks/T-046-story-animation.md (the spec, animations 1–8); docs/STORY.md "Scenes v5.2"; the T-045 build (web/src/story/*, layers/story.js) and its Result in tasks/T-045-story-keyframes.md.
Do: 1) add web/src/story/clock.js: one rAF clock that drives per-scene tweens and sets currentTime/reveal/asOf props, cancellable so a click or ← jumps to the end state; 2) build animations 1–7 in order; S7 uses one TripsLayer with per-journey start offsets (random rank, concave curve, ~10 s) and a counter tied to the same clock; 3) put durations and easing in config.js; 4) prefers-reduced-motion and mid-animation clicks land on each scene's end state; 5) keep #k=, Skip, Revisit and toExplore() routes matching a fresh #explore load; 6) run npm run build and a headless Chrome pass (console errors, #k= every scene, S7 frame rate logged via requestAnimationFrame timing, reduced motion emulated).
Don't: change copy, layout or Explore defaults; add packages (TripsLayer is in @deck.gl/geo-layers; if it isn't installed, stop and report); touch data pipelines; take screenshots; commit.
Output: edited/new files listed in T-046; a Result section in tasks/T-046-story-animation.md (what was built, S7 fps, anything left out, review list per scene).
Report back: build status, headless pass results, S7 fps, and the per-scene review list.
```

### B-065 Verify story animation · tester · 2026-12-06 · T-046-story-animation.md
**Status:** under master plan T-043 (D-032); T-046 "Done when" · output reviewed by Lara: ☐
```text
Goal: Independently verify the B-064 build against T-046 "Done when".
Context: tasks/T-046-story-animation.md (spec + coder's Result); git diff on web/src (story/*, layers/{story,native,settlements}.js, config.js).
Do: 1) npm run build; 2) headless Chrome on the dev server with your own script (don't reuse the coder's): console errors across S0→S12, #k= every scene, mid-animation clicks, reduced motion emulated; 3) S7 frame rate via rAF timing; 4) handoff routes (S12, Skip, #k=S12, #explore, Revisit) vs a fresh #explore load; 5) review the diff for Explore-default changes, copy changes, clock leaks (rAF left running after a jump or ←), and ← mid-animation.
Don't: edit production code (report fixes for the coder); take screenshots; commit.
Output: a Verification section appended to tasks/T-046-story-animation.md; any regression test scripts under web/tests/ only if the project already has that folder, else scratchpad.
Report back: pass/fail per Done-when item, S7 fps, and any defects with file:line and root cause.
```

### B-066 Story pacing · coder · 2026-12-06 · T-047-story-pacing.md
**Status:** under master plan T-043 (D-032); Lara's review of T-046 (2026-12-06) · output reviewed by Lara: ☐
```text
Goal: Re-pace the story per T-047: quick camera beats, S6+S7 and S11+S12 as single clicks, Burnham's line joining the others, the S12 hitch fixed.
Context: tasks/T-047-story-pacing.md (changes 1–8); docs/STORY.md "Scenes v5.3"; your T-046 build and the tester's Verification in tasks/T-046-story-animation.md (S12 hitch root cause).
Do: 1) changes 1–7 in order, timings in config.js; 2) change 8: play S0 → Explore end to end and tune so each scene's text has reading time and no wait is dead; list the final times; 3) keep #k= (S6 → S7, S12 → S11 end), Skip, Revisit, toExplore(), reduced motion, mid-click jumps; 4) npm run build and a headless pass (console, #k=, handoff frame times, S7 fps).
Don't: change copy (beats.js copy, STORY.md) or Explore; add packages; take screenshots; commit.
Output: edited files listed in T-047; a Result section in tasks/T-047-story-pacing.md with the timing table and a per-scene review list.
Report back: build status, headless results, worst handoff frame, the timing table, review list.
```

- Unlogged: two last-residence briefs (T-047-last-residence-layer), sent as B-063 (data-analyst) and B-064 (coder) at 14:07, are in `log/raw/2026-12-06_agent-briefs.md`. Their numbers clash with the logged B-064 and the T-047 name with T-047-story-pacing (B-066). That session logs them.

### B-067 Verify story pacing · tester · 2026-12-06 · T-047-story-pacing.md
**Status:** under master plan T-043 (D-032); T-047 "Done when" · output reviewed by Lara: ☐
```text
Goal: Independently verify the B-066 build against T-047 "Done when".
Context: tasks/T-047-story-pacing.md (spec, coder's Result + timing table); git diff on web/src (story/*, layers/story.js, config.js).
Do: 1) npm run build; 2) your own headless Chrome pass on the real GPU: console errors S0 → Explore, #k= every scene (S6 → S7 end, S11/S12 → Explore), mid-animation clicks and ←, reduced motion; 3) handoff frame times (none over 100 ms) and S7 fps; 4) handoff routes vs a fresh #explore load; 5) diff review: copy unchanged, Explore defaults unchanged, hidden Explore layers in the story not pickable or visible, no clock or timer leaks, the inline fade style cleaned up after handoff.
Don't: edit production code; take screenshots; commit; stop Lara's own dev servers.
Output: a Verification section appended to tasks/T-047-story-pacing.md; scripts in scratchpad.
Report back: pass/fail per Done-when item, worst handoff frame, S7 fps, defects with file:line and root cause.
```

### B-068 Story pacing rev 2: cutscene timing · coder (resumed B-066 run) · 2026-12-06 · T-047
**Status:** Lara's review of B-066 (2026-12-06; B-067 tester stopped, build superseded) · output reviewed by Lara: ☐
```text
Goal: Make the story play like a video intro: snappy camera cuts, overlapping text, → always to the next scene (T-047 "Rev 2").
Context: tasks/T-047-story-pacing.md "Rev 2" (rules 1–5); your B-066 build and timing table.
Do: 1) rules 1–4, all times in config.js; 2) storyCamera in main.js: linear/ease-out interpolation, no zoom arc; 3) → mid-animation goes to the next scene (end-state jumps stay for #k= and reduced motion); 4) update the timing table; 5) npm run build and a quick headless pass (console, #k=, handoff frame times, → spam through S0 → Explore without errors or stuck state).
Don't: change copy or Explore (main.js: storyCamera only); add packages; take screenshots; commit; stop Lara's dev servers.
Output: edited files; T-047 Result updated with the rev 2 timing table and review list.
Report back: build status, headless results, the new timing table.
```

### B-069 Verify story pacing rev 2 · tester · 2026-12-06 · T-047-story-pacing.md
**Status:** under master plan T-043 (D-032); T-047 "Done when" (replaces stopped B-067) · output reviewed by Lara: ☐
```text
Goal: Independently verify the B-068 build against T-047 "Done when" and Rev 2.
Context: tasks/T-047-story-pacing.md (spec, Rev 2, "Result, rev 2"); git diff on web/src (story/*, layers/*, config.js, main.js storyCamera).
Do: 1) npm run build; 2) your own headless Chrome pass on the real GPU: console errors S0 → Explore, #k= every scene, → mid-animation cuts to the next scene, ← mid-animation, → spam, reduced motion; 3) handoff frame times (none over 100 ms) and S7 fps; 4) handoff routes vs a fresh #explore load; 5) diff review: copy unchanged, Explore unchanged (main.js: storyCamera only), hidden Explore layers not visible or pickable during the story, no clock or timer leaks.
Don't: edit production code; take screenshots; commit; stop Lara's dev servers; leave your own vite or Chrome running.
Output: a Verification section appended to tasks/T-047-story-pacing.md.
Report back: pass/fail per Done-when item, worst handoff frame, S7 fps, defects with file:line and root cause.
```

### B-070 Last-residence people + one-place cards · data-analyst · 2026-12-06 · T-048-last-residence-layer.md
**Status:** Lara approved ("approving all coding briefs go", P-024) · output reviewed by Lara: ☐
```text
Goal: Export the list of veterans behind each last-residence circle, plus card data and scans for the one-place veterans (T-048 data contract).
Context: worktree ../revolutionary-xroads--last-residence, branch last-residence (data/ is a symlink to the main tree's). tasks/T-048 "Data contract"; T-031 Result + B-059 (the person rule and the county rollup behind last_residence.json); V01 §1.7; the existing veterans/ and scans/ exports; rx-pipeline/scripts/W01_scans.py.
Do: 1) in V01, a new section after 1.7: web/data/residents.json {place_id: [[naid, name, j]]}, with the same people and rule as last_residence.json; assert that the counts per place = n_veterans and the sum = 39,134; 2) add card records for the one-place veterans to veterans/{d}.json in the same shape (n_stops 1, the residence quote as the stop); 3) extend scans/{d}.json for the new NAIDs with W01 (the remote query as it is); 4) count the journey veterans whose last residence county ≠ the last stop of their journey, and print 5 examples; 5) print the file sizes before and after.
Don't: change the person rule, last_residence.json, journeys_county.json or existing card records; edit web/src; touch data/raw; download raw data; commit or push.
Output: edited V01 (run with nbconvert, revx kernel, the main tree's .venv), new and extended web/data files, "Result B-070" in tasks/T-048.
Report back: counts (people, j=1 / j=0), the mismatch count + examples, file sizes, how many new veterans have a quote or a scan, and anything odd.
```

### B-071 Explore: Last known residence layer · coder · 2026-12-06 · T-048-last-residence-layer.md
**Status:** Lara approved ("approving all coding briefs go", P-024) · output reviewed by Lara: ☐
```text
Goal: Build the Last known residence layer and its click flow in Explore, as T-048 "Flow" describes.
Context: worktree ../revolutionary-xroads--last-residence (web/node_modules installed). tasks/T-048 (Flow + Data contract); layers/story.js lastLayer + STORY.last (the S10 look); panel.js, county.js, drawer.js, main.js. residents.json and the one-place cards are being built in parallel by B-070: code to the contract, and test with the real files once they land (they are web/data/residents.json and the extended veterans/*.json).
Do: 1) a legend toggle between Journeys and Land for sale: turning it on hides the journeys, and ads can stay on; take the circles line out of the Journeys key and give the new entry an accurate key line; 2) the circles in their own layer (reuse the S10 style; share the constants, don't copy them); 3) circle click → the county panel in residence mode: "N veterans last lived here", rows like the journeys list, tag "journey" or no tag; 4) journey row → journeys back on, that veteran locked and flown to (as now); 5) one-place row → his card through loadVeteran / loadScans, plus one active point at his county; closing the card goes back to the list; 6) keep the story's S10/S11 working; update the METHOD text only where the end circles are described.
Don't: change data files or the pipeline; change the story scenes; add packages; take screenshots; commit or push.
Output: edited web/src files (+ new layers/residence.js), "Result B-071" in tasks/T-048.
Report back: build status, a headless check (no console errors, toggle, circle click, both row types, back and close), and what Lara should click to review.
```

### B-071a Residence layer: keys, method, zoom, back to the list · coder (resumed B-071 run) · 2026-12-06 · T-048
**Status:** Lara's review of B-071 (P-025) · output reviewed by Lara: ☐
```text
Goal: Apply Lara's B-071 review: legend copy, a METHOD entry, zoom on a circle click, shared circle style, and a way back to the residence list from a journey.
Context: your B-071 build; tasks/T-048.
Do: 1) Journeys key: "one line per veteran journey (total: 11,905)" (number from data) + "Circles: where journeys end, sized by number of veterans per county."; Last known residence key: "Circles: last known residence of 39,134 veterans, sized by number of veterans per county." (number from data); 2) METHOD entry "Last known residence": the rule (latest residence in the file; town rolled up to its county), veterans only, widow files and state-only places not mapped (counts from story_stats where available); 3) a circle click flies to fit that county (FOCUS, as the journeys county click does); 4) one shared circle style (fill/stroke opacities, width, radius) used by layers/story.js lastLayer and layers/residence.js; 5) journey row from a residence list: keep the residence county panel underneath with its header showing, as for one-place veterans; clicking that header goes back to the residence list (residence layer on again, journeys hidden, the same county, list scroll kept if cheap). Do it the simplest way: remember where the card came from in state rather than adding a new panel.
Don't: change data files or story scenes beyond the shared style; add packages; take screenshots; commit.
Output: edited web/src; Result B-071a appended in tasks/T-048.
Report back: build status, headless check of all five, and what Lara should click.
```

### B-070 Story pacing rev 3: smooth camera, S12 click back · coder (resumed B-066 run) · 2026-12-06 · T-047
**Status:** Lara's review of B-068 (2026-12-06) · output reviewed by Lara: ☐
```text
Goal: Make the camera smooth without losing the snap, and restore a separate last click before Explore (T-047 "Rev 3").
Context: tasks/T-047-story-pacing.md "Rev 3"; your B-068 build (now merged to main by Lara); tester's B-069 Verification (two cosmetic fixes).
Do: 1) storyCamera: ease-in-out, S4/S5 flyovers as one continuous path at constant zoom with labels timed to the path, other moves 600–900 ms; no snap when a move is interrupted; 2) split S11 / S12 as in Rev 3 (#k=, reduced motion, → cut and ← still work); 3) the two cosmetic fixes; 4) npm run build and a headless pass (console, #k=, → spam, handoff frames, camera velocity continuity: no frame-to-frame jump in view position over the flyovers).
Don't: change copy or Explore (main.js: storyCamera only); add packages; take screenshots; commit; stop Lara's dev servers.
Output: edited files; T-047 "Result, rev 3" with timing table and review list.
Report back: build status, headless results, timing table, review list.
```

### B-071 Verify story pacing rev 3 · tester · 2026-12-06 · T-047-story-pacing.md
**Status:** under master plan T-043 (D-032); T-047 "Done when" · output reviewed by Lara: ☐
```text
Goal: Independently verify the B-070 build against T-047 "Done when" and Rev 3.
Context: tasks/T-047-story-pacing.md (Rev 3, "Result, rev 3"); git diff on web/src (story/*, config.js, main.js storyCamera).
Do: build; your own headless pass on the real GPU: console S0 → Explore, #k= every scene (S11 end, S12 → Explore), → and ← mid-animation incl. mid-flyover, → spam, reduced motion; camera continuity over S4/S5 (no position/velocity jumps); handoff frames; handoff routes vs fresh #explore; diff: copy and Explore unchanged, main.js storyCamera only, no leaks.
Don't: edit production code; take screenshots; commit; stop Lara's dev servers; leave your own vite or Chrome running.
Output: Verification (rev 3) section in tasks/T-047-story-pacing.md.
Report back: pass/fail per item, defects with file:line and root cause.
```

### B-072 Story pacing rev 4: slow pan-out for his journeys · coder (resumed B-066 run) · 2026-12-06 · T-047
**Status:** Lara's review of B-070 (2026-12-06; B-071 tester stopped, build superseded) · output reviewed by Lara: ☐
```text
Goal: In S4 and S5, draw his line under one slow, decelerating pan-out instead of the camera following each stop (T-047 "Rev 4").
Context: tasks/T-047-story-pacing.md "Rev 4"; your B-070 build (storyCamera in main.js, flyover code in story.js).
Do: 1) per scene, compute the frame for its whole path (with narration room) and pan out to it with ease-out from the first stop, near-constant zoom; 2) draw the line hop by hop at a steady pace timed to finish with the pan; labels as the stroke reaches each stop; 3) keep Rev 3 behaviour elsewhere; 4) build + headless pass (console, #k=S4/S5, → and ← mid-draw, camera continuity, fps); update the timing table.
Don't: change copy or Explore (main.js: storyCamera only); add packages; take screenshots; commit; stop Lara's dev servers.
Output: edited files; T-047 "Result, rev 4".
Report back: build status, headless results, S4/S5 timings, review list.
```

### B-073 Story pacing rev 5: text pace, Vigo frame, Periscopic beats · coder (resumed B-066 run) · 2026-12-06 · T-047
**Status:** Lara's review of B-072 (2026-12-06) · output reviewed by Lara: ☐
```text
Goal: Slower text fades, a wider Vigo frame, no clipped labels in S5, and Periscopic-style beats for the all-journeys draws (T-047 "Rev 5").
Context: tasks/T-047-story-pacing.md "Rev 5"; your B-072 build; reference guns.periscopic.com (one arc at a time, then a few, then thousands; each arc eases in with a bright head that settles; the count climbs with each).
Do: 1) text fade/stagger times in config.js; 2) S5 end frame wider: narration clear of lines, card clear of labelled places (check at 1440×900 and 1280×800 by projecting label/line bounds vs the narration and card rects); 3) S5 labels: fixed side, never clipped by the window edge during the pan; 4) S7 and S11 draws with Periscopic beats (single → few → flood; per-line ease and bright head settling to the base colour; counter in step), S7 ~7–8 s, S11 shorter; 5) build + headless pass (console, #k=, → / ← mid-draw, S7 fps, label-in-window and overlap checks).
Don't: change copy or Explore (main.js: storyCamera only); add packages; take screenshots; commit; stop Lara's dev servers.
Output: edited files; T-047 "Result, rev 5" with timings.
Report back: build status, headless results incl. overlap/clip checks, timings, review list.
```

### B-074 Story pacing rev 6 · coder (resumed B-066 run) · 2026-12-06 · T-047
**Status:** Lara's review of B-073 (2026-12-06) · output reviewed by Lara: ☐
```text
Goal: Apply T-047 "Rev 6": slower fades on the title card and every card, S7 counting from 1, lines that stay drawn, an ease-in-out draw rate, Vigo's label on the right.
Context: tasks/T-047-story-pacing.md "Rev 6"; your B-073 build.
Do: 1) find why the title card and card fades didn't slow (likely style.css transitions) and fix there; 2) S7: Burnham = 1, counter 1 → 11,905; 3) remove the bright head and any trail fade; drawn lines stay at the base colour; 4) start times on an ease-in-out curve (slow, ramp, slow), no solo stage, same for S11; 5) Vigo label + date on the right, Edgar left, no overlap; 6) build + quick headless pass (console, #k=, → / ←, S7 fps, label overlap).
Don't: change copy or Explore; style.css transition times only; add packages; take screenshots; commit; stop Lara's dev servers.
Output: edited files; T-047 "Result, rev 6".
Report back: build status, headless results, what changed, review list.
```

### B-075 Story pacing rev 7: smooth first push-in, → completes the scene · coder (resumed B-066 run) · 2026-12-06 · T-047
**Status:** Lara's review of B-074 (2026-12-06) · output reviewed by Lara: ☐
```text
Goal: Smooth the S0 → S1 push-in and make → mid-animation finish the current scene, the next → advance (T-047 "Rev 7").
Context: tasks/T-047-story-pacing.md "Rev 7"; your B-074 build.
Do: 1) S1 push ease-in-out ~1.6–2 s via storyCamera, title card fading as it starts; S1 label/narration/card times follow; 2) next(): if the scene is playing, jump to its end state; else go to the next scene (wheel/swipe and click the same); 3) build + quick headless pass (console, → mid-scene in every scene lands on its end state then the next → advances, ← mid-scene, → spam reaches Explore, reduced motion, #k=).
Don't: change copy or Explore; add packages; take screenshots; commit; stop Lara's dev servers. Keep it quick.
Output: edited files; T-047 "Result, rev 7".
Report back: build status, headless results, review list.
```
