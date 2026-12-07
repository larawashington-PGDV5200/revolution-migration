## 11:36:22 — scribe

```text
Goal: record this session (2026-11-22/23, the axonometric pivot) in the project logs.
Context: docs/PLAN.md (revised); log/raw/2026-11-23_c5bc7514.md (prompts logged since /log on; earlier prompts are summarised below); log/PROMPTS.md (B-013–B-022 already logged); research/R6, R7; tasks/T-004–T-009.
Do: add decisions to log/DECISIONS.md: (1) final output = exploded axonometric of 6 layers, interactive web, built in deck.gl; (2) Native research back in scope as layers only (relaxes D-012; no joins): L2 = "land not yet ceded to the US (Royce 1899)" with R7 fixes, empty areas disclaimed; Whose Land and Native Land rejected; (3) migration = every documented move in the claims, all claim types, all at once with Pension Acts as markers/filter, per-person paths; no decade bins (S3: median range 65 yrs, 81% end at application year); decade slider only for dated layers 2/5/6; (4) map extent = wherever data has activity; flows state→state with county drill-down; (5) land ads: MVP circles by number of ads; $/acre in nominal USD per PLAN §3a, only where stated, later; (6) settlement/post-office layer cut; (7) Atack used with citation, Lara emails him; (8) agents write the remaining data notebooks (T-005–T-009), streamlined, markdown only to describe data — exception to D-009; (9) Lisa Brooks not labelled Native-authored (identity disputed by Odanak and Wôlinak leaders); (10) OCR pin added to config.py; revx (.venv) kernel registered. Add one sample prompt (the 2026-11-22 axonometric brief, quoted short) as the next P-number.
Don't: edit any file other than log/DECISIONS.md and log/PROMPTS.md; change briefs already logged; tick anything as reviewed.
Output: those two files, same format as existing entries.
Report back: decision IDs added.
```

## 11:37:05 — coder

```text
Approved brief B-016 (log/PROMPTS.md), task tasks/T-005-v00-export-migration.md. Read CLAUDE.md, the task file, docs/PLAN.md and docs/DATA.md first.

Goal: export every documented move in the claims as flows, nodes and per-person paths.
Context: tasks/T-005-v00-export-migration.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-005.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/V00_export.ipynb; web/data/flows.json, nodes.json, paths.json
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.

Other agents are working in parallel on E01/C01/B01/D01 notebooks; touch only your listed files.
```

## 11:37:08 — coder

```text
Approved brief B-017 (log/PROMPTS.md), task tasks/T-006-e01-base-layers.md. Read CLAUDE.md, the task file, docs/PLAN.md and docs/DATA.md first.

Goal: build relief, water and period borders for layer 1.
Context: tasks/T-006-e01-base-layers.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-006.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/E01_base.ipynb; web/data/relief.png, relief_bounds.json, water.topojson, borders.topojson
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.

Other agents are working in parallel on V00/C01/B01/D01 notebooks; touch only your listed files.
```

## 11:37:11 — coder

```text
Approved brief B-018 (log/PROMPTS.md), task tasks/T-007-c01-native-layers.md. Read CLAUDE.md, the task file, docs/PLAN.md and docs/DATA.md first.

Goal: build layers 2 and 5 from Royce, R1, R4/T-002 and R7.
Context: tasks/T-007-c01-native-layers.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-007.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/C01_native.ipynb; web/data/native_land.topojson, reservations.json, removal_routes.topojson
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.

Other agents are working in parallel on V00/E01/B01/D01 notebooks; touch only your listed files.
```

## 11:37:15 — coder

```text
Approved brief B-019 (log/PROMPTS.md), task tasks/T-008-b01-land-ads.md. Read CLAUDE.md, the task file, docs/PLAN.md and docs/DATA.md first. Per project memory: query Hugging Face datasets remotely; save only filtered interim tables, no full raw downloads.

Goal: count land ads per place named, for the MVP circles.
Context: tasks/T-008-b01-land-ads.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-008.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/B01_ads.ipynb; data/interim/ads.parquet; web/data/ads_places.json
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.

Note: the historian's currency check (B-021) is running in parallel and has not returned. Leave $/acre (usd_per_acre or equivalent) null for every ad; keep price_as_stated and currency_as_stated. Other agents are working on V00/E01/C01/D01; touch only your listed files.
```

