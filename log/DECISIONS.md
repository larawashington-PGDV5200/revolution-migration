# Decisions

Format: what was decided, why, what was rejected, and in → out (feeds the diagram).
D-001–D-003 were written after the fact (2026-10-30).

## D-001 Choose three directions · 2026-10-27
**Why:** exploring potential project directions.
**Rejected:** newspaper ads (they stay local), advertiser↔veteran links (name matches unreliable)
**In → out:** datasets, exploration → directions

## D-002 Claude builds quick prototypes of all three · 2026-10-27
**Why:** see the real shape of the data before committing; the final build is written separately.
**Rejected:** hand-building one direction first (too slow to compare)
**In → out:** directions → prototypes

## D-003 Prototypes go in the repo · 2026-10-28
**Why:** shows the process from the start; screenshots make the README readable.
**In → out:** prototypes → repo README

## D-004 Agent sandbox outside the repo · 2026-10-30
**Why:** course requires documented, iterative AI use; Lara controls what reaches the repo and writes viz code herself unless a coder task is briefed.
**Rejected:** full transcripts (too noisy), agents writing to the repo, a separate git history for the sandbox
**In → out:** course brief → sandbox
**Prompt:** P-001

## D-005 Prototype 2 becomes "Veterans West, Native Land" · 2026-11-03
**Why:** the prototype used modern state outlines and a thin Native flag (99 of 22,435 land ads); the real story is Native land sold to veterans, on a historical map with cession layers.
**Rejected:** extending the SQL prototype; data work moves to Python notebooks Lara writes, coached.
**In → out:** prototypes, data notes → plan (`docs/PLAN.md`), research R1/R2

## D-006 Move everything into the repo · 2026-11-03
**Why:** agents need to run from the repo folder (project agents only load there); one home is simpler than syncing a sandbox.
**Rejected:** keeping a separate sandbox and copying finished files over.
**Kept from D-004:** raw logs and data stay local (git-ignored); Lara copies the files over by hand, then commits and pushes herself.
**In → out:** sandbox, plan → repo

## D-007 Approval gates for agents and models · 2026-11-03
**Why:** Lara keeps control of what agents do and what processes the data, and every step is documented.
**Gates:** brief approved before any subagent runs; task defined before any workstream handoff; any ML/LLM processing model compared (HF/Ollama) and approved first.
**In → out:** course brief, R1/R2 run without approval → orchestrator rules (`CLAUDE.md`)
**Prompt:** P-002

