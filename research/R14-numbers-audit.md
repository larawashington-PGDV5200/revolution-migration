# R14 Numbers audit: what the final viz shows (2026-12-03)

> **Update (2026-12-06 audit & regex pass):** Fixed `A04_places.ipynb` key cleaning (stripping `(Ext)`, `Dist.`, `P.`, `DC` and dropping non-county territory polygons including `vts`) and `A05_residences.ipynb` regexes (hyphenated states, `county of X` vs `CTY_PRE` collisions, SC districts, `"sd."`, `"<County> ss."`, state-named counties like Delaware NY/OH, spelling aliases, parent-state towns). Updated counts in `web/data/story_stats.json`: **13,469** journeys (**32,828** stops across **1,103** counties); **42,797** veterans with a county-level last known residence (**29,512** single-place, **3,313** state-only, **20,438** widow residences out of **25,599** W files); **6,336** county land ads across **255** counties (**627** state-only); **257** cessions, **59** reserves; **1,276** matched 1840 counties (**69** unmatched). The historical pre-audit tables below are retained for reference.

Recomputed from `data/processed/` and checked against `web/data/`. The audit confirmed the old count (8,505). Lara then changed the journey rule (T-029), and the numbers below are the current ones.

## 1. Journeys on the map: 11,712 (T-029)
| Step | Files |
|---|---|
| All pension files | 78,745 |
| Claim files (S, W, R, BLWT) | 76,076 |
| Veteran has at least one stop read from his own declaration | 44,218 |
| **Drawn**: 2 or more town/county stops after the rule below | **11,712** (S 6,935 · W 2,901 · R 1,872 · BLWT 4) |

By number of stops: 2: 8,272 · 3: 2,478 · 4: 685 · 5+: 277. Stops: 28,228. **11,392 cross a county line**; 320 are moves between towns in one county.

**Rule (V01 §1.1, T-029):** veteran stops only (born, enlisted, removed_to, now_resides; not married, and not the most-named-state fallback). Then:
1. **State-level stops are dropped** (16,551 of them). The veteran stays in.
2. **Same place told twice is one stop** (1,779 merged): a town next to a county-level stop of the same county, or the same town twice in a row (e.g. Catskill under Albany, then Greene). The merged stop keeps the earlier stop's kind, year and snippet, at the town's location.
3. The veteran is kept if 2 or more stops are left.

**vs the old rule (8,505):** 7,823 kept, 682 dropped (they were the town + own-county pairs), 3,889 added (they had a state-level stop).

**Method note for the page:** the map draws only town/county-level travel, and state-level stops are left out. So a line can skip a stop the veteran named (e.g. "removed to Kentucky" with no county).

## 2. How "town" and "county" are decided (A05 §5.2–5.6)
Each stop is the text after a trigger ("born in", "removed to", "resident of"…), up to the next trigger. In that text:
1. **County**: "county of X" or "X county", where X is a known county name (`places`). "Said / aforesaid county" takes the county in the page header.
2. **Town**: a town-like phrase whose name + state is in the Blevins & Helbock post-office gazetteer (offices by 1850) **and** that name is in only one county of the state. It is drawn at the post office's modern coordinates. A town with no county stated takes the 1840 county it falls in.
3. **State**: as stated, the header's state after "said state", or inferred from a county name found in only one state.
4. If no town or county resolves, the stop is state-level.

"Town or county" means **the name matched a gazetteer**, not that a person checked it.

## 3. Accuracy: what to say on the page (Lara, 2026-12-03: no labelled sample)
The old "90–95% / 85%" came from an informal spot check by Claude of about 60 rows (2026-12-02, before the T-025 fixes). The rows weren't saved, and with about 20 rows per kind the margin is about ±13 points. Don't quote it as a measured rate.

**Why stops can be wrong or missing** (for the methodology):
- **Pattern matching, not reading.** Stops are found by fixed phrases ("removed to", "resident of"); a place told another way is missed. Burnham's file names 15 places and the pipeline finds 8.
- **Army marches read as moves.** "Removed to" also appears in service narratives; the filter catches most but not all.
- **Same-named places.** A county name with no state is assigned to the one state that has it; a town name in two counties is not placed at town level.
- **Spelling and OCR.** Clerks' spellings ("Lowden" for Loudoun) and OCR errors fail to match or match the wrong place.
- **Headers.** "Said county" takes the county in the court header, which is usually but not always where the applicant lived.
- **Order is as told, not dated.** Most moves have no year; a few years come from the wrong clause.
- **Locations are snapped.** A stop is drawn at a town's post office or a county's centre.

## 4. Applied-from by state, all records
Table: `research/applied_by_state.csv` (replaces the by-1840 version). Applied-from = residence in the latest declaration in the file (A08 `final_state`); veteran's or widow's.

| | Files |
|---|---|
| Claim files | 76,076 |
| **Applicant stated where they lived** | **52,149** (veteran 33,127 · widow 19,022) |
| … at town or county | 44,910 |
| … state only | 7,239 |
| No stated residence found | 23,927 (see §5) |

Top states: NY 10,428 · MA 5,696 · CT 3,863 · VA 3,449 · VT 3,247 · ME 3,061 · PA 3,034 · NH 2,625 · OH 2,559 · KY 2,289 · NC 2,023 · TN 1,952. The CSV also has where the 11,712 journeys end, by state.

**Caveats:** widows' residences are the widow's own, often after the veteran died (1836–1850s). Five files resolve to California, Deseret or Oregon: read them before showing. SC, DE and DC are mostly state-only, so they show here but barely on the county map.

## 5. Why 23,927 files have no stated residence
Every declaration had to name where the applicant lived. The gap is in the digitised files and in our extraction, not in the law:

| Why | Files | Median pages |
|---|---|---|
| Only a card or cover is digitised, with no declaration text (incl. 2,055 BLWT) | 13,264 | 1 |
| Text exists, but no page was recognised as a declaration (A03 page finder) | 6,206 | 18 |
| A declaration page was found, but its residence phrase didn't match | 4,457 | 22 |

11,829 of these were given the state named most often in the file (A05 fallback). That is not where they applied from, so they're left out of §4.

**Main fixable miss:** the standard court opening "personally appeared … Edward Wheeler **of Fleming in said county**, aged seventy nine" has no "resident of", so A05 doesn't catch it. Adding that formula as a `now_resides` trigger would recover many of the 4,457, and some state-only stops would gain a town.
