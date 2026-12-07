## 06:16:48 — coder

```text
Goal: give every migration leg a decade and every state a people-weighted hub position.
Context: tasks/T-013-v00-decade-hubs.md; T-005 for the current export; docs/DATA.md. Kernel: revx (.venv).
Do: per T-013. Re-run V00 top to bottom; assertion cells as listed.
Don't: touch web/src or other web/ code; edit A*, B01, C01, D01, E01 notebooks, rx/, config.py, data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data.
Output: files in T-013; T-013 Result section filled in.
Report back: moves per decade (dated vs application), file sizes, totals check, any hub outside its state.
```

## 06:16:50 — coder

```text
Goal: gap-free earth-toned relief and borders clipped to the coast.
Context: tasks/T-014-e01-land-mask-earth.md; T-006, T-010, T-011 for the current notebook. Kernel: revx.
Do: per T-014. Download only Natural Earth 10m land. Re-run E01 top to bottom.
Don't: touch web/src; edit other notebooks, rx/, config.py or data/processed; change water.topojson geometry; use any ML/LLM model; commit or push.
Output: files in T-014; Result section filled in; preview PNG (relief + borders) in your scratch folder.
Report back: transparent-pixel counts before/after on land, relief.png size, border feature counts before/after, preview path.
```

## 06:16:51 — coder

```text
Goal: drop the steamboat rivers from layer 6 data and bake in the MVP filters.
Context: tasks/T-015-d01-routes-only.md; T-009, T-011. Kernel: revx.
Do: per T-015. Re-run D01 top to bottom.
Don't: touch web/src; edit other notebooks, rx/, config.py, data/raw or data/processed; commit or push.
Output: files in T-015; Result section filled in.
Report back: counts by kind × decade before/after.
```

## 06:16:55 — researcher

```text
Goal: pick the source for dated settlements (post offices) and a "city" tier, 1763–1840.
Context: tasks/T-012-refine-master.md (B1, D-026); map extent in web/data/relief_bounds.json (`extent`). Lara's leaning: post offices for settled places, period Census urban threshold (≥ 2,500) for cities; UN Degree of Urbanisation is a modern grid method.
Do: 1) Blevins & Helbock "US Post Offices" (Harvard Dataverse): licence, fields (established/discontinued dates, coordinates, geocode precision), rows with established ≤ 1840 inside the extent, file size, download URL. 2) Census urban places ≥ 2,500 by decade 1790–1840 (e.g. Gibson 1998, Census working paper 27; or another public-domain table): licence, coverage, whether coordinates exist or must be geocoded. 3) One paragraph on the UN Degree of Urbanisation and why/why not. 4) Recommend one combination and how it maps to fields: place, lat, lon, year_established, year_discontinued, kind (post_office / urban_2500), population by decade.
Don't: download more than metadata and a small sample (≤ 5 MB) to the scratch folder; write outside research/; use Native Land or NHGIS (no redistribution).
Output: research/R9-settlements.md (short: table + recommendation + Chicago author-date citations).
Report back: recommendation in 3 lines, row counts, licence of each.
```

## 06:16:59 — historian

```text
Goal: close three gaps in the Native layers so they read honestly.
Context: tasks/T-012-refine-master.md (B2, D-028); docs/PLAN.md §2; research/R1, R4, R7; web/data/reservations.json (66 rows, 17 end 1831–40). Royce starts at 1784 federal treaties; no New England, no NY state cessions.
Do: 1) Layer 2 name: Lara wants something like "pre-Revolution Native territories" but Royce shows land not yet ceded, by year. Propose 3 accurate titles + one-line subtitles; recommend one. 2) Indian Territory removal destinations 1830–40 (Cherokee, Creek, Choctaw, Chickasaw, Seminole, plus northern removals to KS/IA): dates assigned, nations, and any public GIS/boundary source (licence) so the layer shows relocation, not only loss. 3) The east: is there any reusable dataset of colonial-era (pre-1784) Native land cessions? If not, draft 2 sentences of page text for a zone east of the 1763 Proclamation / 1768 Fort Stanwix lines marked "taken before 1784, not mapped by Royce".
Don't: use Native Land Digital or Whose Land; paraphrase Native voices; write outside research/.
Output: research/R10-native-gaps.md with Chicago author-date citations.
Report back: recommended title, removal-destination source (or none), east wording.
```

