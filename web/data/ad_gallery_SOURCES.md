# SOURCES: ad_gallery.json (T-035, B-056, 2026-12-03)

Up to 6 illustrative land ads per place, each with a LoC IIIF crop and a short excerpt. Illustrative, not complete.
Built by `rx-pipeline/scripts/W02_ad_gallery.py` (rerunnable; page sizes cached in `data/interim/w02_page_sizes.json`).

| Item | Source | Method / limits |
|---|---|---|
| Ads | `data/interim/ads.parquet` (B01, after T-025) | One row per land-sale block. Same land-sale keyword filter, so a few non-land notices get in (one of the 10 crops checked was a newspaper notice). |
| Page image | LoC IIIF (`iiif_service`), size from `info.json` | Public domain. Image URL = `${iiif}/${region}/${w},/0/default.jpg`. |
| Crop box | `block_bbox` (`RevX_OCR_results` block_level, rev `9247770…`) scaled per page | Scale per axis = IIIF full width / chunk page width (and height / height). Chunk page size comes from `.chunks.json` in the HF bucket `RevolutionCrossroads/RevolutionCrossroads_VLM_OCR` (`chronicling_america/<lccn>_parsed/<lccn>_<date>_<ed>.pdf/`, chunk page = page − 1). Pad 80 px left/right, 40 px top/bottom, clamped to the page. |
| Excerpt | `block_text`, whitespace collapsed | Fixed keyword rule, no model (below). |
| Not used | ML or LLM models; no OCR engine run | |

## Selection rule
1. Candidates: the first printing of each run that is `date_ok` and not `is_fallback`. This is `is_run_first`, unless that printing fails `date_ok`; then the run's next usable printing is used.
2. Rank, best first: not a legal notice → mentions land (land, acres, plantation, farm, tract, lot) → OCR block type `Text` (header boxes often cover only the heading) → ≤ 1,500 characters (longer blocks are usually several notices merged) → number of selling words → acres and price stated (0–2) → text length (capped at 1,500).
   Legal notice = complainant, defendant, (bill) in chancery, decree, sheriff. These only fill a place's list when there aren't enough other ads (28 ads, `"legal": true`).
3. Spread across decades: take the best ad from each decade in turn until the place has 6.
4. Reprints are skipped (added 2026-12-03, after 109 places showed repeats). B01's run grouping misses reprints that are in another paper, or whose OCR differs. Before an ad is taken, it is compared with the ads already chosen for that place, and skipped if any of these hold (no model):
   - the same first 150 letters
   - word-3-gram Jaccard ≥ 0.45
   - ≥ 0.6 of the shorter text's 3-grams inside the longer one (one printing cut short by OCR, or merged into a bigger block)

   So the best-ranked printing that has a crop is kept, and the next distinct ad refills the slot. Word 5-grams at 0.6 were tried first, but OCR noise left 135 repeats.
5. An ad whose page has no chunk size (issue not in the bucket) is skipped, and the next ad is taken.
6. Within a place, ads are ordered by date.

## Excerpt rule
Selling words in 3 tiers:
1. fertile, well watered, timber(ed), meadow(s), mill seat, rich, excellent, orchard, good soil, healthy situation / country / neighbo(u)rhood
2. valuable
3. situated / situate

Find the first hit of the best tier present. Back up to the sentence start (. ; : !), at most 100 characters before the hit. Take ≤ 240 characters, cut at a word, and mark cuts with `…`. With no hit, the excerpt is the start of the text and `hit` is null (192 ads).
A bare "healthy" is not counted: it describes enslaved people in sale ads, not land.

## Scale: why per page, not one constant
- 69% of selected pages have IIIF / chunk = 1.302. The rest were rendered smaller or larger for OCR: 2.0–2.6 (chunk width ~1,900–2,000 px, 1770s–1810), 3.0–3.5 (1810, ~1,900 px), and 0.13 (some 1770s Virginia gazette pages rendered at ~23,000 px).
- The x and y scales agree within 2.5% on every page (0.975–1.012).
- A per-paper constant was tried for issues missing from the bucket. It misplaced 2 of 2 crops it was checked on, so it was dropped.

