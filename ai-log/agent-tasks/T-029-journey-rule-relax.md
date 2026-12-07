# T-029 Journey rule: drop state-only stops, merge same-place pairs

Written 2026-12-03 from the R14 numbers audit (`research/R14-numbers-audit.md`). Decisions by Lara, same session.

## Goal
Draw every veteran with 2 or more town/county stops, not only those with no state-level stop, and stop drawing a town and its own county as a move.

## Decisions (Lara, 2026-12-03)
1. **State-only stops are dropped, not the veteran.** The methodology will say the map draws only town/county-level travel and omits state-level stops.
2. **Same-place pairs merge.** A town stop next to a county-level stop in the same county is one stop (keep the town's location, the earlier stop's kind, year and snippet). Two different towns in one county stay two stops.
3. **No accuracy sample.** The page says stops come from pattern matching and may be wrong, with the reasons.
4. **State view uses all pension records**, not only those filed by 1840.

## Files
- `rx-pipeline/notebooks/V01_journeys.ipynb` (1.1 rule, markdown, assertions); rerun → `web/data/` (journeys_county, veterans/, applied, story_stats).
- `research/applied_by_state_1840.csv` → `research/applied_by_state.csv` (all years); R14 updated.
- Not touched: A05, A08, `web/src` (Lara's), `docs/STORY.md` (numbers listed in Result for Lara).

## Done when
- V01 runs top to bottom with nbconvert (`revx`); assertions pass, including: no state-level stop, no consecutive town + county pair in one county.
- New counts in the Result below; featured veterans still pass.

## Why an agent
V01 is agent-written export code; the change is mechanical from Lara's decisions.

## Result (2026-12-03, Claude in the main session)
**Changed:** V01 §1.1 (rule in pandas: `drawable()`, table `jsrc`), cell 1.1 diagnostic, markdown 1.0 and 1.1, assertions (new count range 11,000–13,000 / 25,000–31,000; no town next to a county stop of the same county). Reran V01 with nbconvert (`revx`): all assertions pass. `npm run build` passes. Old `web/data` copy in the session scratchpad.
**Odd, fixed in the rule:** the same town can sit under two counties in one file when a county was split (Catskill: Albany → Greene 1800; Parma: Genesee → Monroe 1821). The same town twice in a row now merges too.

**Counts**
| | before (T-025) | T-029 |
|---|---|---|
| veterans / stops | 8,505 / 20,383 | **11,712 / 28,228** |
| 2 · 3 · 4 · 5+ | 6,027 · 1,823 · 489 · 166 | 8,272 · 2,478 · 685 · 277 |
| cross a county line | 7,567 | 11,392 |
| journeys starting at a birthplace | 7,097 | 8,937 |
| applied points with a born journey | 6,807 | 8,301 |
| reason files with a located journey | 300 | 527 |

12,552 (the audit's estimate) didn't include the merge; the merge drops 682 old and some new journeys to one stop. Unchanged: applied points 44,910, ads, dated removals, rejection-by-places (it uses all stops, state-level included).
**Featured:** all 5 still pass and read in order. Burnham (54114332) still has 8 stops.

**For Lara (not edited):** `docs/STORY.md` beat 8 and caveat 10 (8,505 → 11,712; 6,027 · 1,823 · 489 · 166 → 8,272 · 2,478 · 685 · 277). The `web/src/config.js` caveat lines 71–72 (rule wording, accuracy claim). Suggested wording is in R14 §1 and §3.
