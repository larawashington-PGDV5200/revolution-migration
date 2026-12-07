# web/data/

Static JSON and TopoJSON files served to the deck.gl map and copied into `dist/data/` during build (`vite.config.js`).

```
context/     Historical borders, 1840 county population densities, and Native land layers
  borders.topojson        1783–1840 state and county boundaries (E01_base.ipynb)
  counties_1840.topojson  1840 US Census county population densities (S02_county_pop.ipynb)
  cessions.topojson       257 Royce Native land treaty cessions, 1784–1840 (V02_context.ipynb)
  before_1784.topojson    Pre-1784 colonial treaty lines and unceded/outside zones (V02_context.ipynb)
  reserves.json           59 Native reserves dated from treaty texts (V02_context.ipynb)

veterans/    Veteran journeys, last residences, cards, and NARA declaration scan indexes
  journeys_county.json    13,469 county-level veteran journeys and stops (V01_journeys.ipynb)
  last_residence.json     County-level last known residence counts (V01_journeys.ipynb)
  residents.json          Per-county index of 42,797 veterans for the residence panel (V01_journeys.ipynb)
  index.json              Split manifest for cards/0.json–cards/9.json (V01_journeys.ipynb)
  cards/0.json–9.json     Individual veteran declaration quotes, reasons, and awards, sharded by last digit of NAID
  scans/0.json–9.json     NARA page image URLs sharded by last digit of NAID (W01_scans.py)
  scans/SOURCES.md        Methodology and coverage notes for NARA scans

ads/         Newspaper land-sale ads (1770–1810)
  ads_counties.json       255 counties named in land-sale ads with in/out-of-state counts (V01_journeys.ipynb)
  ad_gallery.json         Illustrative Library of Congress IIIF crops and excerpts per county (W02_ad_gallery.py)
  SOURCES.md              Methodology and sampling notes for ad gallery crops

story/       Guided Story mode assets and shared statistics
  stats.json              Single-source-of-truth counts and state-vs-county comparison tables (V01_journeys.ipynb)
  burnham.json            Hand-checked journey of John Burnham used in the guided story
  scans/                  Cropped manuscript and newspaper excerpts shown in story beats
```