## 11:37:18 — coder

```text
Approved brief B-020 (log/PROMPTS.md), task tasks/T-009-d01-infrastructure.md. Read CLAUDE.md, the task file, docs/PLAN.md and docs/DATA.md first.

Goal: build dated transport lines to 1840 for layer 6.
Context: tasks/T-009-d01-infrastructure.md; docs/PLAN.md; docs/DATA.md. Kernel: revx (.venv).
Do: per T-009.
Don't: edit A* notebooks, rx/, config.py or anything in data/raw or data/processed; use any ML/LLM model; commit or push. Markdown only to describe the data (source, grain, counts, caveats); no exercises. In DuckDB cast DOUBLE dates to int before `//`.
Output: rx-pipeline/notebooks/D01_infrastructure.ipynb; web/data/infrastructure.topojson
Report back: counts from the Done-when checks, anything that contradicts the plan, open questions.

Other agents are working in parallel on V00/E01/C01/B01 notebooks; touch only your listed files.
```

## 11:37:23 — historian

```text
Approved brief B-021 (log/PROMPTS.md). Read CLAUDE.md first.

Goal: verify each state's rating of the Spanish dollar (shillings per dollar) for converting land-ad prices to $/acre.
Context: docs/PLAN.md §3a; research/R7-layers-history.md (rates marked partial).
Do: confirm rates for VA, MD, DE, NC, GA, SC (and recheck New England, NY, PA, NJ, sterling) by period 1770–1810, from McCusker (1978) or another primary/standard source; note when each state's rating changed and when dollars replaced pounds in practice; how to treat Continental and state paper 1776–81 and 1785–89.
Don't: write files other than the two outputs; use rates from memory without a cited source; mark anything verified you haven't read.
Output: research/R8-currency-rates.md (method + Chicago author-date); research/currency_rates_R8.csv (state, from_year, to_year, shillings_per_dollar, usd_per_pound, status, source).
Report back: the table, unverified rows and why, any change to the PLAN §3a method.
```

## 17:03:32 — coder

```text
Goal: make the E01 and C01 TopoJSON outputs decode correctly and give the hillshade visible relief.
Context: tasks/T-010-topojson-hillshade-fix.md (the bug and where it is); T-006 and T-007 for the original specs and counts. Kernel: revx (.venv). topojson-client is installed in web/node_modules.
Do: per T-010. Fix to_topojson/read_topojson (E01) and topo_encode/topo_decode (C01), re-run both notebooks top to bottom, add the node topojson-client check, tune the hillshade. Then commit only the T-010 files with a short message, no Claude attribution. If git commit is blocked by permissions, stage those files instead and say so.
Don't: touch web/src, web/index.html or any other web/ code; edit A*, B01, D01 or V00 notebooks, rx/, config.py, data/raw or data/processed; use any ML/LLM model; push. Markdown only to describe the data.
Output: the files in T-010 "Files"; the T-010 Result section filled in; hillshade preview PNG in your scratch folder.
Report back: counts before/after per object, the check result, z_factor and stretch chosen, preview path, commit hash (or "staged, commit blocked").
```

## 18:25:24 — coder

```text
Goal: clip every map layer to the topography extent, downsample relief.png, and make the Great Lakes transparent in it.
Context: tasks/T-011-shared-extent-relief.md; T-006, T-007, T-009, T-010 for the current notebooks. Kernel: revx. topojson-client in web/node_modules.
Do: per T-011. Re-run E01, C01, D01 top to bottom; keep the T-010 topojson-client check and extend it to assert all coordinates fall inside the extent. Stage only the T-011 files.
Don't: touch web/src or other web/ code; edit A*, B01, V00 notebooks, rx/, config.py, data/raw or data/processed; use any ML/LLM model; commit or push.
Output: files in T-011; T-011 Result section filled in; relief preview PNG in your scratch folder.
Report back: feature counts before/after per object, relief.png size and dimensions, the check result, preview path.
```

