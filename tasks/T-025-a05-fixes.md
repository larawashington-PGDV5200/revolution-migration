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
