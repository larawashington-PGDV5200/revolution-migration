# T-031 Service years fix + last-known-residence export

Written 2026-12-03 by the orchestrator under master brief T-026 (Lara: "do all the fixes before storyboard"; story beat 7 needs the new data).

## Brief
```text
Goal: Fix service-year extraction in A05 and export a last-known-residence table for story beat 7 and the explore map.
Context: docs/STORY.md (v3, beats 2 and 7); A05_residences.ipynb (service section → data/interim/service.parquet → households.service_start/end); A08; V01_journeys.ipynb; T-025 Result + addendum B-046a for the year rules already in A05.
Do: 1) find why service years miss enlistment years written before the trigger (Burnham 54114332: "about the 12th or 15th of May 1775. he enlisted" → A05 gives 1779–1779 from "1779 when he again entered into the service"); fix so start = earliest and end = latest plausible service year (1775–1783) across all service mentions in the declaration, pre- and post-trigger, with the T-025 guards ("until", next statement); print before/after counts (files with service years, start-year histogram, start = end share) and read 15 changed rows; 2) rerun A05 → A08 → V01; 3) add a last-known-residence export (in V01 or a new V03_residence.ipynb, your call) → web/data/last_residence.json: one row per place (town or county precision only) with lon, lat, label, state, precision, n_veterans, n_widow_files, and n_single_place (people whose only located place it is); use the latest residence per file (now_resides / last stop / applied-from: state the rule); include files with only one located place; veterans and widows counted separately, never merged silently; 4) print totals: files placed, by precision, how many have no journey (1 place), top 10 places.
Don't: change other triggers or the journey rule; build the layer or story mode; edit web/src; add sources; edit data/raw; commit or push; screenshots.
Output: edited A05 (+ Notes), rerun A08/V01, new export file + its notebook section, Result section in this file.
Report back: before/after service counts, Burnham's service years after the fix, last_residence counts (places, veterans, widow files, single-place), file size, the "latest residence" rule used, anything odd.
```

## Notes from the orchestrator
- Burnham's 1835 transfer (p. 4) moves him back to Vigo Co., IN, but households has `final_place_id = ils_edgar`. Check whether transfer pages should set the last residence (state the rule; don't hand-patch one file).
- Keep "veterans" and "widows" apart: in W files the place is the widow's home.

## Done when
- A05, A08, V01 (and V03 if made) run top to bottom; assertions pass; no service year outside 1775–1783.
- `web/data/last_residence.json` exists with counts printed; `npm run build` passes.

## Why an agent
Same Claude-written A05 v2 / V01 code as T-025; mechanical export.

## Result (2026-12-03, agent)
**Changed:** A05 5.7 (current residence rule, transfer header), 5.9 (service years), 5.10 asserts (service_end in 1775–1783, unique NAID), markdown + Notes. V01: new section 1.7 (`last_residence.json`, `story_stats.last_residence`) with its own assertions, and a 1.7 row in the step table. Reran A05 → A08 → V01 with nbconvert (`revx`): all assertions pass. `npm run build` passes. `web/src` not touched.
**Ran alongside T-030.** T-030 was rerunning A01 → V01 in the same tree at the same time. One of its runs overwrote my second A05 edit, so I reapplied it and reran the chain after T-030's loop had finished. The numbers below include T-030's court-opening rows. Backups are in this session's scratchpad.

**1. Service years.** Cause: the T-025 regex never crossed "." or ";". So "may 1775. he enlisted" was missed, and so was "enlisted under capt. pitkin in 1776". "served" was not a verb either. Fix:
- New verbs: served, inlisted, entered / went on board.
- A "." after an abbreviation (capt., col., co.), an initial or a day number no longer ends the statement.
- Before the verb, a period right after the year is allowed, but not ". that". Every year in that window counts.
- After "until", the year is kept (the end of a term), except when the clause is about home ("went home … until 1781").

| | T-025 rule | B-052 |
|---|---|---|
| files with service years | 33,039 | **36,469** |
| start = end | 45.9 % | 38.2 % |
| start 1775 · 76 · 77 · 78 · 79 · 80 · 81 · 82 · 83 | 5,504 · 8,707 · 6,192 · 3,098 · 2,453 · 3,137 · 2,527 · 820 · 601 | 6,703 · 9,951 · 6,597 · 3,311 · 2,662 · 3,256 · 2,678 · 812 · 499 |

Start earlier in 2,748 files, end later in 3,627, end earlier in 20 (all "home until" cases, now rejected). I read 15 changed files and all were right.
A first draft took only the last year before the verb. It lost "december 1775 or january 1776 he enlisted" (535 starts moved later), so it was fixed before the final run, which has 0 later starts. **Burnham: 1779–1779 → 1775–1779.**

