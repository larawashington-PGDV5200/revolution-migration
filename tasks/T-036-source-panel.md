# T-036 Right-hand source panel: veteran card with scans, land-ad gallery (renumbered from T-033 at merge)

Written 2026-12-03. Lara approved: the coder agent writes this (exception to "Lara writes the viz code"); panel on the right; hotlinked NARA scans; featured veterans removed. Branch `source-panel`.

## Brief
See `log/PROMPTS.md` B-057 (sent verbatim).

## Goal
Move the veteran card out of the left panel into a right-hand panel that shows the original declaration scan above the transcribed stops, and add the same panel for land-ad places with a gallery of original ads.

## Behaviour
- Left panel keeps: filters, keys, context toggles, About, and the county list. It loses the veteran card and the **featured veterans** list (empty state = intro + "click a line or a circle" hint).
- Right panel (`<aside id="drawer">`, ~440 px, slides in from the right; full-height sheet on narrow screens). Non-modal: the map stays usable and the selected journey stays highlighted. Opens on: click a journey line, a name in the county list, or an ad circle (`ads-in` / `ads-out`). One thing at a time (opening an ad place closes the veteran, and back).
- **Veteran view:** banner = declaration page from `scans/{d}.json`, cropped with `object-fit: cover; object-position: 50% {top×100}%` (~180 px tall), caption "Declaration, p. N · National Archives", button "View full page". Then name, meta, numbered stops (numbers = map stop order) with quotes; each "p. N" is a button that opens that page in the viewer. Reasons quotes, NARA catalog link as now.
- **Ad-place view:** place label, years, in/out-of-state counts (as the tooltip), then the gallery from `ad_gallery.json`: crop (~400 px wide), paper · date · acres · price, excerpt as a quote (mark the `hit` word), "See the full page at the Library of Congress" link (`issue`). Click a crop → viewer at a larger width.
- **Viewer:** `<dialog>` with `showModal()` (gives focus trap and Esc). Image fit to screen; click or a button toggles zoom (≈2.5×) and the container scrolls to pan; prev/next across the veteran's cited pages; link to the original. Loading state; on error say "Image could not load" + the link.
- Esc order: viewer → drawer → county list. Closing the drawer returns focus to what opened it (the list button, or the map). On open, focus the drawer heading.
- Images `loading="lazy"`, `decoding="async"`, alt text ("Declaration of NAME, pension file NAID, page N"; "Land ad, PAPER, DATE"). Missing scans file or entry → no banner, text shows as before. Missing gallery → "No ad images for this place yet."
- When a journey opens and part of it would sit under the drawer, ease the view to fit the journey with right padding = drawer width. Don't move the camera if it is already fully visible.

## Files
- New: `web/src/drawer.js`, `web/src/viewer.js`.
- Edit: `web/index.html`, `web/src/main.js` (ad clicks, Esc, padding), `web/src/panel.js` (card and featured out), `web/src/data.js` (`loadScans(id)`, `loadAdGallery()`, `SCAN_PREFIX`), `web/src/config.js` (drop `FEATURED`; drawer width), `web/src/style.css`, `web/README.md` (file table).
- Don't touch `web/data/` (T-034 and T-035 write there in parallel) or notebooks.

## Done when
- `npm run build` passes; no console errors in dev.
- With T-034/T-035 data present: 5 veterans show a banner and the viewer pages; 5 ad places show galleries; a missing entry degrades quietly.
- Keyboard only: open from the county list, Tab through the drawer, open/close the viewer, Esc back out, focus returns.
- Narrow width (≤ 700 px): drawer becomes a sheet and nothing overlaps unusably.

## Why an agent
Lara asked for an agent to write it (2026-12-03).

## Result
Done 2026-12-03 by the coder agent. Not committed.

