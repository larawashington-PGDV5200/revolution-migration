# SOURCES: opening-veteran shortlist (B-047, 2026-12-02)

| Item | Source | Method / limits |
|---|---|---|
| Candidate filter, `candidates_86.csv` | `data/processed/{residences,households,reasons,places}.parquet`, `data/interim/ads.parquet` (A05 v2 after T-025, B01) | SQL rebuild of the V01 stops rule + criteria in SHORTLIST.md. Columns `reason_*` from a regex on "removing from X to Y"; unparsed rows are blank. `route` is A05's, errors included. |
| Declaration text | `data/interim/decl_text.parquet` (OCR text from pension pages) | Read by hand for the top 10; quotes are OCR, edited only for case. Page = pension `pageNumber` (1-based). |
| Page images | `pageImageURL` from `RevolutionCrossroads/nara_revolutionary_war_pension_files` rev `90f9086...` (NARA JPEGs), queried remotely | Fetched to a scratch folder; only crops were kept (removed 2026-12-03, in git history at 1eaeae6; Burnham's in `../burnham/`). |
| Block boxes | `RevX_OCR_results` `block_level`, rev `9247770...`, `collection = 'rev_war_pension'`, `filename = <NAID>.pdf`, `page_number` = page - 1 | Scale to the JPEG = 0.375 (from `.chunks.json` page width / height, bucket `RevolutionCrossroads_VLM_OCR`, 9 pages checked). Adams (53786918) is not in the bucket: scale 1.55, estimated from ink extents and checked by eye. |
| Ad crops | LoC IIIF (`iiif_service` in `ads.parquet`) with `block_bbox` x (IIIF width / chunk page width) | Chunk sizes from the bucket's `chronicling_america` folder. 5 of 5 correct by eye. |
| Not used | ML or LLM processing of data; no OCR engine run. | Crop boxes come from existing OCR blocks. |

Limits: the 58 is not reproducible; ads are matched by county, not by the veteran; the ad table has non-land blocks (all five ads were read); A05 stop errors are flagged per veteran.
Pension images and LoC pages are public domain. Scratch scripts and full page images are not in the repo.