## 06:18:28 — coder

```text
Goal: build the dated settlements file (post offices + Census urban places ≥ 2,500), 1763–1840.
Context: tasks/T-016-s01-settlements.md; research/R9-settlements.md; extent in web/data/relief_bounds.json. Kernel: revx.
Do: per T-016. Download only the post-office file and the Gibson tables.
Don't: touch web/src or any other notebook, rx/, config.py, data/processed; use a web geocoder or any ML/LLM model; commit or push.
Output: files in T-016; Result section filled in.
Report back: counts by kind × decade, file size, unmatched urban names.
```

## 06:39:05 — coder

```text
Goal: date removal-destination polygons as assignments and add a "Taken before 1784" zone.
Context: tasks/T-021-c01-destinations-east.md; research/R10-native-gaps.md, destinations_R10.csv; T-007, T-010, T-011. Kernel: revx.
Do: per T-021. Re-run C01 top to bottom.
Don't: touch web/src or other notebooks, rx/, config.py; write to data/raw (read NE land remotely as E01 does); use any ML/LLM model; commit or push.
Output: files in T-021; Result filled in; preview PNG in scratch.
Report back: re-dated counts, overlap report, before-1784 area, preview path.
```

## 08:26:25 — coder

```text
Goal: finish T-016 by reading the post-office file remotely instead of saving it.
Context: tasks/T-016-s01-settlements.md (incl. the 2026-11-24 change); research/R9-settlements.md; research/urban_places_gibson.csv (done); E01 for the remote-read pattern. Kernel: revx.
Do: steps 2–4 of T-016. Resolve Sherburne/Nantucket and Alexandria VA/DC as one place each, noted.
Don't: write to data/raw; touch web/src or other notebooks, rx/, config.py; use a web geocoder or any ML/LLM model; commit or push.
Output: files in T-016; Result updated.
Report back: counts by kind × decade, file size, unmatched urban names.
```

## 08:26:27 — coder

```text
Goal: turnable, tiltable stack with plane outlines, stretching dotted guides, hover focus, and one decade slider for all layers.
Context: tasks/T-017-stack-camera-focus.md; tasks/T-012-refine-master.md (C1–C3, C7); web/README.md; new data shapes in T-013 Result. Reference look: exploded axonometric urban-analysis plates (numbered planes, dotted vertical guides).
Do: per T-017. Run npm run build and check in a browser (vite dev/preview); take screenshots.
Don't: edit web/data or notebooks; redesign L4 beyond making it render (T-018); restyle type/layout beyond what T-017 lists; add dependencies without saying why; commit or push.
Output: changed web files; T-017 Result section; screenshots in your scratch folder.
Report back: what changed per step, build result, screenshot paths, anything left undone.
```

## 08:26:30 — historian

```text
Goal: sourced vertices for the 1763 Proclamation line and 1768 Fort Stanwix line (plus De Vorsey's southern treaty lines if they bound the zone), each with method and uncertainty.
Context: tasks/T-022-trace-pre1784-lines.md step 1; research/R10-native-gaps.md §3; R7; extent in web/data/relief_bounds.json.
Do: per T-022 step 1. Prefer treaty/survey calls (described) over map reading (mapped); mark every joined stretch extrapolated with an honest uncertainty_km.
Don't: use Native Land Digital or Whose Land; invent points without an anchor; write outside research/.
Output: the two files above, Chicago author-date.
Report back: vertex counts per line by method, the largest uncertainties and where.
```

## 08:31:49 — historian

