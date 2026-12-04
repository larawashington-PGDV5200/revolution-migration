# web/: the deck.gl page (T-024 journeys map)

```sh
cd web
npm install
npm run dev
npm run build
```

Type rules (italic only for quotes from the files, caps only for section labels, no bold): top of `src/style.css`.

| File | Does |
|---|---|
| `src/main.js` | state → layers → `deck.setProps`; view frozen to `LIMIT` (T-037); fonts (@fontsource Caslon + Jost); tooltip, hover / click (lines, counties, ad circles) / Esc (viewer → right panel → county list), opening view; views (journeys, Native land, settlement; T-041); a county click flies in to its journeys and folds the legend; eases the view to fit an opened journey clear of both panels |
| `src/config.js` | bounds, colours (one line colour, T-041), line settings, county focus, choropleth breaks, caveats; right-panel width, viewer zoom, ad image widths |
| `src/data.js` | loads `data/`, TopoJSON → GeoJSON, one curve per move (+ stop-index timestamps), county index, land-ad places by county (nearest county for old ones, T-041); card data, declaration scans (`loadScans`, NARA hotlinks) and the land-ad gallery (`loadAdGallery`, LoC IIIF) on demand, `null` when missing |
| `src/panel.js` | left panel (T-041): title box + legend box floating on the map; legend = journeys and land-ad toggles, then the Native land and Settlement views; Methodology and Sources fill the box when open (text in `config.js`) |
| `src/county.js` | right panel (T-039, T-041): a county's Veterans and Land ads tabs; stays under a veteran or ad card with its header readable, a click on the header goes back |
| `src/drawer.js` | right panel (T-036): veteran card with the declaration scan as a banner and "p. N" page links, or a land-ad place with its gallery of original ads; focus in and back out |
| `src/viewer.js` | page viewer (`<dialog>`): fit to screen; click (or Enter / Z) to zoom ≈2.5× and drag to pan; prev / next, link to the original |
| `src/layers/base.js` | flat US land + state borders (1840) |
| `src/layers/journeys.js` | journey lines, stop dots, endpoint circles, highlighted journey; GPU filters (DataFilterExtension) |
| `src/layers/native.js`, `settlements.js` | Native land view (cessions, darkest = earliest; reserves); Settlement view (1840 county density, log classes) |
| `src/layers/ads.js` | land ads by county, one circle sized by all ads (T-038); `adRunsLayer` for the story (not mounted) |

`data/` is written by `rx-pipeline/notebooks/V01_journeys.ipynb` (`borders.topojson` by E01; `scans/` by `rx-pipeline/scripts/W01_scans.py`, `ad_gallery.json` by `W02_ad_gallery.py`). Page images are hotlinked from NARA and the Library of Congress, not hosted. The previous exploded-stack app is in `archive/v2-exploded/` (git-ignored). Deploy: `.github/workflows/pages.yml`.