**2. Current residence (Notes item).** Cause: A05 kept the *most precise* `now_resides`, so the 1835 transfer ("now resides in the state of indiana") lost to the 1833 Edgar County row. The header "application for a transfer county of vigo" was also read as "Transfer County".
- New rule (5.7): the row from the latest dated page wins, then the most precise on that page. A more precise row inside that place (same state for a state-level row, same county for a county-level row) refines it.
- On a page headed "application for a transfer", a state-level row takes the header county if that county is in the same state (`method = transfer_header`; 626 rows).
- 4,030 of 67,359 people change (2,470 to another state). Households: 3,415 final places change. served ≠ final 52.9 → 53.7 %. Cost: final town 18,939 → 17,890, state 16,574 → 17,130.
- Journeys 12,400 → 12,226, because a later page often names only the state. The V01 count assert (11–13k) holds.
- Burnham: final = `ins_vigo`. His journey now ends Edgar → Vigo (9 stops).

**3. `web/data/last_residence.json`** (0.69 MB): a list of records `{place_id, lon, lat, label, state, precision, n_veterans, n_widow_files, n_single_place}`, largest first.
- **Rule:** each person's A05 `now_resides` (the latest, above). If it is missing or state-only, the person's last located removal in that same state is used instead. State-only people are not placed. S, W, R and BLWT files.
- Veterans and widows are counted per person. A W file can count once in each column, at two places. `n_single_place` counts veterans only: it is the number of veterans with fewer than 2 drawable stops, which equals "not in journeys".
- **Totals:** 3,970 places (2,742 town, 1,228 county) · 39,134 veterans · 18,894 widow files · 48,607 files, 9,421 of them with both.
- By precision (veterans / widows): town 13,601 / 8,457 · county 25,533 / 10,437.
- By source (veterans / widows): now_resides 37,853 / 18,876 · transfer header 603 / 18 · last removal 678 / 0.
- **27,175 veterans have one located place (no journey).** Not placed (state only): 6,809 veterans, 2,664 widows.
- **Top 10 by veterans:** Plymouth Co., MA 417 · Worcester MA 378 · Rutland VT 338 · Windsor VT 276 · Cheshire NH 235 · Litchfield CT 206 · Oneida NY 193 · Lincoln ME 192 · Hartford CT 171 · Saratoga NY 171.
- These totals are also in `story_stats.json` under `last_residence`.

**For Lara:**
- (a) A town and its own county are separate rows, so a county's circle doesn't include its towns. Plymouth Co. 417 doesn't count Plymouth town. For beat 7, decide whether to roll towns up to the county when drawing.
- (b) `docs/STORY.md`, DATA.md and the A08 comparison markdown still cite the older numbers. I didn't edit them.
- (c) The Vigo 1832 removal year is really Edgar's ("in may 1832, moved into edgar"). This is the known "year inside the next clause" miss.


## Follow-up B-059 (Lara, 2026-12-03): roll towns up into counties
Lara: "rollup towns and counties". Town rows already carry their county's `place_id`, so beat 7 and the Explore layer get one circle per county.

### Result B-059 (2026-12-03, agent)
**Changed:** V01 1.7 only (code, markdown, step table row, assertions). The person-level rule is unchanged. Reran V01 with nbconvert (`revx`); all assertions pass. `npm run build` passes. Only `last_residence.json` and the `last_residence` block of `story_stats.json` changed.
- `last_residence.json` is now one row per county, grouped by `place_id`: `{place_id, lon, lat, label, state, n_veterans, n_widow_files, n_single_place, n_town_level}`. lon/lat = county centre from `places`. Label = "X Co., ST" (a parish or district keeps its name). `precision` is gone (all rows are counties). `n_town_level` = veterans whose residence named a town.
- **1,252 counties** (before: 3,970 town and county rows). 0.20 MB (before: 0.69 MB).
- **Totals unchanged:** 39,134 veterans, 18,894 widow files, 27,175 single-place veterans (now asserted). 13,601 veterans are town-level.
- `story_stats.last_residence`: `places` = 1,252 counties, new `places_are` and `veterans_town_level`; `by_precision` kept.
- **Top 10 by veterans (widow files):** Worcester Co., MA 716 (361) · Hartford Co., CT 502 (233) · Windsor Co., VT 494 (243) · Plymouth Co., MA 489 (221) · Fairfield Co., CT 469 (242) · Rutland Co., VT 422 (132) · Litchfield Co., CT 402 (169) · Kennebec Co., ME 393 (175) · Cheshire Co., NH 366 (143) · New London Co., CT 356 (211).
- **Odd:** (a) The old town key (town|state) merged same-name towns in two counties of one state, so Ohio Co., IN never got its own row. It does now. (b) `vts` ("Vermont Co., VT", 66 veterans) is a county row in `places`, not a real county. I left it as it is.