```text
Goal: coordinates for the 12 unmatched Gibson urban places and 2 bad matches, so every city tier place is drawn.
Context: tasks/T-016-s01-settlements.md (Result); research/urban_places_gibson.csv.
Do: one row each for Gloucester MA, St. Louis MO, Moyamensing PA, Northern Liberties PA, Southwark PA, Beverly MA, Cumberland RI, Bath ME, Lynchburg VA, Petersburg VA, Portsmouth VA, Wheeling (VA in 1790–1840), plus corrected points for Richmond VA and Fredericksburg VA: place, state, lat, lon (historic town centre, 4 decimals), source (USGS GNIS feature id or other public-domain gazetteer), note. Also verify "Sherburne renamed Nantucket in 1795" with a citation.
Don't: write outside research/; use Native Land or NHGIS.
Output: research/urban_coords_override.csv + one line per check in a short addendum to research/R9-settlements.md.
Report back: rows written, any place you couldn't place, the Sherburne check.
```

## 08:32:25 — coder

```text
Goal: a readable, directional migration layer with hub isolation and tooltips; a default view where the planes separate.
Context: tasks/T-018-migration-redesign.md (incl. added steps 7–9); T-017 Result and screenshots (scratch folder /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/4e78ca2c-96a6-4344-92f6-fef3bdec0221/scratchpad/02-exploded.png); T-013 Result for the data shape; dataviz skill for the palette check.
Do: per T-018. Build, check in headless Chrome as T-017 did, take screenshots.
Don't: edit web/data or notebooks; change L2/L5/L6 (T-019); add dependencies without saying why; commit or push.
Output: changed web files; T-018 Result; screenshots (default view, 1790s, 1830s, hovered hub + tooltip) in scratch.
Report back: palette + validator result, threshold chosen, how direction is drawn, screenshot paths, anything left.
```

## 08:37:53 — coder

```text
Goal: turn research/pre1784_lines_R11.csv into line geometry and fill the before_1784 zone, with uncertainty per piece.
Context: tasks/T-022-trace-pre1784-lines.md step 2; research/R11-pre1784-lines.md (segment rule, open ends, which lines bound the zone); T-021 Result (zone code already in C01). Kernel: revx.
Do: per T-022 step 2. Segment = weaker method + larger uncertainty of its ends; floor uncertainty at 3 km (most vertices not yet GNIS-checked). Between described vertices on one named river, follow Natural Earth river geometry (remote read, as E01) where it exists, else straight. Zone edge = Fort Stanwix → Donelson → Lochaber → Hard Labour → Augusta lines; Proclamation 1763 kept as a reference line only. Drop augusta_1773 seq 4 unless a closure needs it (then flag it). Bucket zone pieces low ≤ 10 km < medium ≤ 25 km < high; note text names each extrapolated stretch. Add page note: "Cessions of 1775–83 (Henderson, DeWitt's Corner, Long Island of Holston, Augusta 1783) are not yet drawn."
Don't: write to data/raw; touch web/src or other notebooks; invent vertices; commit or push.
Output: files in T-022; Result filled in; preview PNG in scratch (zone by uncertainty + lines).
Report back: zone area by uncertainty bucket, closures assumed, preview path.
```

## 08:38:28 — coder

```text
Apply research/urban_coords_override.csv in rx-pipeline/notebooks/S01_settlements.ipynb (overrides win over the exact-name match; keep `coord_source` and an `unverified` flag for Moyamensing and Southwark). Context: tasks/T-016-s01-settlements.md and its Result; research/R9-settlements.md §5. Kernel: revx. Re-run S01 top to bottom; all checks pass; every Gibson place drawn; update web/data/settlements.json and the T-016 Result. Don't touch web/src, other notebooks or data/raw; no git commit or push. Report back: urban places per census year, file size.
```

## 08:45:33 — coder

