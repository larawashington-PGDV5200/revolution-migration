# T-035 Land-ad gallery per place (web sidecar) (renumbered from T-032 at merge)

Written 2026-12-03. Lara approved: up to 6 ads per place, illustrative not complete; excerpts by a fixed selling-word rule (no model). Branch `source-panel`.

## Brief
See `log/PROMPTS.md` B-056 (sent verbatim).

## Goal
For each land-ad place on the map, pick up to 6 illustrative ads with a cropped image of the original (LoC IIIF) and a short excerpt of what the ad says about the land.

## Data contract (the coder builds against this)
`web/data/ad_gallery.json`:
```json
{ "vas_fairfax": [ { "id": "sn84024741_1774-11-24_ed1_p3_2-Text-38", "paper": "The Virginia gazette", "date": "1774-11-24",
  "page": 3, "acres": 500, "price": "£500" , "usd_acre": null, "printings": 1,
  "iiif": "https://tile.loc.gov/image-services/iiif/service:…:0384", "region": "1646,216,741,344",
  "excerpt": "A VERY valuable tract of LAND, in the county of Fairfax …", "hit": "valuable",
  "issue": "https://www.loc.gov/item/sn84024741/1774-11-24/ed-1/" } ] }
```
- Keys = `place_id` in `web/data/ads_counties.json`. Ads in a place's list are ordered by date.
- Image URL = `${iiif}/${region}/${width},/0/default.jpg` (the coder picks the width). `region` is in IIIF full-size pixels (x,y,w,h), padded a little, clamped to the page.
- `price` = `price_as_stated` (or null); `excerpt` as printed (whitespace collapsed), ≤ ~240 chars, `…` where cut; `hit` = the selling word the rule found (null if none).

## Selection rule (write it in SOURCES.md)
First printing of a run (`is_run_first`), `date_ok`, not `is_fallback` (paper-place guesses aren't about that place), not a legal notice (complainant, bill in chancery, decree, sheriff's sale → lower rank, not dropped if that's all there is). Rank: selling-word count, then acres/price stated, then text length; spread across decades. Up to 6 per place.

## Files
- New: `rx-pipeline/scripts/W02_ad_gallery.py` (rerunnable), `web/data/ad_gallery.json`, `web/data/ad_gallery_SOURCES.md`.
- Reads: `data/interim/ads.parquet`; IIIF `info.json` for page size; OCR chunk page size from bucket `RevolutionCrossroads_VLM_OCR` (see `docs/storyboard/shortlist/SOURCES.md` for the scale method).

## Done when
- Count of places with ≥1 ad / of 282, ads total, file size (< 1 MB).
- 10 crops viewed by eye across papers and decades: the crop frames the ad; success rate reported.
- Places with no usable ad listed.

## Why an agent
Mechanical selection and URL building; Lara asked for it.

## Result
2026-12-03, data-analyst; revised the same day to drop reprints. Method and limits are in `web/data/ad_gallery_SOURCES.md`.
- **Places:** 269 of 282 have ≥ 1 ad (247 of 255 in `ads_counties.json`, plus 22 state-level keys). **1,085 ads**, 67 papers. **File size:** 708 KB.
- **Fill:** 129 places have 6 ads and 140 have fewer (62 have only 1). Of the 255 map places, 117 are full and 130 are short.
- **Reprints:** removed within each place before picking: same first 150 letters, word-3-gram Jaccard ≥ 0.45, or containment ≥ 0.6. The best-ranked printing that has a crop is kept, and the slot is refilled. The fix removed 169 repeats (1,254 → 1,085 ads).
  - A looser pairwise recheck finds **0 repeated texts**.
  - 4 pairs are flagged but are not reprints. 2 share only legal boilerplate. 2 re-advertise the same tract in new wording 1–2 years later (vas_kingwilliam, vas_westmoreland); these are kept.
- **Scale:** per page and per axis (IIIF full size / `.chunks.json` page size), since no single constant holds. 69% of pages are 1.302; the rest range 0.13–3.5 because some OCR renders were resized. A per-paper constant fallback misplaced 2 of 2 crops it was checked on, so it was dropped. Ads from issues not in the bucket are skipped.
- **Crops by eye:** 10 of 10 correctly placed (10 papers, 1772–1810, every scale regime). 9 of 10 frame the ad; the miss is an OCR block that merges a whole column. 2 are OCR-split (one line outside the crop), and 1 is a non-land notice from the B01 filter. Request width ≤ region width: LoC returns a blank, blurred image when asked to upscale.
- **No usable ad (13):**
  - Fallback-only: mas_suffolk, ris_bristol, ris_newport, scs_charlestondist, wvs_ohio
  - Fail `date_ok`: kys_boyle, kys_spencer, vas_roanoke, wvs_putnam
  - Issue not in the bucket: ncs_beaufort, ncs_guilford, ncs_johnston, pas_fayette
- **Contract additions:** optional `"legal": true` on 28 legal-notice fill-ins. `hit` is null on 192 ads.
- **Addendum 2026-12-03 (orchestrator, Lara: "drop one, keep most recent"):** same-tract re-ads keep only the most recent (`SAME_TRACT_OLDER` in W02): vas_kingwilliam 1808 and vas_westmoreland 1803 dropped, slots refilled; 1,085 ads, 0 repeated texts.