**What changed**
- `web/src/drawer.js` (new): right panel. Veteran view: banner = declaration page (`object-fit: cover`, `object-position: 50% top%`, 180 px) + "View full page", name, meta, numbered stops with quotes, reasons, NARA link; every cited "p. N" with a scan is a button that opens that page. Ad-place view: label, years, in/out-of-state counts, top papers, gallery (crop, paper · date · acres · price, excerpt with the `hit` word marked, LoC link); a crop opens the viewer. Focuses the heading on open; on close, focus goes back to the opener (the list button, else the map canvas).
- `web/src/viewer.js` (new): `<dialog>` + `showModal()`. Image fit to the frame; a click or Zoom toggles 2.5× at the click point; scroll or drag to pan; prev / next (buttons, ← →) across the veteran's cited pages or the place's ads; "Loading…"; on error "Image could not load" + link. Focus returns to the opener.
- `web/src/main.js`: `state.place`; `ads-in` / `ads-out` clicks open the place (one of veteran / place at a time); "Click for the original ads" in the ad tooltip; Esc order viewer → drawer → county list; `fitJourney`: if any point of the opened journey sits outside the area between the panels, ease (700 ms, none with reduced motion) to fit it with right padding = drawer width; zoom capped at max(current, 6); skipped on narrow screens. The view state is now tracked (`onViewStateChange`) so the check uses the current camera.
- `web/src/panel.js`: card and featured list removed; empty state = intro + click hint. The county list redraws only when the county or a filter changes, so its scroll and focus survive opening a card; the open veteran is marked `aria-current`.
- `web/src/data.js`: `SCAN_PREFIX` (`https://catalog.archives.gov/`, per T-034's change: paths start with `medialive/` or `medialz/`), `scanURL`, `loadScans(id)`, `loadAdGallery()`, `adImageURL(ad, width)` (width capped at the crop's own width). Both loaders return `null` on a missing file or entry.
- `web/src/config.js`: `FEATURED` dropped; `DRAWER` (440 px), `VIEWER` (zoom 2.5), `AD_IMAGE` (request widths 800 / 1600).
- `web/index.html`: `<aside id="drawer">`, `<dialog id="viewer">`. `web/src/style.css`: drawer, banner, gallery, viewer; narrow (≤ 700 px) drawer = full-height opaque sheet, viewer full screen. `web/README.md`: file table.

**How it was tested**
- `npm run build` passes.
- Dev server, headless Chrome (Playwright from another local project, with the system Chrome). The Chrome extension was not connected. Headless canvas clicks never reach deck's async picking, and that is also true of the untouched HEAD copy, so map clicks were driven through `onClick` with a temporary test hook that was then removed. Hover tooltips on the canvas were checked for real.
- Real T-034 scans present: 5 veterans (111408407, 111415462, 111421230, 111422039, 111428040) show a banner and 3–5 page links each; the viewer loaded the NARA JPGs (2000 px), zoomed, went to the next page and closed. A missing scans part (404 injected for `scans/1.json`) gives no banner and the text as before.
- `ad_gallery.json` was not there yet (T-035 running): the place view shows "No ad images for this place yet." A mock gallery (fake IIIF URLs) checked the layout, the `<mark>` on `hit`, the "Image could not load" fallback and the viewer. **Real crops not yet viewed.**
- Keyboard: county list → Enter opens the card, focus on the heading; Tab through the page buttons; "View full page" → viewer (focus on Zoom), Enter zooms, → next page; Esc closes the viewer (focus back on the button), Esc closes the drawer (focus back on the list row), Esc closes the county list. No console errors except the injected 404.
- 1440 × 900 and 600 × 900 screenshots: the journey eases into view clear of the drawer; on narrow screens the drawer is a full sheet and the viewer is full screen.

**Follow-ups from the tester (same day)**
- Drawer DOM order is now heading → banner → stops → ×, and CSS `order` keeps the bar and the banner on top on screen. Tab from the focused heading goes to "View full page", then the page buttons, the NARA link and ×. Checked in headless Chrome.
- Ad crops taller than the 360 px box get a bottom fade and the label "Click to see the whole ad", but only when they really are taller (from the image size against the box). Checked with the real `ad_gallery.json`, which had landed by then: mds_washington 2 of 5 crops cut (one is 800×5489), vas_fairfax 3 of 6. Crops load from LoC and frame the ads in the two places viewed.