```text
Goal: Native layers in one madder family with destinations and the before-1784 zone; a dated settlement and routes layer; three L4 fixes.
Context: tasks/T-019-native-settlement-layers.md (parts a, b, update 6–8); T-021, T-022 and T-016 Results for data fields; research/R10-native-gaps.md (titles, page text); T-018 Result (layer order, palette, hover). Screenshot setup from T-018: /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/4e78ca2c-96a6-4344-92f6-fef3bdec0221/scratchpad/t018/shoot.cjs.
Do: per T-019. Build, check in headless Chrome as before; screenshots 1800, 1830, 1840 and a hovered destination polygon.
Don't: edit web/data or notebooks; restyle type/layout; commit or push.
Output: changed web files; T-019 Result; screenshots in the scratch folder.
Report back: what changed, settlement dot counts drawn per decade, screenshot paths, anything left.
```

## 09:15:15 — historian

```text
Goal: add the 1775–83 cessions so the "Taken before 1784" zone matches its label, and settle what northern New York was in 1784.
Context: research/R11-pre1784-lines.md, pre1784_lines_R11.csv (same columns, same method/uncertainty rules); tasks/T-022-trace-pre1784-lines.md Result (assumed closures); research/R10-native-gaps.md.
Do: 1) Trace Henderson/Sycamore Shoals 1775, DeWitt's Corner 1777, Long Island of Holston 1777, Augusta 1783 (and any other 1775–83 cession that moves the zone edge west), each vertex anchored. Skip any area a Royce polygon already covers, and say so. 2) Northern NY: the T-022 zone runs due north from Wood Creek (assumed). Say who held that land in 1784 and when/how it was taken (e.g. NY state treaties 1788–97, Seven Nations of Canada 1796, colonial patents in the Champlain/Lake George corridor). Recommend a cited zone edge for the north or "leave open".
Don't: use Native Land Digital or Whose Land; invent vertices; write outside research/.
Output: rows appended to pre1784_lines_R11.csv; addendum in R11.
Report back: vertices per new line by method, largest uncertainties, the northern NY finding and recommended edge.
```

## 09:19:12 — tester

```text
Goal: verify the viz against the "Done when" of T-017, T-018, T-019 and the master plan T-012.
Context: those task files in tasks/ and their Results; web/README.md; screenshots and scripts in /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/4e78ca2c-96a6-4344-92f6-fef3bdec0221/scratchpad/ (t018/, t019/; shoot.cjs shows the headless Chrome setup). Data tasks T-013–T-016, T-021, T-022 already passed their notebook assertions.
Do: npm run build; run the page (vite preview) in headless Chrome as T-018 did; check each Done-when item with a screenshot; check reduced motion, keyboard (Esc), console errors, hover focus clearing, decade slider at every decade (no exceptions), layer toggles, tooltip text against the data for 3 random hubs and 3 destinations; check Lara's original asks list in T-012 "Done when". Root-cause any failure.
Don't: edit production code in web/src (report fixes for the coder); edit web/data or notebooks; commit or push.
Output: a "Verification" section appended to tasks/T-012-refine-master.md (pass/fail per item, evidence path, root cause + suggested fix for failures).
Report back: pass/fail counts, each failure in one line, screenshot folder.
```

## 09:40:32 — coder

```text
Goal: rebuild before_1784 with the 1775–83 lines and northern New York left open.
Context: research/R11-pre1784-lines.md "Addendum (2026-11-24)" (new zone edge, segment notes, northern NY note text); research/pre1784_lines_R11.csv (160 rows); tasks/T-022-trace-pre1784-lines.md Result + Decision. Kernel: revx.
Do: 1) New edge per the addendum: Fort Stanwix → Ohio to Cumberland mouth → Cumberland to Cumberland Gap → NC 1777 → Caesars Head + flagged ~14 km NC–SC join → DeWitt's Corner → augusta_1773_royce7 → Augusta 1763. Donelson, Lochaber, Hard Labour become interior lines (kept, role = interior). Drop augusta_1773 seq 4. Snap `mapped` vertices to the full-resolution Royce edges. 2) Northern NY: remove the due-north closure; zone stops at Wood Creek; add a `north_open` note feature/field with the addendum's text (cite start pages only). 3) Add a flag MAINE_VT_OPEN (default False) that, when True, removes interior Maine and Vermont the same way, with a note; don't switch it on. 4) Same uncertainty buckets, 3 km floor, notes, checks.
Don't: write to data/raw; touch web/src or other notebooks; invent vertices; git commit or push.
Output: files in T-022; Result updated; preview PNG in the session scratch folder /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/4e78ca2c-96a6-4344-92f6-fef3bdec0221/scratchpad/.
Report back: zone area by bucket (before/after), closures still assumed, area Maine+VT would remove, preview path.
```