## Checks (by eye, crops fetched to a scratch folder, not kept)
10 crops, one per paper, 1772–1810, covering every scale regime. The scale placed the box on the ad in **10 of 10**.
The crop frames the ad well in 9 of 10. The miss (`wvs_monongalia`, Alexandria daily gazette 1810-02-07) is an OCR block that merges a whole column of notices; the ad is at the top.
In 2 of 10, the OCR split the ad, so the opening or closing line falls outside the crop. 1 of 10 is not a land ad (Norfolk gazette 1810, a newspaper notice that mentions "lands for sale").
- **Coder note:** LoC's IIIF server returns a blurred, blank image when asked to upscale. Request `w = min(wanted, region width)`; 3.6% of regions are under 800 px wide, the smallest 83 px.
- These crops were checked before the reprint fix. The scale method is unchanged, so the result holds; some of the 10 ads may no longer be in the file.
- **Repeat check after the fix:** every pair of ads within a place was compared with a looser test (same first 60 letters, 3-gram Jaccard ≥ 0.4, or containment ≥ 0.6). It flagged 4 pairs; none is a reprint, so 0 repeated texts remain.
  - 2 pairs share only legal boilerplate (MS acts of Congress; DC marshal's sales).
  - 2 re-advertise the same tract in new wording, 1–2 years apart (vas_kingwilliam, Brooke estate 1808/1810; vas_westmoreland, Henry Lee trust 1803/1805). These are kept.

## Counts (run 2026-12-03, after the reprint fix)
- 269 of 282 places in `ads.parquet` have ≥ 1 ad: 247 of 255 `ads_counties.json` places, plus 22 state-level keys (e.g. `VA`, `Northwest Territory`) for state-precision ads.
- 1,085 ads, 67 papers; the fix removed 169 repeats.
- 129 places have 6 ads and 140 have fewer: 62 have 1, 24 have 2, 25 have 3, 19 have 4, 10 have 5. Of the 255 map places, 117 are full and 130 are short.
- By decade: 1770s 261, 1780s 129, 1790s 157, 1800s 436, 1810 102. File is 708 KB.
- 178 ranked candidates were skipped because their issue isn't in the bucket. This is mostly the 1776–80 Virginia gazettes (sn84024739, sn84024742).
- No usable ad (13):
  - Paper-place guesses only (`is_fallback`): mas_suffolk, ris_bristol, ris_newport, scs_charlestondist, wvs_ohio
  - Every ad fails `date_ok`: kys_boyle, kys_spencer, vas_roanoke, wvs_putnam
  - Issue not in the OCR bucket: ncs_beaufort, ncs_guilford, ncs_johnston (Virginia gazette 1775–80), pas_fayette (sn84038410 1795–96)

## Limits
- Excerpts and crops are OCR blocks. Block edges follow the OCR, not the ad, so some crops split or merge ads.
- `usd_acre` is null everywhere until the currency check (PLAN §3a). `price` is as printed.
- The place is the county that ads.parquet assigned (the first one the ad names). An ad that names several counties appears under the first.

**2026-12-03 addendum (Lara: "drop one, keep most recent").** The same tract re-advertised in new wording keeps only the most recent ad: `SAME_TRACT_OLDER` in W02 drops the older ad and any reprint of it, and the slot refills. Dropped: vas_kingwilliam 1808-09-20 (William Brooke estate; kept 1810-03-16), vas_westmoreland 1803-09-03 (Henry Lee deed of trust; kept 1805-11-19). Replacements (West Point 1802-11-15; John Rose executors 1803-09-28) viewed by eye: both framed. Still 1,085 ads.