**Open**
- Real gallery checked for 2 places only (mds_washington, vas_fairfax), not 5.
- 331 of 12,546 cited pages (veterans/*.json stops + reasons) have no entry in `scans/*.pages` (e.g. 111505050 p. 11), against T-034's contract. They show as plain "p. N".
- Declaration JPGs are ~2.5 MB each; the banner loads the full image (NARA has no thumbnail size).
- The selected ad place is not marked on the map (that would change the ads layer drawing, out of scope).
- A county click still closes an open veteran (as before), so hovering names in the list keeps highlighting.

## Verification
2026-12-03, tester. Scripts and screenshots: session scratchpad `t034/`. Dev server on a scratch copy of `web/` (`src` + one line `window.__t034 = {onClick, data, state}` appended to main.js, data symlinked), because headless canvas clicks do not reach deck picking; `web/` itself untouched. Server stopped.

**Verdict: PASS** (T-034 to T-036 Done-when lines all met; 3 minor findings, no blocker).

Checks
- `npm run build`: passes (154 ms, no warnings besides the chunk size already allowed).
- Console: no console errors, no page errors, no failed requests in any run (1440 and 600 px).
- 5 random veterans (54237661, 196362144, 53960429, 54119536, 144090483): banner loads (NARA JPG 2000-2360 px wide), caption "Declaration, p. N", 2-4 page buttons, heading focused, viewer opens on the declaration, Zoom toggles (width x2.5, frame scrolls), Next/Prev step through the cited pages, close returns focus to "View full page"; a "p. N" button opens that page.
- 8 ad places (vas_goochland, pas_lycoming, mds_washington, nhs_coos, ris_providence, nys_herkimer, des_sussex, ncs_orange; 1771-1810, 8 states): gallery renders 1-6 ads each, 0 failed images; every crop fetched and measured (mean 79-217, sd 20-70, not blank, not upscaled: request width <= region width); `<mark>` on the hit word where the word is in the excerpt; viewer opens at 1142 px.
- Keyboard only: county list row -> Enter opens card (focus on heading) -> Tab through page buttons and the NARA link -> "View full page" -> viewer (focus Zoom; Tab trapped in the dialog) -> Enter zoom, arrows page (arrows ignored while zoomed, by design) -> Esc closes viewer (focus back on the button) -> Esc closes drawer (focus on the list row) -> Esc clears the county list. Opened from the map: Esc returns focus to the canvas. Close button: same.
- 600 px: drawer is a full-height opaque sheet (0,0,600,900), no horizontal overflow (scrollWidth 600), viewer full screen; veteran, gallery, zoomed viewer screenshots read fine.
- Degrade: scans 404 -> no banner, stops and quotes intact, no page error. gallery 404 -> "No ad images for this place yet."
- Fast switching (vet A, vet B, ad, vet C in one tick; then three ad places in a row): only the last view is in the DOM (1 heading, 0 stale galleries, 6 cards of the last place). `token` guard works.
- XSS: veterans and gallery JSON rewritten in transit with `<img onerror>`, `<script>`, `<b>`, quotes in name-adjacent fields (stops, reasons, paper, excerpt, price, hit): 0 injected nodes, 0 script runs, 0 dialogs. Regex metacharacters in `hit` do not throw.
- Listeners: drawer/viewer listeners are bound once to persistent nodes; per-view listeners go on freshly created nodes; no leak on reopen.
- Data (T-034): 12,226 NAIDs in 10 parts (357-381 KB each), all parse, `decl` always in `pages`, `top` in [0,1), every path `medialive|medialz/....jpg`, URL builds as `https://catalog.archives.gov/` + path. 832 of the branch's 8,505 journeys have no scan entry, and 2,156 of 20,811 cited pages have no scan (older branch data; renders as plain "p. N").
- Data (T-035): 269 keys = 247 `ads_counties.json` places + 22 state keys (CT, DC, ... Northwest Territory); the 8 of 255 without a gallery are kys_boyle, kys_spencer, ncs_beaufort, ncs_guilford, ncs_johnston, pas_fayette, vas_roanoke and wvs_putnam (all on T-035's no-usable-ad list). 1,254 ads, <= 6 per place, date-ordered, no duplicate crops. All 1,164 IIIF `info.json` fetched (0 failures): 0 of 1,254 regions outside the page. 7 crops are under 150 x 60 px.

Findings (minor)
1. `web/src/drawer.js` (veteranView template, `.banner-slot` before `h2#drawer-title`; the `×` also precedes it): focus lands on the heading, so "View full page" and "×" are only reachable by Shift+Tab; Tab goes straight to the stops. Fix: after focusing the heading, nothing needed for the spec; if wanted, move the banner after the heading in the DOM and place it above with CSS `order`.
2. `web/src/style.css:112`: `max-height: 360px` + `object-fit: cover; object-position: top` clips tall crops in the gallery (e.g. mds_washington has a 5489 px crop; the card shows the top 360 px, the viewer shows all). Intended, but the card gives no hint of it; add a "Click for the full ad" cue or `cursor: zoom-in` text if Lara wants it.
3. `web/src/drawer.js` `marked()`: `\b` around `hit` means a hit that starts or ends with a non-word character is not marked (harmless; no real hit is like that).

Not verified: real mouse picking on the canvas (headless limit); Safari focus behaviour; a slow NARA image (2.5 MB banner) on a real connection.

## Addendum 2026-12-03 (orchestrator, Lara's request)
- **Widow's files:** a "Widow's file" tag beside the name for every W claim; banner caption and alt text say "Widow's declaration" when T-034 marks `who: "widow"`.
- **Journeys off:** the Stops row is now "Journeys" with an "Off" chip; off removes the journey lines, stop dots and end circles so land-ad circles can be clicked on their own; any other chip turns journeys back on. The drawer stays open.
- Tested headless (hook in a scratch copy): layers go from `journeys,stops,ads-in,ads-out,ends` to `ads-in,ads-out` and back; widow tag and caption on 111404942; no console errors; build passes.
- **Selected ad place marked (Lara: "yes add"):** `adPlaceRing` in `layers/ads.js` draws a light halo + dark ring (`COLORS.selected`) just outside the open place's circle, on top of every layer, not pickable; gone when the panel closes. Headless check: layers gain `ad-place-halo,ad-place-ring` on open and drop them on Esc; no errors; build passes.