## 09:56:04 — scribe

```text
Goal: record this session's decisions and bring PLAN.md and DATA.md up to date.
Context: tasks/T-012-refine-master.md (D-024–D-028 drafted there) and the Results of T-013–T-019, T-021, T-022; log/PROMPTS.md B-025–B-041; research/R9, R10, R11 and their addenda.
Do: 1) Add to log/DECISIONS.md, same format as existing entries: D-024 agents write viz code this pass; D-025 migration on the decade timeline (reverses D-016; decade = dated year else application year; 514 legs with no year excluded and counted on the page); D-026 settlement layer returns (reverses D-019): post offices (Blevins & Helbock, CC0) + Census urban places ≥ 2,500 (Gibson 1998), UN Degree of Urbanisation rejected; merged with routes as layer 6 "Settlement and routes"; D-027 steamboat rivers dropped from layer 6, canals kept; D-028 Native layers one madder family; layer 2 "Native land not yet ceded", layer 5 "Native land ceded" (Lara asked for "pre-Revolution Native territories"; rejected as inaccurate per R10); removal destinations dated by assignment (R10, destinations_R10.csv); D-029 data/raw stays write-protected; agents read new sources remotely (Natural Earth land, post offices); D-030 "Taken before 1784" zone traced from colonial treaty lines 1768–1777 with uncertainty hatching (Lara); northern NY, Maine and Vermont left open with notes (Lara, option 2); D-031 migration hubs at people-weighted state centres; origin colour for all flows; default = largest 40 flows per decade. Also record: master-plan approval model (Lara approves T-012 only; orchestrator dispatches sub-briefs); tester run stopped by Lara, deferred.
2) docs/PLAN.md: layer table (6 = Settlement and routes; 2/5 titles), §1 sources (post offices, Gibson, NE land, R10/R11), §3 Time (one decade timeline, Act markers), §4 files (settlements.json, before_1784, before_1784_open, flows/nodes shape), §6 workstreams status; add "Open for Lara's Native pass": coastal Maine/older Vermont back into zone, force NC–SC join to high, 19 unverified destination rows, 1836 map check by eye, one-day-early cession dates, area 492 attribute.
3) docs/DATA.md: short notes on settlements caveats (geocoded offices skew long-lived; 1840 Gibson top-100 + carried; 2 unverified Philadelphia points) and the migration decade caveat (undated legs take the application year, so the 1830s/1840s spike is partly filing date).
4) log/PROMPTS.md: leave the "output reviewed by Lara: ☐" boxes untouched; change nothing else.
Don't: change code, data or task files; invent decisions; keep docs short (decisions and why).
Output: the files above.
Report back: decision IDs added, PLAN sections changed.
```

## 11:55:08 — coder

```text
Approved task: tasks/T-023-camera-labels-moire.md (read it first). Brief B-043, verbatim:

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

Notes from the orchestrator: the moiré cause is fillPatternSizeUnits: 'pixels' hatches (L5-reservations.js, NATIVE in config.js, hatch swatches in ui.js) — the screen-fixed pattern slides over the moving plane. The camera uses deck.gl Deck with initialViewState; to animate you'll need to manage viewState (or setProps initialViewState with transitionDuration/transitionInterpolator + easing) — note the camera has `position: [0,0,GAP_M*2.5]` orbit offset; when collapsed the orbit offset should go to 0 so top-down fit is centred on plane 01. Use WebMercatorViewport.fitBounds from @deck.gl/core for the fit. Check in headless Chrome against vite preview as earlier tasks did; capture collapsed, exploded, and a layer-5 close-up. Report no screenshots of absolute paths shortened — give full paths.
```

