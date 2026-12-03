# R12 County population, 1790-1840 (B-048)

Researched 2026-12-02. Nothing downloaded into `data/raw/`; a scratch copy of Part III was read once to test the join. Adoption is Lara's decision.

## Recommendation
Use Forstall (1996) Part III (county totals, earliest census to 1990), the Census Bureau's own spreadsheet/ASCII tables. It is a US federal publication, so no redistribution barrier, and it is the primary source behind the other digitisations. Keep only the 1790-1840 columns and cite it.

## Source
- Forstall, Richard L., comp. 1996. *Population of States and Counties of the United States: 1790 to 1990*. Washington, DC: US Bureau of the Census. HathiTrust holds two full-view public-domain copies (OCLC 34927951).
- Machine-readable: the Census Bureau's page "pop1790-1990" lists `Population_PartIII.xls` and `.txt` (also Part II states, Part IV dates/FIPS), plus the 14 MB PDF. The current census.gov URLs now return 404; the files survive in the Wayback Machine (2013 capture): `web.archive.org/web/2013/http://www.census.gov/population/www/censusdata/Population_PartIII.txt` (about 700 KB, tab-separated, 4,686 lines). Manual step for Lara: none to read it; if she wants it kept, I would save it to `data/raw/census_forstall/` with a MANIFEST row (not done).
- Alternatives:
  - openICPSR 186141, Cao and Richardson, "Decennial U.S. County Population, 1790-1950, Digitized". It is a re-keying of Forstall; a licence statement was not visible to me (the page returned 403), and ICPSR says it distributes the material as deposited. It adds nothing we need.
  - ICPSR 2896 (Haines): "freely available to data users at ICPSR member institutions" (Parsons may or may not be a member). It does not state a public-redistribution right, and its pages say little on boundary changes. Not suitable for shipping in the web app.
  - NHGIS: out (no redistribution).

## Licence
Federal government work: public domain in the US (17 U.S.C. 105). Census.gov's own page carries no use restriction. The archived page I read did not state a licence explicitly, so cite the source and say "public domain US government publication". Not a legal opinion.

## Coverage (Part III)
| Census | Coverage in Part III |
|---|---|
| 1790, 1800, 1810, 1820, 1830, 1840 | one column each; "---" where the county did not exist or was not enumerated. Columns for a state start at that state's first census (Alabama starts 1800) |
| Total rows | 47 state sections, about 4,200 county rows, including extinct counties, districts, parishes and territory areas |

Part III's notes column gives each county's origin ("*Washington" = formed from Washington) and name changes ("1820: Cahawba"). Populations are as reported in each census; they are not re-allocated to modern boundaries.

## Join to places.parquet
`places.parquet` has 1,919 AHCB counties (`place_id`, `county`, `state`, `county_key`), 1,570 with `first_date` before 1841. `county_key` alone is not unique (same name in several states), so the join key must be state plus normalised county name. Test (lowercase, strip punctuation, "Saint" to "St"; state names mapped to postal codes): **1,309 of 1,570 (83%) match** on the first pass, with no duplicate state-and-name keys in the 1840-era subset.

Plan: build `county_pop` in `data/interim/` as `place_id, year, pop`, then join on (state, normalised name) with a small hand override table. Keep a match report. Count only the 1790-1840 columns. Retain "---" as null, never zero.

## Risks
- **Unmatched (about 17%)**: mostly South Carolina districts (86; Forstall lists counties, AHCB lists districts), Louisiana parishes (59), Virginia (39: independent cities, extinct names), Georgia parishes, "(Ext)" extinct-county suffixes, DC parts, and territory areas (Orleans). Name-variant ones (De Kalb, Decatur) need an override table.
- **Parent/child counties**: Forstall gives each census-year total for the county as it existed then; a county's total drops when it is split. A growth line across a split therefore falls, and that is not a real decline. Use the notes column and Part IV (first census, "no significant boundary change since") to flag split counties, and consider showing only population totals per year with a "boundary changed" mark.
- **Timing**: AHCB `first_date` is a legal date; census counties exist only if formed by census day. Match on existence at the census date.
- **Pre-1790 and non-state areas**: no values for Northwest and Southwest Territory sub-areas before they were counties; tribal areas excluded.
- **Persistence**: the live census.gov files are gone; keep our own copy with the Wayback URL in the manifest.

## Decision needed from Lara
Adopt Forstall Part III as the county population source? If yes, a task (T-NNN) for the interim table and override list.
