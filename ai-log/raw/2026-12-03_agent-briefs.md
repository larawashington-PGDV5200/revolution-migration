## 09:29:57 — scribe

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

## 10:31:45 — coder

```text
Project: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (read CLAUDE.md and docs/DATA.md first). Execute tasks/T-029-service-years-last-residence.md (brief B-052) — read the whole file including Notes and Done when. Never commit or push. No screenshots. Don't edit web/src. Use the `revx` kernel / .venv (system python3 has no pandas); run notebooks with nbconvert (see T-025 Result for how). Fill the Result section of T-029 and report back as the brief says.
```

## 10:31:52 — historian

```text
Project: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (read CLAUDE.md first). Brief B-053 under master task T-026. Never commit or push. His declaration text: read it with `.venv/bin/python -c "import duckdb; print(duckdb.sql(\"select pageNumber,text from 'data/interim/pages_decl.parquet' where NAID='54114332' order by 1\").df().to_string())"` (read-only) or ask yourself to print each page fully.

```text
Goal: Verify the facts of Gurdin Burnham's service and moves that the story will state.
Context: docs/STORY.md ("Opening veteran" section and beats 1–4); his declaration text is in data/interim/pages_decl.parquet (NAID 54114332, pages 4–8; read-only); pension file S31585.
Do: 1) check: fireship attack on the Phoenix and Rose (date, place, who commanded the fireships; is a Capt. Thomas killed?); the Continental ship Alfred under Elisha Hinman, 1777–78 cruise with the Raleigh, capture off Barbados (date, captors), prisoners at Bridgetown; brig Nancy 1779 and prison ship Felicity; Capt. George Pitkin's 1775 company / Col. Pitkin; 2) check the places existed as named when he says: Wayne Co. KY, Knox Co. TN, Vigo Co. IN, Edgar Co. IL, Preston's Ironworks / Rye Valley (Wythe Co. VA); 3) check STORY.md's estimated years table for any impossibility (county formed after he says he arrived); 4) one sentence on the 1777 Buckingham ad (Anthony Winston) if a source exists.
Don't: write code or data files; edit STORY.md.
Output: research/R14-burnham.md, Chicago author-date; per claim: supported / partly / not found.
Report back: claims that fail or need rewording, and any year in the stop table to change.
```
Note: you have no Bash tool — if you cannot run the duckdb command, use the quotes already in docs/STORY.md and docs/storyboard/SHORTLIST.md §2 as the declaration text. Keep R14 short.
```

## 10:31:58 — data-analyst

```text
Project: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (read CLAUDE.md and docs/DATA.md first). Brief B-054 under master task T-026. Never commit or push. Use the .venv / revx env; work scripts in the session scratchpad /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/442c5b97-ba80-437a-a8dc-1ec37d1a3619/scratchpad, not the repo. Burnham's declaration text is in data/interim/pages_decl.parquet (NAID 54114332, pages 4–8).

```text
Goal: Make Burnham's quote crops and proofread transcriptions for the story.
Context: docs/STORY.md beats 1–4 and "Making the handwriting legible"; docs/storyboard/SHORTLIST.md §2 and shortlist/ (existing crops, method and scale notes in SOURCES.md); docs/DATA.md.
Do: 1) make crops: p. 7 fireship passage ("…severely & powerfully burnt … to swim to shore a distance of two miles"), p. 8 post-war line ("after the close of the revolutionary war … Buckingham county … where married"), p. 8 west line ("moved to Wayne county … finally in May 1832, moved into Edgar county"); check the existing p. 4, p. 6 crops frame the quoted words; view every crop; 2) for each quote in STORY.md beats 1–4 (and the ad), write a line-for-line transcription proofread against the page image (not the OCR alone): keep spelling and punctuation, [illegible] for gaps, note each OCR correction; 3) for the ad, mark the selling words to highlight.
Don't: download raw datasets (fetch page images remotely, save only crops); edit notebooks or STORY.md; commit.
Output: docs/storyboard/burnham/ (crops, NAID_page_what.jpg) + docs/storyboard/burnham/TRANSCRIPTS.md (one section per quote: crop file, page, transcription with line breaks matching the crop, OCR corrections).
Report back: crops made and viewed, quotes where the image disagrees with the OCR, anything illegible.
```
```

## 12:05:56 — coder

```text
Brief B-059 (approved under master brief T-026; Lara decided 2026-12-03 "rollup towns and counties"). Repo: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (main tree; another session works in a separate worktree, ignore it; don't touch web/src/config.js which has someone else's uncommitted edit).

Goal: Make web/data/last_residence.json one row per county (towns rolled into their county), for story beat 7 and the Explore layer.
Context: tasks/T-031-service-years-last-residence.md (Result §3, Follow-up B-059); rx-pipeline/notebooks/V01_journeys.ipynb §1.7; data/processed/places.parquet (county centroids: place_id, county, state, lon, lat). Town rows already carry their county's place_id (e.g. 'Boston, Suffolk Co., MA' has place_id mas_suffolk, separate from the county row with the same id).
Do: 1) in V01 1.7 group by place_id after the person-level rule; lon/lat = county centroid from places.parquet; label "X Co., ST" (parish/district as named); keep n_veterans, n_widow_files, n_single_place, add n_town_level (veterans whose residence named a town); 2) a person still counts once (assert the veteran and widow totals are unchanged: 39,134 / 18,894); 3) update story_stats.last_residence (places = counties; keep by_precision); 4) rerun V01 with `jupyter nbconvert --execute --inplace --ExecutePreprocessor.kernel_name=revx` (revx kernel; system python3 has no pandas); print the new top 10.
Don't: change the person-level rule, A05, journeys or other web/data files; edit web/src or STORY.md; commit or push; screenshots.
Output: edited V01 1.7 (+ its markdown), refreshed last_residence.json and story_stats.json; Result under "Follow-up B-059" in tasks/T-031-service-years-last-residence.md (short, plain).
Report back: counties, totals check, top 10, file size, `cd web && npm run build` passes.
```

## 12:27:24 — scribe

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

