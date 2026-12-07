# T-034 Declaration scans for every veteran card (web sidecar) (renumbered from T-031 at merge: clash with T-031-service-years-last-residence)

Written 2026-12-03. Lara approved the plan (right panel with the declaration scan as a banner; hotlink NARA, nothing hosted; no hand crops, featured veterans are being removed). Branch `source-panel` (worktree `revolutionary-xroads--source-panel`).

## Brief
See `log/PROMPTS.md` B-055 (sent verbatim).

## Goal
For every veteran drawn on the map, link the NARA page image of his declaration page and of each page his card quotes, so the web page can show the original beside the transcription.

## Data contract (the coder builds against this; don't change it without saying so)
`web/data/scans/{last digit of NAID}.json`, one object per part:
```json
{ "54114332": { "decl": 4, "top": 0.0, "pages": { "4": "32/1143/54114332/content/…/4154253_00399.jpg", "7": "…" } } }
```
- URL = `https://catalog.archives.gov/medialive/` + the stored path (`SCAN_PREFIX`). Every page in `pages` is a key as a string.
- `decl`: the declaration page (first `kind = 'declaration'` page in `pages_decl`, else `fallback`, else the page of the first quoted stop). Always present in `pages`.
- `top`: where the banner crop starts, as a fraction of image height (0 = top). Default 0; set per veteran only if a rule shows it helps (e.g. a blank or stamp band at the top).
- `pages` also holds every page cited in the card: `veterans/*.json` stops `[page, snippet]` and `reasons[].page`.

## Files
- New: `rx-pipeline/scripts/W01_scans.py` (rerunnable; `--src` = folder with the current `journeys_county.json` + `veterans/`, `--out` = `web/data/scans/`).
- New: `web/data/scans/0.json … 9.json`, `web/data/scans/SOURCES.md`.
- Reads: `data/interim/pages_decl.parquet`; pension dataset `pageImageURL` (remote, rev pinned in `rx-pipeline/config.py`).

## Done when
- Every NAID in `journeys_county.json` has an entry, or the miss count is reported with a reason.
- 20 random URLs return HTTP 200 `image/jpeg`; 5 declaration images viewed by eye (it is the declaration; note where the text starts).
- Part sizes reported (aim < 0.6 MB each).
- Rerun after T-030 lands gives the same shape.

## Why an agent
Mechanical join and remote query; Lara asked for it.

## Result
2026-12-03, data-analyst. Details: `web/data/scans/SOURCES.md`.
- **Contract change:** NARA serves the pages under two roots, `medialive/` (12,047) and `medialz/` (12,122). `SCAN_PREFIX` is now `https://catalog.archives.gov/` and each stored path starts with its root (`medialive/…` or `medialz/…`). Everything else is unchanged.
- Coverage: 12,226 / 12,226 NAIDs, 0 misses; declaration page from `pages_decl` for all (lowest `offs = 0` page, declaration before fallback). 24,169 pages, 0 without an image.
- Pages per veteran: median 2, max 6 (1: 3,007 · 2: 6,755 · 3: 2,225 · 4+: 239).
- Parts: 0.36–0.38 MB each (3.7 MB total).
- 20 random URLs: all 206 to a ranged GET (HEAD 200), JPEG bytes. `Content-Type` is missing (`medialive`) or `image/jpeg` / `application/octet-stream` (`medialz`): fine for `<img>`, not for a strict type check.
- 5 declaration images by eye: 5/5 the veteran's own 1832-Act declaration. The heading starts 1–11 % down, under a thin black film border; no simple rule helps, so `top` = 0 for all.
- Not included: `award_page` (would add 1,288 pages). Rerun: `.venv/bin/python rx-pipeline/scripts/W01_scans.py --src <web/data> --out web/data/scans` (~6 s, needs internet).
- **Addendum 2026-12-03 (orchestrator, Lara: "show widow files and add tag/distinction"):** W01 now skips the printed "Regulations under the Act of June 7, 1832" form as a banner (it matched the declaration test: was the banner for 684 of 12,226; now 6) and takes the next key page. New optional field `"who": "widow"` when a W file's declaration page reads as the widow's (WIDOW pattern in W01: widow / relict / her husband / 1836–1848 widows' Acts): 789 of 3,016 W files; 8 of 8 sampled were the widow's own declaration. Rerun: 23,718 pages, 0 misses.
