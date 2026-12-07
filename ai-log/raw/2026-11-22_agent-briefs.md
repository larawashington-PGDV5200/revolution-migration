## 21:22:26 — researcher

```text
Goal: confirm and fetch the open sources for layers 1, 5 and 6.
Context: docs/PLAN.md §1 (rows marked verify); research/R2-gis-sources.md. Map extent = wherever the pension data has activity (incl. trans-Mississippi states such as MO/AR/IA).
Do: for ETOPO 2022, Natural Earth 10m water, Atack transport GIS and NPS trails, report the licence, coverage up to 1840, date fields and size. Download the small open ones to data/raw/gis/<name>/. Also check for an open GIS line for the 1763 Proclamation and Fort Stanwix 1768 lines.
Don't: download anything over 500 MB or behind a login; convert or clip files; edit the plan.
Output: research/R6-layer-sources.md (table + Chicago author-date).
Report back: verdict per source, the licence blockers, and what's left for hand-tracing.
```

## 21:22:28 — historian

```text
Goal: check the history behind layers 2, 3 and 6.
Context: docs/PLAN.md §2–3; research/R1, R4.
Do: (a) Is the Royce "not yet ceded" layer defensible for layer 2? Give the caveat wording and better sources if any. (b) Currencies used in land ads 1770–1810 by state, £ to $ rates (McCusker), and federal land prices 1785–1820. (c) Main roads and migration routes 1763–1840: name, opening year, endpoints, source.
Don't: write data files except research/roads_R7.csv; paraphrase Native views.
Output: research/R7-layers-history.md + roads_R7.csv.
Report back: verdicts, unverified items, 3 lines of caveat text for the page.
```

## 21:22:29 — data-analyst

```text
Goal: evidence for the slider bins and for $/acre coverage in land ads.
Context: tasks/T-004-time-bins-ad-prices.md; rx-pipeline/schema.sql; docs/DATA.md.
Do: per T-004.
Don't: write to data/; edit A* notebooks or rx/; use any model; commit.
Output: rx-pipeline/notebooks/S3_profile_bins_prices.ipynb, executed.
Report back: recommended bins with the counts behind them; how many ads have acres, a price, or both.
```

## 21:22:32 — web-fetch

```text
Read https://www.whose.land/en/ and its about / terms / data / FAQ pages (follow links from the home page, e.g. https://www.whose.land/en/about). Answer: (1) Who makes it and where its territory/treaty data comes from (is it built on Native Land Digital?). (2) Does it cover the eastern United States 1763–1840, or mainly Canada? Is territory dated/historical or contemporary? (3) Is there a downloadable dataset or API, and what do the terms say about storing, reusing or redistributing the data in a non-commercial student web visualization? Quote the relevant terms text and give the URLs.
```