## D-008 Query HF data remotely; save only filtered tables · 2026-11-04
**Why:** no need to hold full copies locally; interim tables stay small. DuckDB fetches and filters, pandas does the logic.
**Rejected:** keeping full local copies of the HF datasets.
**Done:** local news and NER-chronam copies deleted. Lara approved; pending her run (agents can't write to `data/`).
**In → out:** HF datasets, `docs/DATA.md` → filtered tables in `data/interim/`

## D-009 A00 code written by Claude; A01+ coached · 2026-11-04
**Why:** Lara asked Claude to give the A00 setup code; from A01 on she writes the notebooks herself, coached (as in D-005).
**In → out:** plan, D-005 → A00 setup, A01+ notebooks

## D-010 Reservations added to the territories stage · 2026-11-04
**Why:** Lara asked for reservations (with dates established and inhabited, and land outlines) alongside the Native territories overlay, at the same stage as D/E. Outlines may be extrapolated from boundary text; those are flagged by `boundary_method`.
**Rejected:** ? (ask Lara)
**In → out:** plan, R4a/R4b → plan D/E (reservations layer)
**Prompt:** P-003

## D-011 Historian may write data files · 2026-11-04
**Why:** the R3 run wrote the .md but not the CSV because its rules forbade data files; Lara updated its `agent.md` (B-005).
**In → out:** R3 gap → historian `agent.md`

## D-012 Rescope to "Revolution Migration" · 2026-11-17
**Why:** the grain was too fine and the joins too many. Households and their moves (when, where, why) from the pension files are the core. Land ads become visual artifacts joined by place × period only, and reservations become a dated layer showing the countermovement.
**Rejected:** NER, sentiment, cession joins, witnesses, service table, name links between ads and households; a household-level ad link (only 964 files have a move ending by 1810).
**In → out:** "Veterans West" plan → `docs/PLAN.md` (6 tables + 2 views, county grain, parquet + DuckDB)

## D-013 A06–A08 written and A07 labelled by Claude · 2026-11-22
**Why:** Lara asked Claude to finish the A notebooks and do the validation itself, to keep moving. This is an exception to D-009 (coached notebooks) and to the model gate (D-007): Claude, an LLM, read and labelled 460 sampled snippets.
**Scope:** labels are only for measuring rule precision (`interim/validation.csv`, column `labeller`). They don't feed any table. No model labels the full data.
**Result:** residence rules 89–97% correct (decided rows); reason-statement codes family / age_health / land_work / climate ≥ 90%; declaration-near-move codes dropped from the viz.
**Rejected:** Lara hand-labelling (time).
**In → out:** guide answer keys → `A06_reasons`, `A07_validate`, `A08_outputs`, `rx-pipeline/schema.sql`, `docs/CODEBOOK.md`

## D-014 Final output is an exploded axonometric of 6 layers · 2026-11-23
**Why:** Lara has a clear picture of the final viz (reference images: exploded axonometric urban-systems analyses); the layers tell the narrative of time. She chose deck.gl over D3 + CSS 3D.
**Decided:** interactive web page, built in deck.gl; one time slider (see `docs/PLAN.md`).
**Rejected:** the 2026-11-17 notebook-map plan (replaced); D3 + CSS 3D.
**In → out:** D-012 plan → `docs/PLAN.md` (revised 2026-11-22)
**Prompt:** P-004

## D-015 Native research back in scope, as layers only · 2026-11-23
**Why:** layers 2 and 5 need Native territory to show the hypothesis (effect of migration on Native nations).
**Decided:** relaxes D-012; layers only, no joins. L2 = "land not yet ceded to the US (Royce 1899)" with R7 fixes; empty areas are disclaimed.
**Rejected:** Whose Land (Canada-focused, built on Native Land, contemporary, no reuse terms) and Native Land.
**In → out:** D-012, R1/R4/R7 → layers 2 and 5 (T-007)

## D-016 Migration shows every documented move, no decade bins · 2026-11-23
**Why:** S3 profile: median range is 65 years and 81% of claims end at the application year, so bins would flatten it. Lara: every person should be traceable to every documented place (born, served, interim moves, applied from).
**Decided:** all claim types at once; Pension Acts as markers/filter; per-person paths. The decade slider applies only to the dated layers 2, 5 and 6.
**Rejected:** decade bins for migration.
**In → out:** S3, claims table → T-005 flows, nodes, paths

## D-017 Map extent follows the data; flows are state→state with county drill-down · 2026-11-23
**Why:** Lara: "wherever there's activity"; state flows stay readable, county-to-county would be too dense.
**Decided:** extent = wherever the data has activity (including trans-Mississippi, e.g. MO/AR/IA).
**In → out:** pension data → map footprint, flows

## D-018 Land ads: MVP is circles by number of ads · 2026-11-23
**Why:** only 3.1% of land-sale blocks state both acres and price (S3); MVP focus.
**Decided:** $/acre comes later, in nominal USD per PLAN §3a, only where a price is stated. Chart removed.
**In → out:** land ads → T-008 `ads_places.json`

## D-019 Settlement / post-office layer cut · 2026-11-23
**Why:** Lara's call, keeping the layer set lean.
**In → out:** plan → 6 layers

## D-020 Atack transport GIS used with citation · 2026-11-23
**Why:** Lara: citing it doesn't inhibit using or drawing lines from his data.
**Decided:** cite him; Lara emails him about the project afterwards.
**In → out:** R6 → layer 6 (T-009)

## D-021 Agents write the remaining data notebooks · 2026-11-23
**Why:** A01–A08 were worked through for learning; the remaining notebooks prioritise efficiency.
**Decided:** T-005 to T-009 are streamlined, with markdown only to describe the data. Exception to D-009 (coached notebooks).
**In → out:** D-009, tasks T-005–T-009 → V00, E01, C01, B01, D01
**Prompt:** B-016 to B-020

## D-022 Lisa Brooks not labelled Native-authored · 2026-11-23
**Why:** her identity is disputed by Odanak and Wôlinak leaders.
**In → out:** R3 → source labels

## D-023 OCR pin added to config.py; revx (.venv) kernel registered · 2026-11-23
**Why:** the pin keeps remote queries reproducible; the old kernel launched a pipx Python without duckdb.
**In → out:** B-010 findings → `rx-pipeline/config.py`, kernels

## D-024 Agents write the viz code this pass · 2026-11-24
**Why:** Lara's call, for refinement pass 1 (T-012). Exception to "Lara writes the viz code".
**In → out:** T-012 → T-017–T-019 web changes
**Prompt:** B-032–B-034, B-041

## D-025 Migration joins the decade timeline · 2026-11-24
**Why:** one slider for every layer; spikes after the Acts are accepted and explained by Act markers (T-012).
**Decided:** reverses D-016. Decade = dated "removed to" year, else application year. 514 legs with no year are excluded and counted on the page. The cohort dropdown goes.
**Rejected:** per-cohort view (dropdown removed).
**In → out:** D-016, T-004 → T-013 flows/nodes by decade

## D-026 Settlement layer returns, merged with routes as layer 6 · 2026-11-24
**Why:** the layer needs dated points for places people moved into (T-012); the researcher compared sources in R9.
**Decided:** reverses D-019. Post offices (Blevins & Helbock, CC0) plus Census urban places ≥ 2,500 (Gibson 1998). Layer 6 is "Settlement and routes".
**Rejected:** UN Degree of Urbanisation (modern grid method, ≥ 50,000 people at ≥ 1,500/km², would leave almost no 1790–1840 cities).
**In → out:** D-019, R9 → T-016 `settlements.json`
**Prompt:** B-028, B-030

## D-027 Steamboat rivers dropped from layer 6; canals kept · 2026-11-24
**Why:** Lara: "keep railroads and traderoutes, remove all the rivers". Canals count as trade routes.
**Decided:** layer 1 keeps its rivers and coast. Railroads, canals and named roads stay.
**In → out:** D-020 → T-015 `infrastructure.topojson` (253 features)

## D-028 Native layers in one madder family · 2026-11-24
**Why:** Royce shows land not yet ceded, not original territory (R10).
**Decided:** layer 2 "Native land not yet ceded"; layer 5 "Native land ceded". Removal destinations are dated by assignment (R10, destinations_R10.csv).
**Rejected:** "pre-Revolution Native territories" (Lara's ask; inaccurate, Royce starts in 1784); "homelands" (some polygons are removal destinations).
**In → out:** D-015, R10 → T-021 C01, T-019 styling
**Prompt:** B-029, B-031

## D-029 data/raw stays write-protected; new sources read remotely · 2026-11-24
**Why:** protected by design (CLAUDE.md, never edit raw). Consistent with D-008.
**Decided:** Natural Earth land and the post-office file are read remotely.
**Rejected:** saving the post-office file to data/raw (T-016's original step 1).
**In → out:** T-016 step 1 → B-030a, T-014, T-021

## D-030 "Taken before 1784" zone from colonial treaty lines, with uncertainty hatching · 2026-11-24
**Why:** the east has no Royce data, so the zone must be traced; Lara asked for hatching that varies to show uncertainty, plus a note on extrapolated stretches.
**Decided:** zone traced from colonial treaty lines 1768–1777 (R11), with a 3 km uncertainty floor and low/medium/high buckets. Northern NY, Maine and Vermont are left open with notes (Lara, option 2; Maine/VT notes unverified). The 1775–83 cessions are added.
**Rejected:** a due-north closure through northern NY; the Proclamation line as an edge (reference only).
**In → out:** R10, R11 → T-022 `before_1784`, `before_1784_open`
**Prompt:** B-035, B-036, B-038, B-040, B-041

## D-031 Migration hubs and default view · 2026-11-24
**Why:** hubs were plain state centroids, not where veterans lived (T-013). Origin colour for all flows so inbound flows to a hovered hub show where people came from; largest-40 default because a fixed ≥ 25 threshold left the 1770s–1800s empty. Both orchestrator calls under T-012.
**Decided:** hubs at people-weighted state centres. Origin colour for all flows. Default view = the largest 40 flows per decade.
**In → out:** T-013, T-018 → L4 migration layer
**Prompt:** B-025, B-033

## D-032 Master-plan approval model · 2026-11-24
**Why:** Lara: "i only want to approve the master brief/plan of orchestrator agent who i trust to oversee all subagent tasks."
**Decided:** Lara approves T-012 only. The orchestrator writes and dispatches sub-briefs and logs each in PROMPTS.md. Lara still commits and pushes.
**In → out:** D-007 gates → B-025–B-041

## D-033 Tester run stopped, deferred · 2026-11-24
**Why:** Lara stopped B-039 before it reported. She will do a full pass of the Native zones herself (T-022).
**In → out:** T-012 workstream D → deferred

## D-034 Scope reset: veteran journeys at county grain · 2026-12-02
**Why:** layers at state, town and county grain didn't match, there were too many sources, and the Native layer felt forced.
**Decided:** the project centres on the HF Revolution Crossroads pension files and newspaper ads; each veteran's journey (birth → enlistment → moves → last residence) is shown at county grain. Kept locally for the professor: the exploded view (`v2-exploded` tag, `archive/v2-exploded/`).
**Rejected:** the exploded stack, infrastructure, post offices, flows and the decade timeline (cut). Replaces D-014; Native and settlements partly return in D-038.
**In → out:** D-014, D-025, D-026 → T-024 journeys map
**Prompt:** P-005, B-045

## D-035 A05 rewritten to v2 · 2026-12-02
**Why:** town→county placement and removal triggers were too loose; spot checks after the rewrite: ~90–95% born/enlisted, ~85% removals.
**Decided:** method `declaration_regex_v2`; town→county via the Blevins & Helbock post-office gazetteer (CC0, read remotely); FOREIGN birthplace skipped; tighter removed_to triggers; death places dropped (last known residence is enough); new interim `service` table (service_start/end) merged into households by A08.
**Result:** A07 labels are now stale (re-label owed). T-025 fixed three further A05 errors (its own Result).
**In → out:** D-013, T-024 → A05 v2, A08 (cell 8.5b), `service` table
**Prompt:** B-046

## D-036 Map encoding for journeys and ads · 2026-12-02
**Why:** Lara found it hard to see how many stops each veteran has and how to click a veteran (P-006).
**Decided:** one line per veteran at low opacity, no width encoding; only fully located journeys; endpoint circles; colour by number of stops; no timeline. Ads split in-state (filled) and out-of-state (ring). Post offices removed. Click a county → list → veteran card. A short featured list instead of name search.
**Deferred:** the state view (it would cover the whole dataset).
**In → out:** D-034, P-006 → T-024 web rebuild
**Prompt:** P-006, B-045

## D-037 Stop order is narrative, service years are detail · 2026-12-02
**Why:** most moves have no year, so the map shows the sequence of stops; service years only add detail on the individual veteran.
**Decided:** stop order is narrative order, not dated. Service years appear only on the individual veteran. Bounty-land locations are not mapped: they are rarely stated (~300 files, state or district level).
**In → out:** D-034, A05 v2 → journey rule in A05/V01

## D-038 Story v3: Native cessions and settlements return as beats + toggles · 2026-12-02
**Why:** the v2 STORY.md focused too much on the pension files alone; Lara wanted the wider context back "while maintaining control over the narrative" (P-007).
**Decided:** open with one cherry-picked veteran (birth-county quote cropped from the scan, service, move + reason quote, a land ad for that place); zoom out to all journeys (Periscopic-style); Native cessions shaded by cession year with reserves as points; settlements (Gibson urban places + Forstall 1996 county population); then explore with toggles. Time is disregarded.
**Rejected:** the decade timeline (stays cut, D-034). Partly reverses D-034 for Native and settlements.
**In → out:** D-034, `docs/STORY.md` (v3) → T-026 master, T-027 context layers, T-028 county population
**Prompt:** P-007, B-047–B-051

## D-039 Outcome beat cut · 2026-12-02
**Why:** Lara's call.
**Decided:** the rejected-vs-successful and awards beat is cut. Earlier the same session a "successful" tag (S/W) and award examples had been planned in T-024a.
**In → out:** T-024a, D-038 → `docs/STORY.md` (v3)

## D-040 Rejection compared only within readable declarations · 2026-12-02
**Why:** files with no readable declaration are 39–44% rejected, which confounds the raw comparison.
**Decided:** compare rejection only among files with a readable declaration (13% → 25% by number of stops).
**In → out:** A08 / V01 stats → `story_stats.json`, STORY.md numbers (refreshed in B-046a)

## D-041 Shortlist criteria and scan captions · 2026-12-02
**Why:** the strict criteria left only 7 candidates; relaxing the enlistment place gave 58. Clerks wrote most declarations, so a scan is not "in his hand".
**Decided:** enlistment place relaxed to served state + service years. Scan crops are captioned "from his declaration". No handwriting fonts.
**In → out:** T-026 → B-047 shortlist (`docs/storyboard/SHORTLIST.md`)
**Prompt:** B-047

## D-042 Framing: recorded, co-located, not caused · 2026-12-02
**Why:** ads are mostly local to the paper's state, so they are not evidence that people moved toward advertised land.
**Decided:** text says pension files "recorded where they lived", not that veterans "told the government". Show co-location, not cause.
**In → out:** D-038 → STORY.md wording, R13 (B-049)

## Open (retro owed) · session 2026-12-02
- PLAN.md rewrite (it still describes the exploded stack).
- A07 re-label for A05 v2.
- Whether to remove archived files from git.
- Story mode build after the veteran pick.
- CLAUDE.md's project description still mentions Native reservations as a "countermovement" layer; for Lara to review.
- Per-brief approvals were waived for this session; confirm in the retro.

## D-043 Journey rule: drop state stops, not veterans · 2026-12-03
**Why:** the old rule drew a veteran only if every stop was a town or county (8,505); a town next to its own county was drawn as a move.
**Decided:** state-level stops are dropped and the veteran stays if 2+ town/county stops remain; same-place pairs merge (town + own county, same town twice). Methodology says the map draws only town/county-level travel.
**Result:** 8,505 → 11,712 journeys (12,226 after T-030 and B-052).
**In → out:** R14 audit → T-029, V01 §1.1, config.js caveat
**Prompt:** P-008

## D-044 No accuracy rate on the page · 2026-12-03
**Why:** "90–95% / 85%" came from an informal ~60-row spot check (D-035) with no saved rows; about ±13 points.
**Decided:** no labelled sample. The page says stops are pattern-matched, not hand-checked, and gives the reasons they can be wrong (R14 §3).
**In → out:** D-035 → config.js caveat, R14 §3

## D-045 Applied-from by state uses all records · 2026-12-03
**Why:** files may have been updated after 1840, and the story doesn't follow a timeline, so all records give the latest information.
**Decided:** the wider-context state view counts every claim file with a stated residence, not only those filed by 1840.
**In → out:** R14 §4 → `research/applied_by_state.csv`

## D-046 Court-opening residence and declaration pages across line breaks · 2026-12-03
**Why:** 23,927 claim files had no stated residence, though every declaration had to name one; line breaks hid the oath phrase, and the court opening ("…NAME of PLACE in said county, aged…") wasn't read.
**Decided:** A01 matches on whitespace-collapsed text; A05 adds the court opening as a current-residence source, excluding witnesses, heirs and attorneys.
**Result:** stated residence 52,149 → ~55,000; journeys 11,712 → 12,400 (before B-052).
**In → out:** R14 §5 → T-030, A01, A05
**Prompt:** P-008

## D-047 Reason statements across line breaks · 2026-12-03
**Why:** the same line-break bug hid reason phrases and cut statements off at the line end.
**Decided:** A01 reason_pages and A06 snippets match on collapsed text.
**Result:** files with a reason statement 1,638 → 1,966.
**In → out:** T-030 → A01 cell 9, A06 cell 5, story_stats `reasons`

## D-048 Context layers: opaque towns, "Largest towns", four Royce areas out · 2026-12-02
**Why:** opaque town circles read apart from stop dots; "≥ 2,500" and "4,000+" were wrong labels (Gibson 1840 top 100 plus 11 from earlier censuses). The four Royce removal-destination areas (504, 417, 418, 430) have a date that may be an assignment, not a cession.
**Decided:** label "Largest towns"; towns drawn opaque; Royce 504, 417, 418, 430 stay out.
**In → out:** D-038 → T-027 context layers
**Prompt:** B-050a, B-050b

## D-049 County population: Forstall (1996) as 1840 density · 2026-12-02
**Why:** R12 found Forstall Part III the public, redistributable source for 1790–1840 county populations.
**Decided:** adopt Forstall; show an 1840 density choropleth in 6 census classes (<2 / 2–6 / 6–18 / 18–45 / 45–90 / 90+). Lara fetched the raw file herself (agents can't write data/raw).
**Open:** MANIFEST row still owed by Lara.
**In → out:** D-038, R12 → T-028 county population
**Prompt:** B-048, B-051

## D-050 C01 cession dates: +1 day fix, no brief · 2026-12-03
**Why:** USFS dates stored at 12:00 UTC fell on the previous day (R13 §2a).
**Decided:** +1 day on those dates, done by the orchestrator at Lara's request ("no brief needed just do it"). No cession year changed.
**In → out:** R13 §2a → C01, V02

## D-051 Opening veteran: Gurdin Burnham · 2026-12-03
**Why:** best fit on the shortlist (docs/storyboard/SHORTLIST.md); S31585, NAID 54114332. A05 had 8 of his 15 stops, in the wrong order, so all 15 were hand-checked.
**Decided:** NC is a label on the line, no point; sea service is a text card only; service is the enlistment point only (camera on East Hartford, service story in the side panel); legibility = scan crop plus typed transcription under it (docs/storyboard/burnham/TRANSCRIPTS.md, Lara to check).
**In → out:** D-041, B-047 → B-053, B-054
**Prompt:** B-053, B-054

## D-052 Service years from text; latest residence = latest dated page · 2026-12-03
**Why:** start years written just before the verb ("May 1775. he enlisted") were missed (Burnham 1779–1779 instead of 1775–1779); the most precise residence was not the last one (Burnham ended in Edgar, not Vigo).
**Decided:** the service start year is also read from a date just before "he enlisted"; now_resides takes the latest dated page, not the most precise.
**Result:** files with service years 33,039 → 36,469; journeys 12,400 → 12,226.
**In → out:** D-037, D-046 → T-031 (service years, last residence), A05
**Prompt:** B-052

## D-053 Story v3 tightened to 9 beats · 2026-12-03
**Why:** Lara wanted a faster story (P-009).
**Decided:** 1 born; 2 enlisted (one service beat); 3 Buckingham + 1777 land ad (the ad is for the place); 4 west and back to his children (reason quote); 5 zoom out to all 12,226 journeys; 6 settlement (county density fills light → dark to its 1840 class, a reveal and not time-accurate; journeys faded on top; town circles grow in and take priority); 7 Native land ceded animates in + reserves ("at the same time", not cause); 8 last-residence circles; 9 explore, all layers toggling (veteran layers = last residence, moves; details later).
**In → out:** D-038, D-042 → docs/STORY.md
**Prompt:** P-009

## D-054 Last residence rolled up to counties · 2026-12-03
**Why:** town and county rows split the same county in two.
**Decided:** one circle per county: 1,252 counties, 39,134 veterans (27,175 with only one place); top Worcester MA 716.
**In → out:** D-052 → V01 §1.7, last_residence.json
**Prompt:** B-059

## D-055 Storyboard v3 replaces v2 · 2026-12-03
**Why:** the 9-beat story changed the frames.
**Decided:** docs/storyboard/STORYBOARD.md + 11 frames (render_frames.py) rewritten; v2 frames and the Claude-doc snapshot link superseded (in git history). Shortlist crops removed (in git at 1eaeae6); SOURCES.md and candidates_86.csv kept.
**In → out:** D-053 → docs/storyboard/

## D-056 Veteran card moves to a right-hand panel · 2026-12-03
**Why:** Lara: "not on the left panel where all of the other layers and legends are, but a separate pop-up window … on the right would be better."
**Decided:** the veteran card opens in a right-hand panel (drawer.js); the left panel keeps layers, legends and the county list.
**In → out:** D-036 → T-036 source panel
**Prompt:** B-057

## D-057 Original scans linked from NARA, not hosted · 2026-12-03
**Why:** it has to scale to all ~12k mapped veterans; pre-cropping meant ≈ 25 GB of downloads and ~500 MB of crops for Pages. Lara approved ("2. ok").
**Decided:** the declaration page shows as a banner, linked straight from catalog.archives.gov (two roots, medialive/ and medialz/); a full page viewer steps through the cited pages.
**Rejected:** downloading the pages and hosting pre-cut crops.
**In → out:** D-041, D-051 → T-034 web/data/scans/, T-036 viewer
**Prompt:** B-055, B-057

## D-058 Featured veterans removed · 2026-12-03
**Why:** the story will follow one main veteran (Burnham); every other veteran is found by exploring the page.
**Decided:** the featured list and FEATURED are removed; no hand crops are made.
**Rejected:** the short featured list from D-036.
**In → out:** D-036 → T-036 source panel
**Prompt:** B-057

## D-059 An agent writes the source-panel viz code · 2026-12-03
**Why:** Lara's call ("1 agent to write"). Exception to "Lara writes the viz code", as in D-024.
**In → out:** D-024 → T-036 (drawer.js, viewer.js, panel.js, data.js)
**Prompt:** B-057

## D-060 Land-ad gallery: up to 6 ads per place, rule-based excerpt · 2026-12-03
**Why:** illustrative, not complete: more than 6 would be unnecessary (Lara).
**Decided:** up to 6 illustrative ads per map place as LoC IIIF crops (scale per page from the OCR chunk size); excerpt by a fixed selling-word rule; no model (model gate untouched).
**Fixes (same day):** reprints de-duplicated (169 removed → 1,085 ads); a bare "healthy" is not a selling word (it described enslaved people in sale ads); the same tract re-advertised in new wording keeps only the most recent ad (Lara: "drop one, keep most recent"; vas_kingwilliam Brooke 1808 and vas_westmoreland Henry Lee 1803 dropped, slots refilled).
**In → out:** D-018 → T-035 web/data/ad_gallery.json
**Prompt:** B-056

## D-061 Widow's files tagged; printed regulations form skipped · 2026-12-03
**Why:** Lara: "show widow files and add tag/distinction that its a widow file." Regulations form skipped because it is printed instructions, not a declaration (orchestrator fix, found while checking widow pages).
**Decided:** a "Widow's file" tag on every W claim; banner caption "Widow's declaration" when the page reads as hers (789 of 3,016). Regulations-form banners 684 → 6.
**In → out:** D-057 → W01 (`who: widow`), T-036 drawer
**Prompt:** no brief (orchestrator)

## D-062 Award page not linked · 2026-12-03
**Why:** the panel doesn't show the award amount, and pension awards aren't the focus: the project is about veterans' movement (Lara).
**Rejected:** a link to the pension award page in the card.
**In → out:** D-057 → T-036 drawer

## D-063 Journeys "Off" chip, selected ad place ringed, tooltip under the cursor · 2026-12-03
**Why:** Lara: "add function to turn off moves layer so i can click on land ads separately"; ring: "yes add"; tooltip: "fix tooltip location- appears in top left corner".
**Decided:** a Journeys "Off" chip removes lines, stops and end circles so ad circles can be clicked alone; the open ad place gets a ring on the map; the tooltip sits under the cursor.
**In → out:** D-056 → main.js, layers/ads.js, index.html, style.css
**Prompt:** no brief (orchestrator)

## D-064 Source-panel tasks renumbered at merge · 2026-12-03
**Why:** the worktree's T-031–T-033 clashed with T-031 (service years) on main.
**Decided:** T-031 declaration scans → T-034; T-032 ad gallery → T-035; T-033 source panel → T-036. B-055–B-058 keep their text as sent, with a note.
**In → out:** open item "Task-number clash" → tasks/T-034–T-036, merge d29885c

## Open (retro owed) · session 2026-12-03 (numbers audit)
- 4,914 files still on a fallback page; ~13,000 files with only a card scanned.
- A07 re-label for A05 v2 (still owed).
- ~~Task-number clash~~: closed by D-064 (T-034–T-036).

## Open (retro owed) · session 2026-12-03 (story v3)
- Forstall MANIFEST row (Lara).
- Lara to proofread docs/storyboard/burnham/TRANSCRIPTS.md.
- Verify the urban share (1 in 20 → 1 in 10, Gibson) before using it.
- "Vermont Co., VT" pseudo-county (66 veterans) in last_residence.
- Burnham's Vigo 1832 year in A05 is Edgar's.
- Beat 3 NC curve may read as pass-through.
- Check Johnston (1889) before citing the 1775 roll.
- docs/DATA.md and the A08 comparison table cite old numbers.
- Story-mode build task (Scrollama, camera follow, TripsLayer) not yet written.
- Explore layer design.

## Open (retro owed) · session 2026-12-03 (source panel)
- Remove the worktree folder revolutionary-xroads--source-panel and the local branch source-panel (Lara).
- Merge d29885c not pushed yet (Lara pushes).
- 6 banners are still the printed regulations form.
- Ad places are where the ad names a county, not always where the land lies (e.g. vas_westmoreland 1803-09-28: John Rose "late of Westmoreland", land in KY/OH).
- 130 of 255 map places have fewer than 6 ads.
- NARA banners are ~2.5 MB each (no thumbnail size).
- Real mouse clicks on the map and Safari not tested (headless only).
- Rerun W01 after any V01 rerun.

## D-065 Journey stops snap to their county; final web pass · 2026-12-03
**Why:** town stops were drawn at the town (43% of stops) while end circles, county lists and ads sat on the county centre, so points and lines didn't meet (Lara's screenshot); 492 town geocodes sat > 60 km from their own county (same-named towns).
**Decided:** every stop on its county's centre; stops in a row in one county merge; veterans left with < 2 counties drop (12,226 → 11,905). Applied points snap too. UI: legibility re-step (dataviz ordinal check), line + size key, map frozen to the drawn extent, archival-atlas type (Caslon + Jost), clean-up. Orchestrator wrote the code (Lara's call, as D-059).
**Rejected:** snap without merge (321 one-county "journeys"); a web-only snap (map and stats would disagree).
**In → out:** D-034, D-054, T-029 → T-037, V01, web/src
**Prompt:** P-011

## D-066 Legend is the layer switch; type rules; simpler cards · 2026-12-03
**Why:** Lara found T-037's pass too light: type hierarchy inconsistent, legend messy, filters too granular (P-012).
**Decided:** type rules at the top of `web/src/style.css` (Caslon Display title only; EB Garamond for names and quotes; italic only for quotes from the files; spaced caps only for section labels; no bold). Legend entries toggle their layers, keys in their sections (Veterans, Land ads, Native land, Settlement), panel can be hidden. Stops filter, in/out-of-state filter and "Off" chips removed. Methodology and Sources split. Viewer zoom button removed. Ad circles merged into one per county (orchestrator call, see T-038).
**Rejected:** keeping the in/out-of-state split on the map: mostly Maryland land in DC/Alexandria papers, not migration.
**In → out:** D-065 → T-038
**Prompt:** P-012

## D-067 County panel on the right, stacked cards, map opens on the journeys · 2026-12-03
**Why:** Lara (P-013): the map didn't open on the activity; the county list hid under the legend; scrolling shifted the page.
**Decided:** opening fit on 99% of stops; county panel on the right with cards stacked over it below its header (header = back); open-map click closes all panels; hide-sidebar button; docked, window-relative panel widths; fly-to on journey open, smooth zoom and inertia.
**In → out:** D-066 → T-039
**Prompt:** P-013

## D-068 Line weight tiers with keylines; scroll fixes · 2026-12-03
**Why:** Lara (P-014): county lines didn't stand out, hover styling inconsistent, scrolling hard.
**Decided:** base 1 px → county 2 px + keyline → active 3 px ink + keyline; county header is the back control; one contained scroll area per panel, hover paused while the list scrolls, default wheel zoom.
**In → out:** D-067 → T-040
**Prompt:** P-014

## D-069 A county click focuses that county · 2026-12-04
**Why:** Lara's review of T-040 (P-015); a county click should read as a focused view of that place.
**Decided:** the other journeys are hidden and not clickable, and the map zooms to the county's journeys. One line colour for every journey, highlighted in dark rust. Other counties' end circles stay faded but clickable, so you can jump from county to county. The widow tag is removed.
**In → out:** D-036, D-066 → T-041
**Prompt:** P-015

## D-070 Native land and Settlement become context views · 2026-12-04
**Why:** the context layers competed with the journeys; each works better as its own view.
**Decided:** two separate views with no county click in them. Largest towns are removed. The Native ramp is flipped (darkest = 1784). Settlement uses log-spaced density classes (< 1 to 100+ per sq mi; the data is log-shaped, median 16, 99th percentile 182) plus a "no data" swatch.
**Rejected:** the census classes of D-049 (they crush the low end).
**In → out:** D-038, D-048, D-049 → T-041
**Prompt:** P-015

## D-071 County panel: Veterans and Land ads tabs · 2026-12-04
**Why:** land ads under the journey circles were hard to reach, so the county panel lists them.
**Decided:** a county with no ads shows the nearest ads, labelled with the distance. Under T-042 this is capped at 100 miles; beyond that the panel says there are none.
**In → out:** D-067 → T-041, T-042
**Prompt:** P-015, P-016

## D-072 Thinner lines, folding legend, condensed legend · 2026-12-04
**Why:** Lara (P-016): "set alpha to 64 so busy areas dont look opaque".
**Decided:** thinner lines at alpha 64. A journey click folds the legend and fits the journey. The legend is condensed: Settlement comes first, and each view's key shows only when the view is on. County borders show past zoom 5.5. Choosing a context view zooms out. Tooltip and title-box rewording.
**In → out:** D-068 → T-042
**Prompt:** P-016

## D-073 Zoom fix: no clamp during a fly · 2026-12-04
**Why:** deck.gl cancelled each fly because the view was clamped on every frame of the transition, so zoom stopped after one frame.
**Decided:** the clamp is skipped during a fly and applied to its destination instead.
**In → out:** T-041 uneven zoom → T-042 (first and repeat clicks now land on the same view)

## D-074 Native land view shows land taken before 1784 · 2026-12-04
**Why:** Lara (P-017): the unshaded east read as missing data; it was ceded before 1784.
**Decided:** reuses the T-022 zone (D-030) and the open areas. Legend note: "Unshaded: not yet ceded by 1840, or outside the United States." Reserves come first in the legend.
**Rejected:** the wording "no data" for the west (that land was still Native land in 1840); the T-022 uncertainty hatching (only the tooltip shows uncertainty for now; offered to Lara, not decided).
**In → out:** D-030 → T-043, `web/data/before_1784.topojson`
**Prompt:** P-017

## D-075 Central and western NY added as an open area; one light grey · 2026-12-04
**Why:** Lara (P-018): upstate New York had no shading. It was taken by NY State treaties and private purchases from 1785, per R1 (Fort Herkimer 1785, Phelps–Gorham 1788, the 1788–89 treaties).
**Decided:** a fourth open area, central and western New York. Everything not mapped by Royce shares one light grey. Lara tried dark, then chose light to simplify.
**In → out:** D-074, R1 → T-043 follow-up
**Prompt:** P-018

## Open (retro owed) · session 2026-12-04
- Maine and Vermont notes still unverified.
- `web/data/urban_places.json` is no longer loaded; Lara to delete or keep.
- `web/data/before_1784.topojson` was extracted from `archive/v2-exploded/data/native_land.topojson` plus a one-off shapely step. Re-extract it if C01 is re-run.
- Uncertainty hatching for the pre-1784 zone: offered to Lara, not decided.

## D-076 Story mode before Explore, step-through · 2026-12-04
**Why:** Lara (P-019): on page load, take the reader through one veteran's story to the wider picture, then to Explore.
**Decided:** `state.mode` story → explore. One step per arrow key, click or scroll gesture; ← goes back; "Skip to explore" and `#explore` skip the story. Explore itself is unchanged.
**Rejected:** scroll-driven scrollytelling (Lara chose step-through).
**In → out:** D-072 to D-075 (Explore as built) → T-043 master plan, T-044 shell
**Prompt:** P-019

## D-077 Script first; storyboard frames superseded · 2026-12-04
**Why:** the storyboard PNGs (2026-12-03) predate the current UI (one line colour, no towns, new settlement and cession ramps).
**Decided:** `docs/STORY.md` is the single source for copy, camera and map state; the story is built live in the app. `docs/storyboard/STORYBOARD.md` points to it; the frames are kept, not re-rendered.
**In → out:** D-053 → `docs/STORY.md`, T-044, T-045
**Prompt:** P-019

## D-078 Last-residence scene kept; lines undraw into circles · 2026-12-04
**Why:** Lara (P-019): the closing data overview stays; "lines should disappear to the circles (get undrawn) … then to explore where the lines appear again."
**Decided:** the journeys undraw into their last stop as the last-residence circles grow; in Explore the lines draw back in.
**In → out:** D-076 → T-043 (scene S10), T-046
**Prompt:** P-019

## D-079 Settlement shown as a reveal, not a timeline · 2026-12-04
**Why:** 640 counties changed borders over the period, so a census-by-census timeline would mislead.
**Decided:** counties fill from paper to their 1840 class, light classes first. No years on screen.
**In → out:** D-070 → T-043, T-046
**Prompt:** P-019

## D-080 Story v5: less text, documentary map · 2026-12-04
**Why:** Lara (P-020): the first pass was too text-heavy; the camera, flyovers and points carry the story, text is supplementary.
**Decided:** keyframes with exact copy in STORY.md; flyovers through Burnham's stops with place labels only; state-only places go to a point in the state; the copy and keyframes are settled before animation.
**In → out:** D-077 → STORY.md v5, T-045
**Prompt:** P-020

## D-081 Places and dates on the map · 2026-12-05
**Why:** Lara (P-021) liked text set directly on the map; the lower-left dateline felt disconnected from it.
**Decided:** each place and its date are a label at the point on the map; the dateline box is gone.
**In → out:** D-080 → T-045 (B-062a)
**Prompt:** P-021

## D-082 Scenes v5.1: one click per scene, script narration · 2026-12-06
**Why:** Lara (P-022): too many clicks; the narration should read like a storybook, next to the map.
**Decided:** one click per scene; label → narration → card play on their own; the flyovers (S4, S5) play from one click; a click mid-scene jumps to its end. Title card reworked, "Use arrow keys to navigate".
**In → out:** D-081 → STORY.md v5.1, T-045 (B-062b)
**Prompt:** P-022

## D-083 Scenes v5.2: reading order, IM Fell, cards, closing scenes · 2026-12-06
**Why:** Lara (P-023): read place and date first, then narration, then the card, left to right and top to bottom.
**Decided:** narration in IM Fell English, set under the label in the bottom-right half; `--narration-font` declared once (a second `:root` rule had overridden Lara's edit). Cards show only the quoted passage, no highlight; ad selling phrases in EB Garamond 600, ad card without scroll. S3 has no camera move. S9 starts from the grey pre-1784 east, no year shown. New closing scenes S10–S12. Explore gets a "Revisit the story" button where "Skip to explore" was.
**In → out:** D-082, D-074 → STORY.md v5.2, T-045 (B-062c), T-046
**Prompt:** P-023

## D-084 Historian copy fixes · 2026-12-04 to 06
**Why:** R15 (B-060, B-060a) checked the on-screen claims.
**Decided:** "twice captured at sea, imprisoned, and exchanged" (two captures, not one); "By 1869 … last of these pension files" dropped (widow files run later); Lara's 39,104 corrected to 39,134; Burnham's last stop is Vigo, Indiana; "Hartford (now East Hartford)".
**In → out:** R14, R15 → STORY.md v5.2
**Prompt:** P-020, P-023

## D-085 S10 footnote: what the circles leave out · 2026-12-06
**Why:** Lara's call.
**Decided:** footnote: of 78,745 files, the circles show the 39,134 veterans placed to a town or county; 6,809 placed only to a state and 18,894 widow files are not mapped. The widow-file exclusion may change later.
**In → out:** D-078 → STORY.md v5.2 (S10)
**Prompt:** P-023

## D-086 Three calls on the v5.2 build · 2026-12-06
**Why:** Lara's call.
**Decided:** Vigo's wider zoom in S5 is fine; S3a may scroll at small windows; "Revisit the story" reloads the page.
**In → out:** D-083 → T-046

## Open (retro owed) · session 2026-12-04 to 06
- S4 and S5 narration is placeholder copy for Lara to refine.
- Narrow screens are untested.
- Prompt numbers: B-062 to B-062c cite P-017 to P-020 as sent; this session's prompts are logged as P-019 to P-023 (P-017 and P-018 were already the Native-land prompts). P-015 stays empty.

## D-087 Last known residence as a third Explore layer · 2026-12-06
**Why:** ? (ask Lara). Her request (P-024): show the 39,134 mapped last residences from S10 in Explore, without journey lines.
**Decided:** a legend toggle between Journeys and Land for sale; on, it hides the journeys; land ads can stay on over it. Circles share the S10 look.
**In → out:** D-054, D-078 → T-048, `web/src/layers/residence.js`
**Prompt:** P-024, B-071

## D-088 Circle click: county panel, "journey" tag only, veterans only · 2026-12-06
**Why:** ? (ask Lara).
**Decided:** a circle opens the county panel in the journeys panel's format. Tag "journey" only; one-place veterans get no tag. Veterans only, no widow files (the 138 widow-only counties are not drawn). A journey row turns journeys back on with his line highlighted; a one-place row opens his card with the declaration and one stop. `vts` shows as "Vermont (county not named)".
**In → out:** D-069, D-071 → T-048, county.js, drawer.js
**Prompt:** P-024, B-071

## D-089 Cards and scans extended to one-place veterans · 2026-12-06
**Why:** a one-place veteran needs a card for the circle list to open (D-088).
**Decided:** `residents.json` (V01 §1.8) lists 39,134 veterans (11,640 journey, 27,494 one-place); veterans/ and scans/ extended for the 27,494 (card data 8 → 20 MB). 29 journey veterans have a residence county ≠ their last stop (county splits).
**In → out:** D-054, D-057 → V01 §1.8, W01, `web/data/`
**Prompt:** B-070

## D-090 Lara's review of the residence layer · 2026-12-06
**Why:** ? (ask Lara).
**Decided:** Journeys key "one line per veteran journey (total: 11,905)" + "Circles: where journeys end, sized by number of veterans per county."; residence key "Circles: last known residence of 39,134 veterans, sized by number of veterans per county."; a Methodology entry; zoom to the county on circle click; one shared circle style for S10 and Explore; a journey opened from a residence list keeps the county heading under the card, and clicking it returns to the list.
**In → out:** D-072, D-087 → T-048, layers/story.js, residence.js, config.js
**Prompt:** P-025, B-071a

## D-091 Residence work on its own branch; renumbered for the merge · 2026-12-06
**Why:** the story work ran on main at the same time (T-046, T-047 story pacing).
**Decided:** branch `last-residence` after the story work was committed; "approving all coding briefs go" covers B-070 and B-071; B-071a followed from her review. At merge the branch's ids were renumbered to avoid main's: T-047 → T-048, B-063/B-064 → B-070/B-071, P-021/P-022 → P-024/P-025.
**In → out:** D-032 → T-048
**Prompt:** P-024

## Open (retro owed) · session 2026-12-06 (last residence)
- The new one-place scans are not eye-checked.
- Some one-place quotes come from a removal row and read as a move; the card data doesn't flag them.
- `scans/SOURCES.md` still cites 12,226 journey NAIDs (now 11,905).
- Circle zoom fits a ±0.3° box, since the 1840 county shapes lack place_id.
