# Declaration scans (`scans/{0-9}.json`)

NARA page images for every veteran drawn on the map (T-034). Built by `rx-pipeline/scripts/W01_scans.py`; nothing is hosted here: the page hotlinks NARA.

| | |
|---|---|
| Veterans | `journeys_county.json` + `veterans/*.json` as of 2026-12-03 (12,226 NAIDs) |
| Declaration page | `data/interim/pages_decl.parquet` (A01): lowest key page (`offs = 0`) with `kind = 'declaration'`, else `fallback`, else the first quoted stop |
| Cited pages | card stops `[page, snippet]` and `reasons[].page` (not `award_page`) |
| Image | `pageImageURL`, `RevolutionCrossroads/nara_revolutionary_war_pension_files` rev `90f9086…` (pinned in `rx-pipeline/config.py`), one remote DuckDB query for the wanted (NAID, page) pairs |
| URL | `https://catalog.archives.gov/` + stored path. The path keeps its root, `medialive/` (12,047 pages) or `medialz/` (12,122): NARA uses both, so the T-034 prefix `…/medialive/` was widened to the host. |
| `top` | 0 for everyone; no rule (see below) |

Shape: `{ NAID: { "decl": page, "top": 0.0, "pages": { "page": path } } }`, part = last digit of the NAID.

## Checks (2026-12-03)
- 12,226 / 12,226 NAIDs covered, 24,169 pages, 0 missing images. Declaration page from `pages_decl` for all 12,226. Pages per veteran: median 2, max 6. Parts 0.36–0.38 MB.
- 20 random URLs (seed 31): all answer a ranged GET (206; HEAD gives 200) with JPEG bytes (`FF D8 FF`). The `Content-Type` header is not reliable: `medialive` sends none, `medialz` sends `image/jpeg` or `application/octet-stream`. An `<img>` tag still renders them (browsers sniff); `fetch` + type checks would not.
- 5 random declaration pages viewed by eye (seed 5: 54581149, 196281270, 54951625, 196717387, 54795617): all five are the veteran's own 1832-Act declaration, the first page. Images are about 2,000 × 2,600–3,000 px, 2.5 MB each.
- Where the text starts: the heading ("Declaration…" or "State of …") sits 1–11 % down the page, below a thin black microfilm border (about 1–2 %). The amount varies by clerk, so no single `top` helps; 0 keeps the heading in view.

## Limits
- The declaration page is the first page whose text matches the declaration regex. In some files that may be a printed form (1832 regulations), a copy, or a widow's declaration rather than the veteran's own; 5 of 5 sampled were right, but this was not measured at scale.
- In 4,151 files the declaration page comes before the first quoted stop page, and 8,075 cards quote the declaration page itself.
- `award_page` is not included: 1,288 award pages (of 1,343 cards with one) would add a page. Add it to `cited_pages` if the panel shows the award quote.
- Rerunning needs internet (remote query ~6 s). Page images are public domain (NARA, M804).

**2026-12-03 addendum.** Printed regulations pages ("Regulations under the Act of June 7, 1832") are skipped as the declaration page. `who: "widow"` (W files only) = the declaration page matches widow wording; checked 8 of 8 by reading. A W file without it may still hold only the widow's papers; the page shows a "Widow's file" tag for every W file.

**2026-12-06 addendum (B-068, T-048).** Scans extended to the 27,494 one-place veterans of `residents.json` (`j = 0`), so every card loads a scan: `W01_scans.py --residents` keeps the existing entries and adds only the NAIDs not yet scanned (same rule, same pinned revision). 27,494 / 27,494 covered, 36,256 pages, 0 missing images; declaration page from `pages_decl` for 27,469, the card's one residence-quote page for 25. Pages per veteran: median 1, max 6. 2,997 of 10,752 W files carry `who: "widow"` in total. Not eye-checked: the 5-of-5 check above covered journey veterans only. Total 39,399 NAIDs. Needs internet.
