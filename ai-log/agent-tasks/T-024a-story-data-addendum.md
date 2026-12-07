# T-024a Addendum to T-024: export the data the story needs

Written 2026-12-02 for the agent already executing T-024. Fold into the V01 export and the app's data layer.
**Don't build the narrative beats or animations yet**; only make the data and code shape ready for them.
Context: `docs/STORY.md` (beats + watchouts).

```text
Goal: Extend V01_journeys and the web data so every beat in docs/STORY.md can be driven from the exported files.
Context: docs/STORY.md; T-024 decisions still hold. Data from A05 v2 / A08 (2026-12-02).
Do: the additions below, in V01; keep files small; print counts that match the "Expected" column.
Don't: build scroll beats, animation or new UI beyond T-024; re-run A05/A08; add sources; commit.
Output: additions to web/data (below) + a short section in V01 describing them.
Report back: counts vs expected; file sizes; anything that doesn't match.
```

## Additions

| # | What | File / field | Source | Expected |
|---|---|---|---|---|
| 1 | **Applied-from points for every claim** (not only journeys): one per file at town or county level, lon/lat, precision, claim type, declarant (veteran/widow) | `applied.json` (columnar) | `residences` kind = now_resides, the row A08 picked as final (match `households.final_place_id`; take town lat/lon if precision = town, else `places` lat/lon) | ~42,263 points (town + county) |
| 2 | **Outcome tag** per veteran and per point: `successful` (S, W), `rejected` (R), `bounty` (BLWT) | field `outcome` in `veterans.json`, `applied.json` | `households.claim_type` | — |
| 3 | **Birthplace flag** per applied point: has a located birthplace → journey exists | field `has_born` in `applied.json`; journeys keep `kind` per stop | `journeys_county` | 6,526 with born + located |
| 4 | **Stop index per stop** for line-drawing animation (0 = first stop) and `n_stops` per veteran | `journeys_county.json` | — | 2: 5,605 · 3: 1,644 · 4: 443 · 5+: 153 |
| 5 | **Reason themes** per veteran: family (family + spouse); age_health (age_health + climate); poverty; land_work. Drop pension_admin (15% precision). Quote = statement snippet + page | `veterans.json`: `reasons: [{theme, quote, page}]`; plus `reasons_index.json`: theme → [NAID] | `reasons.parquet`, `source = 'reason_statement'` only | 1,638 files; 279 with a located journey |
| 6 | **Ads with year and scope** (in-state vs out-of-state): per county × year or per ad run: lon, lat, year, scope, paper | `ads.json` (per run, columnar) replacing or alongside `ads_counties.json` | `data/interim/ads.parquet` (`is_run_first`, not `is_fallback`); scope = `state` vs `paper_place_id`'s state | ~5,300 in / ~1,660 out |
| 7 | **Dated removals** flag: keep `year` per stop where stated | `journeys_county.json` stop year | `residences.date` for removed_to | 4,199 ≤ 1810 of 5,890 dated |
| 8 | **Award amount (v0) + bounty acres** per veteran for the cards; null if none | `veterans.json`: `award_usd_year`, `award_quote`, `award_page`, `blw_acres` | `data/interim/award_hits_v0.parquet` (regex over all pages: NAID, pageNumber, hit); parse $ amount, ×12 if "per month"; per file take the **first** hit by page (not max); `households.blw_acres` | 7,029 files with a rate; 3,068 with acres |
| 9 | **Story stats** used in text, computed once | `story_stats.json` | files, households, the above | file type counts; rejection by n_stops among veterans with a readable declaration (13% → 25%); median award (S files ≈ $80) |

## Code shape (for the beats later)
- Journeys rendered with a layer that can animate drawing by stop index (deck.gl `TripsLayer`, timestamps = stop index), or keep PathLayer but structure data so swapping is trivial.
- Filters via `DataFilterExtension` on `outcome`, `n_stops`, `has_born`, reason theme, ad `scope` and `year`, so beats can fade and filter on the GPU.

## Watchouts
See `docs/STORY.md` § Watchouts. In particular: widow files' applied-from is the widow's home (keep `declarant`); award amounts are unchecked (v0); rejection stats must be computed within files with a readable declaration.
