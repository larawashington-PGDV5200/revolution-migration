# T-025 A05 v2 fixes: New York County sink, stop order, stop years

Written 2026-12-02 from the T-024 open questions (Result section of T-024-journeys-map.md).

## Brief
```text
Goal: Fix three A05 v2 extraction errors, then rerun A05 → A08 → V01 so the web data picks them up.
Context: rx-pipeline/notebooks/A05_residences.ipynb (v2, written by Claude); T-024 Result, open questions 1–3; docs/DATA.md.
Do: fixes 1–3 below, each with a before/after count printed in A05; rerun A05, A08, V01 with nbconvert.
Don't: change triggers or the journey rule beyond what is listed; add sources; edit data/raw; commit or push; take screenshots.
Output: edited A05 (5.4, 5.5, 5.7 + Notes); rerun A08 and V01; refreshed web/data; Result section in this file.
Report back: before/after counts per fix, journey counts by n_stops vs T-024, featured veterans still valid, anything odd.
```

## Fixes
1. **New York County sink.** 1,311 rows land on `nys_newyork`, but most snippets name another county ("said county of Suffolk", "town of Van Buren in said county") or the city only incidentally. Find which path sends them there (header county from `find_county(t[:300])`, `CTY_PRE` reading "…new york county of X", `CTY_OF` failing when no terminator follows the county name, e.g. "county of suffolk aged…"), and fix it at the source. Keep New York County only when the text names New York City or New York County for that stop. Print `nys_newyork` rows before/after and read 20 after-fix rows.
2. **Zig-zag order.** Removals are sorted by page and offset, so a summary page's removals interleave with the declaration's. Take removals from one source per file: the veteran's main declaration (the page run with most triggers); add a removal from other pages only if its place isn't already in the journey. Where removals carry plausible years, order dated ones by year, undated ones stay in text order between them.
3. **Wrong years.** The year search takes any 17xx/18xx within 40 characters before to 120 after the trigger, so it often catches the declaration date. Search only after the trigger (before the next trigger), and accept a year only if plausible for its kind: born ≤ 1767; enlisted 1775–1783; removed_to between the born year (or 1750) and the application year − 1. Otherwise null.

## Done when
- A05, A08, V01 run top to bottom; assertions pass.
- `nys_newyork` count drops sharply and 20 read rows look right.
- No born year ≥ 1768, no enlisted year outside 1775–1783, no removal year ≥ application year.
- Featured veterans in V01 still pass (swap if not; note it).

## Why an agent
Lara asked for the fix in A05 (2026-12-02); A05 v2 is Claude-written code.

## Follow-up (Lara, 2026-12-03)
- Read removal years just before the trigger too (removals only); keep the "until" guard; then update V01 text and docs/STORY.md numbers. Brief B-046a.

