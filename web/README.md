# web/: the deck.gl page (T-024 journeys map)

```sh
cd web
npm install
npm run dev
npm run build
```

| File | Does |
|---|---|
| `src/main.js` | state → layers → `deck.setProps`; tooltip, hover / click / Esc, opening view |
| `src/config.js` | bounds, colours, stop classes, line settings, featured veterans, caveats |
| `src/data.js` | loads `data/`, TopoJSON → GeoJSON, one curve per move (+ stop-index timestamps), county index; card data and story data on demand |
| `src/panel.js` | side panel: filters + key; empty state (featured) → county list → veteran card |
| `src/layers/base.js` | flat US land + state borders (1840) |
| `src/layers/journeys.js` | journey lines, stop dots, endpoint circles, highlighted journey; GPU filters (DataFilterExtension) |
| `src/layers/ads.js` | land ads by county (in-state filled, out-of-state ring); `adRunsLayer` for the story (not mounted) |

`data/` is written by `rx-pipeline/notebooks/V01_journeys.ipynb` (`borders.topojson` by E01). The previous exploded-stack app is in `archive/v2-exploded/` (git-ignored). Deploy: `.github/workflows/pages.yml`.
