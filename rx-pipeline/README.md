# rx-pipeline

Data extraction and web-export pipeline for Revolution Migration. Queries Hugging Face datasets remotely via DuckDB (no raw Hugging Face files stored locally) and writes intermediate/processed tables to `data/` and final web JSON/TopoJSON files to `web/data/`.

## Active notebook run order

### 1. Pension files & veteran journeys (Workstream A)
1. `notebooks/A01_access.ipynb` — index pension files and extract declaration and transfer-reason pages
2. `notebooks/A03_clean.ipynb` — parse claim types, veteran names, served state, and application years
3. `notebooks/A04_places.ipynb` — build historical county gazetteer from Newberry AHCB (1763–1870)
4. `notebooks/A05_residences.ipynb` — extract residence stops and service years using regex + Blevins & Helbock post offices
5. `notebooks/A06_reasons.ipynb` — classify reasons for moving from transfer statements
6. `notebooks/A08_outputs.ipynb` — assemble `data/processed/households.parquet`, `residences.parquet`, `reasons.parquet`

### 2. Newspaper land ads & context layers (parallel)
- `notebooks/B01_ads.ipynb` — extract and geocode 1770–1810 newspaper land-sale ads
- `notebooks/C01_native.ipynb` — prepare Native cessions (Royce), colonial treaty lines, and reserves
- `notebooks/E01_base.ipynb` — build 1840 state and county borders (`web/data/context/borders.topojson`)
- `notebooks/S02_county_pop.ipynb` — join Forstall (1996) census populations to 1840 counties (`web/data/context/counties_1840.topojson`)

### 3. Web exports & media scripts
1. `notebooks/V02_context.ipynb` — clip and clean `web/data/context/` (`cessions.topojson`, `before_1784.topojson`, `reserves.json`)
2. `notebooks/V01_journeys.ipynb` — export `web/data/veterans/` (`journeys_county.json`, `last_residence.json`, `residents.json`, `index.json`, `cards/*.json`), `web/data/ads/ads_counties.json`, and `web/data/story/stats.json`
3. `scripts/W01_scans.py` — fetch NARA declaration scan image paths (`web/data/veterans/scans/*.json`)
4. `scripts/W02_ad_gallery.py` — build illustrative Library of Congress IIIF land-ad crops (`web/data/ads/ad_gallery.json`)

## Shared modules & archive
- `config.py` — data paths and pinned Hugging Face dataset revisions
- `rx/` — shared I/O, DuckDB remote connection, state normalizer, and text helpers
- `notebooks/archive/` — exploratory profiling notebooks and superseded v2-exploded exports (`A00_setup`, `A02_profile`, `A07_validate`, `D01_infrastructure`, `S01_settlements`, `S2_profile_news`, `S3_profile_bins_prices`, `V00_export`)
