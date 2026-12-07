# web/: the deck.gl map and story interface

```sh
cd web
npm install
npm run dev
npm run build
```

Type rules (italic only for quotes from the files and narration, spaced caps only for section and map labels, no bold in running text) live at the top of `src/style.css`.

| File | Role |
|---|---|
| `src/main.js` | Application state, deck.gl instance, camera fitting, view clamping, and Explore/Story handoff |
| `src/config.js` | Map bounds, palette, line tiers, story timings, Methodology copy, and Works cited |
| `src/data.js` | Data loaders (`web/data/`), Bézier move curves, shared stats builder, NARA scans, and LoC IIIF URLs |
| `src/panel.js` | Left panel: title box, collapsible legend, context view switches, Methodology, and Works cited |
| `src/county.js` | Right county panel: Veterans and Land ads tabs (including Last known residence lists) |
| `src/drawer.js` | Right detail panel: veteran declaration card or county land-ad gallery |
| `src/viewer.js` | Full-page scan/ad `<dialog>` viewer with click-to-zoom and drag-to-pan |
| `src/story/story.js` | Scoped story controller (keyboard, wheel, touch, camera, and narration overlays) |
| `src/story/beats.js` | Story scene definitions (S0–S12 + S3a) and copy |
| `src/story/clock.js` | Shared `requestAnimationFrame` tween clock for story animations |
| `src/layers/base.js` | 1840 US land base and zoom-dependent 1840 county boundaries |
| `src/layers/journeys.js` | Veteran journey lines, stops, endpoint circles, and highlighted routes |
| `src/layers/residence.js` | Last known residence circles and one-place active marker |
| `src/layers/ads.js` | Land-ad county circles and selected ad ring |
| `src/layers/native.js` | Native land cessions (1784–1840), pre-1784 colonial zone, 1840 state borders, and reserves |
| `src/layers/settlements.js` | 1840 county population density choropleth |
| `src/layers/story.js` | Story-mode map layers, Burnham route, label placement, and prebuilt Explore buffers |

`data/` is organized into `context/`, `veterans/`, `ads/`, and `story/` (see [`data/README.md`](data/README.md)) and produced by `rx-pipeline/notebooks/` and `rx-pipeline/scripts/`. Original scans and ad images are hotlinked from NARA and the Library of Congress. Deploy: `.github/workflows/pages.yml`.