## 11:58:16 — coder

```text
Approved task: tasks/T-023-camera-labels-moire.md (read it first). Brief B-043, verbatim:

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

IMPORTANT: a previous coder run was stopped partway. It already edited web/src/config.js, frames.js, layers/L5-reservations.js and stack.js (uncommitted). Run `git diff web/src` first, keep what's correct, fix what isn't, and finish the rest (ui.js legend + Reset button + collapse fit, main.js camera/viewState, index.html). Don't touch log/PROMPTS.md.

Notes: moiré cause is fillPatternSizeUnits: 'pixels' hatches (L5, NATIVE in config.js, hatch swatches in ui.js). Camera: deck.gl Deck with initialViewState and orbit offset `position: [0,0,GAP_M*2.5]`; when collapsed the offset should go to 0 so the top-down fit centres on plane 01. Use WebMercatorViewport.fitBounds from @deck.gl/core. Test in headless Chrome against vite preview as earlier tasks did; capture collapsed, exploded and a layer-5 close-up. Give full absolute screenshot paths.
```

## 12:02:35 — web-fetch

```text
Read https://docs.github.com/en/pages and its relevant subpages, especially https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages and https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site and any troubleshooting page for Actions-based Pages deploys.

Context: a public repo in a GitHub organization (a class org) deploys a Vite site with a GitHub Actions workflow. Pages is enabled with build_type=workflow. In a single job, actions/upload-pages-artifact@v5 succeeds (artifact "github-pages", 8.7 MB, visible via the API), but actions/deploy-pages@v5 in the same job logs "Found 0 artifact(s)" then "No artifacts named github-pages were found for this workflow run". Before Pages was enabled the same step found 1 artifact but got a 404.

Report concisely:
1. The documented recommended workflow structure (jobs, needs, permissions, environment, which actions and versions).
2. Requirements: permissions, the github-pages environment, branch protection rules, org-level settings or policies that can block Pages deploys, artifact requirements (size, format, tar, symlinks, file count limits).
3. Anything in the docs that explains or addresses the artifact-not-found error.
4. Usage limits (site size, bandwidth, deploy timeout).
Quote key lines and give the URLs of the pages they came from.
```

## 12:19:23 — coder

```text
Approved follow-up to tasks/T-023-camera-labels-moire.md (read its Result first). Brief B-044, verbatim:

Goal: layer 5 (ceded) reads clearly different from layer 2 (held) while both stay in the madder family.
Context: T-023 Result; L5-reservations.js, config.js COLORS/NATIVE, ui.js legend.
Do: 1) L5 ceded: thin madder outlines, no fill (keep a 1/255 fill for hover). Before-1784 zone: pale
   warm-neutral tint, uncertainty as 3 alpha steps. 2) Legend swatches match. 3) Make the "high"
   uncertainty level visible (map and swatch). 4) Plane names don't clip: right-align to the frame
   corner or shorten at small zoom.
Don't: hatches in pixel units; touch web/data; commit or push.
Output: web/src changes; append to T-023 Result; screenshots collapsed + exploded in scratch.
Report back: files changed, before/after screenshot paths.

Notes: the T-023 changes are uncommitted in web/src; build on them. Don't edit log/PROMPTS.md. Keep the outline legible against L2 when collapsed (check line width/alpha so ceded edges read over the solid held fill). Test in headless Chrome against vite preview as before; give full absolute screenshot paths. Use the scratchpad folder /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/617ad6b2-1169-41ce-b560-e709248b02d6/scratchpad/t023b/.
```