## Result (2026-12-02, agent)
**Changed**
- `rx-pipeline/notebooks/A05_residences.ipynb`: 5.4, 5.5, 5.7, 5.10 asserts and Notes. Also one line in 5.3 (the `CTY_OF` regex; it isn't a trigger).
- `rx-pipeline/notebooks/V01_journeys.ipynb`: the count assertion now pins T-025 counts (8,300–8,700 veterans, 19,800–21,000 stops). The old 7,700–7,845 range failed.
- Reran A05 → A08 → V01 with nbconvert (`revx` kernel; `nbconvert` is the pipx one, its `python3` kernel has no duckdb). Assertions pass. Refreshed `web/data`: journeys_county, applied, story_stats, veterans/0–9. `npm run build` passes.
- Not rerun: A06 doesn't read residences, and A08 doesn't read A07 (A07 labels stay stale).

**Fix 1 (New York County).** Cause: the header "state of / district of New York, county of X" was read as "new york county" (`CTY_PRE`, earliest match wins). So `hcty` became New York for nearly every NY page, and "said county" took it (1,551 of 1,975 raw rows). The town regex also read "of new york county" as the town New York (360 rows). A further cause was `CTY_OF`: "county of clinton ss" / "suffolk aged" had no terminator.
- Fix: `CTY_OF` keeps the longest known county name in the next 3 words. A state name after "state / district / commonwealth of" is skipped as a county ("district of new york" too), and a state name is never a town in the generic town pattern.
- `nys_newyork`: **1,311 → 267** rows. I read 20 of them plus all those without "city/county of New York" in the snippet: 262 of 267 name the city or county, and the other 5 point back to a header that does ("city aforesaid").
- Side effect: about 3,000 `now_resides` rows went from state to county (MA, ME, CT, NH, VA…: "resident of X in said county" now finds the header county). I checked 15; they are right.

**Fix 2 (order).** The main declaration is the run of consecutive pages with the most rows. Its removals come first, in text order; removals from other pages are added only for new places. Dated removals are then sorted by year in their own slots.
- Files with removals from more than one page run: 921 → 538. Removals: 14,546 → 14,264.
- 19 people reordered by year.
- `married` now sits before the removals (it's not in journeys).

**Fix 3 (years).** Search after the trigger, before the next. Plausibility as specified (no application year → 1850 cap). Added one guard beyond the brief, see Odd 1: a year after "until" is the year he left, so it's rejected.
- Kept rows with a year → plausible: born 12,244 → 11,725 · enlisted 240 → 173 · removed_to 2,163 → 1,950.
- Before T-025: 3,122 born ≥ 1768, 640 enlisted outside 1775–83, 226 removals ≥ application year. Now 0 / 0 / 0 (asserted in 5.10).

**Counts vs T-024**
| | T-024 | T-025 |
|---|---|---|
| veterans / stops | 7,825 / 18,696 | 8,505 / 20,386 |
| 2 · 3 · 4 · 5+ | 5,590 · 1,640 · 442 · 153 | 6,027 · 1,822 · 488 · 168 |
| counties | 862 | 888 |
| applied points / has_born | 42,289 / 6,185 | 44,910 / 6,807 |
| dated removals / ≤ 1810 | 5,890 / 4,199 | **1,950 / 1,411** |
| A08 moves dated both ends / ending ≤ 1810 | 6,552 / 2,836 | 3,257 / 903 |
| A08 served≠final | 52.6 % | 52.7 % |

**Featured:** all 5 are still journeys, and their order reads right on the page. No swap is needed. Israel Clark's Hancock stop moved from 2nd to last, which is correct. Years left wrong: Wisner Ulster 1784 (the year he left); Clark Hancock 1775 (a service date after the trigger); Deming has a Dalton removal (county) plus Dalton now_resides (town), and the removal is dated 1832. Rickabaugh's removals are now undated (they were right before).

**Odd / for Lara**
1. Fix 3 as written loses most removal years. Chained narratives put the arrival year *before* the trigger ("in the fall of 1792 when he moved to X, where he lived until 1795…"), and after it comes the leave year. Without the "until" guard, every Rickabaugh/Wisner year shifted one stop (40 people reordered wrongly). A follow-up could read "in YEAR when he removed to" just before the trigger, for removals only. Story stats on dated removals (≤ 1810) need a rethink.
2. More journeys (+680) come from fix 1 resolving county headers. V01's 1.2 markdown and STORY numbers still cite T-024 counts.
3. `web/` had uncommitted changes from parallel work (index.html, src/*, new layers, V02, T-026–28) when I started. I didn't touch them; the build includes them.

### Addendum B-046a (2026-12-03, agent): removal years before the trigger
Lara: yes to pre-trigger years for removals, keep the "until" guard, update numbers. This supersedes the fix 3 numbers and Odd 1 above.

**A05 5.5:** for `removed_to`, `year_pre` = "…YEAR [,/-] [when/where/and/then] [he/i] removed…". It must sit within 60 characters before the trigger and after the previous trigger. It is not used if it's the very year the previous stop already took ("removed to A in 1800 and removed to B"). 5.7 uses it only when there is no plausible year after the trigger, with the same bounds (born year or 1750 … application year − 1).

Two guards added to the after-trigger year, both found while reading the featured veterans and a 15-row sample:
- `untill` (spelt so) joins until/till.
- A year after ". that" / "; that" is rejected: it belongs to the next statement. Israel Clark's Hancock stop took "…now resides. that … may 1775" and sorted 2nd.

**Dated removals:** 5,890 (v2) → 1,950 (T-025) → **3,947** now (1,809 from after the trigger + 2,138 from before). **≤ 1810:** 4,199 → 1,411 → **2,881**. People reordered by year: 52. A08 moves dated at both ends: 4,159; ending ≤ 1810: 1,764.

**Journeys:** 8,505 veterans, 20,383 stops. By number of places: 2: 6,027 · 3: 1,823 · 4: 489 · 5+: 166. Counties: 888. The V01 count assertion didn't need widening.

**Featured (all read right in order):**
| Veteran | Years |
|---|---|
| Rickabaugh | 1761 · 1792 · 1795 · 1798 · 1801 · 1804 (all right) |
| Wisner | 1755 · Ulster 1784 (the year he left; arrival ~1778) · 1800 · Coshocton undated · 1819 · 1825 |
| Kelley | 1742 · 1763 · 1803 |
| Clark | 1750 · 1786 · 1787 · 1796 · 1814 |
| Deming | 1756 · two undated · Dalton (county) 1832 + Dalton now_resides 1832 |

**Sample (15 dated removals):** 13 right. The misses are a year in the next sentence (". he was allowed pension … 1833") and "moved from SC in the fall of 1786 to Kentucky", where the year sits inside the trigger and the next clause's 1806 is taken.

**Docs:**
- `docs/STORY.md` (the v3 draft in the working tree):
  - header "after T-025 (2026-12-02)" → "after T-025 and B-046a (2026-12-03)"
  - beat 5: 1,822 / 488 / 168 → 1,823 / 489 / 166 (8,505 and 6,027 unchanged)
  - caveat 7: "only 1,950 moves carry a year after T-025" → "3,947 moves carry a year (2,881 of them by 1810)"
  - v3 has no rejection, award or has_born numbers (cut), so none changed. Current values in `story_stats.json`: rejection 13.0 → 19.0 → 22.1 → 22.7 → 24.7 %; S median award $80 (1,730 files), IQR $36–105; has_born 6,807 applied points / 7,097 journeys.
- V01: caveat in 1.0, featured note in 1.2, the 1.1 comment (rule alone 8,526) and the `story_stats.source` label.

**Tested:** A05 → A08 → V01 with nbconvert (`revx`), all assertions pass; `npm run build` passes. `web/src` and `web/index.html` were not touched.
