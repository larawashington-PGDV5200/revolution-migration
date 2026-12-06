# T-048 Explore: Last known residence layer

Written 2026-12-06 by the orchestrator from Lara's request (P-024). Lara approved the briefs ("approving all coding briefs go").
Branch `last-residence`, worktree `../revolutionary-xroads--last-residence` (its `data/` is a symlink to the main tree's `data/`).

## Goal
Explore gets a third layer, **Last known residence**: the 39,134 veterans' last homes from the S10 scene, one circle per
county, with no journey lines. Clicking a circle lists the veterans who last lived there. A veteran with a journey brings
the journeys back with his line highlighted. A veteran with one place opens his card with the declaration and a single stop.

## Flow (Lara, 2026-12-06)
- **Legend:** a new toggle entry, *Last known residence*, between Journeys and Land for sale. Turning it on hides the
  journeys (state.journeys off). Land ads can stay on over it. Remove "Circles: where journeys end, sized by number of
  veterans." from the Journeys key. The new entry has its own key line, e.g. "Circles: the county where each veteran last
  lived, as his file gives it, sized by number of veterans." Use the 39,134 from data, not a hard-coded number.
- **Circles:** the S10 look (layers/story.js `lastLayer`, STORY.last radius), from `last_residence.json`. Veterans only.
- **Click a circle:** the right-hand county panel opens with the same formatting as the journeys one. Header: "N veterans
  last lived here." Rows sorted like the journeys list. A veteran with a journey gets the tag **journey**. A one-place
  veteran gets **no tag**.
- **Journey row:** turns Journeys back on (residence off), locks that veteran (his line in the active tier, card open), and
  flies to it, as the county list does now.
- **One-place row:** opens his veteran card (name, claim, service years, the declaration quote, scan). On the map, one
  active point at his county. The residence circles stay.
- Closing the card goes back to the residence list. Closing the panel leaves the residence layer on.

## Files
- Data (B-068, data-analyst): `rx-pipeline/notebooks/V01_journeys.ipynb` (new section after 1.7), `rx-pipeline/scripts/W01_scans.py`
  (inputs only, if needed), `web/data/residents.json` (new), `web/data/veterans/*.json` and `web/data/scans/*.json` (extended).
- Web (B-069, coder): `web/src/{config.js, data.js, panel.js, county.js, drawer.js, main.js, style.css}`, new
  `web/src/layers/residence.js`; `web/index.html` only if needed.

## Data contract (both agents build to this)
- `web/data/residents.json`: `{ "<place_id>": [[naid, name, j], …] }`. One row per veteran in `last_residence.json`, with
  the same person rule (T-031 / B-059) and the same county rollup. `j` = 1 if the NAID is in `journeys_county.json`, else 0.
  The counts per place equal `n_veterans`, and the sum is 39,134 (assert it).
- One-place veterans' cards: added to the existing `web/data/veterans/{last digit}.json` parts with the **same record
  shape** as the journey veterans' (`name, claim, outcome, served, service, n_stops, stops: [[page, quote]], reasons,
  award_*, blw_acres`). `n_stops` = 1, and the one stop is the residence quote. `loadVeteran(id)` then works unchanged.
- Their scans: the same `web/data/scans/{d}.json` shape, extended by W01 for the new NAIDs.
- The residence county of a one-place veteran = the place_id he is listed under in `residents.json`.

## Done when
- V01 runs top to bottom with the new assertions passing. `npm run build` passes.
- On the dev server: the toggle works, the circles match S10, a circle opens its list, a journey row brings back his line,
  and a one-place row opens his card with one point. No console errors.

## Why an agent
A mechanical export on the existing V01 / W01 code, and web code in the T-024–T-042 Explore modules that agents have built.

## Result B-068 (data)
Done 2026-12-06. V01 section 1.8 (cells after 1.7) runs top to bottom; all assertions pass.

- **People:** `residents.json` = 1,114 places, 39,134 veterans (the 1.7 `last` rows, one per veteran, same rule and county rollup). j=1: 11,640 · j=0: 27,494 (= `n_single_place` total). Counts per place equal `n_veterans`; the 138 counties with only widow files (1,252 - 1,114) have no key. 265 of the 11,905 journey veterans are not in `last_residence.json` (no current residence or only the state).
- **Cards:** 27,494 added to `veterans/{d}.json` (same split, same shape, `n_stops` 1, stop = `[page, quote]` of the residence row). All 27,494 have a quote and a page; 911 have a reason quote, 3,064 an award. Cards total 39,399. The 11,905 existing journey cards are unchanged (checked record by record).
- **Scans:** `W01_scans.py --residents` (new flag, keeps existing entries) added 27,494 NAIDs: all covered, 36,256 pages, 0 missing images. The 11,905 old entries are identical.
- **Mismatch:** of 11,640 journey veterans, 29 (0.2%) have a last residence county different from the last stop. All 29 are `now_resides` vs a stop at the same town in a neighbouring county (county splits, e.g. Oppenheim: Montgomery vs Fulton; Catskill: Greene vs Albany; Pawlet: `vts` state-level id vs Rutland). Examples: 144095985 John Kern, 54421971 Samuel De Wolf, 196268693 Judah Moffitt, 111707323 Borden Wilcox, 53943501 Matthew Bellamy.
- **Sizes (MB):** veterans parts 0.85-0.87 each (8.1 total) -> 1.94-2.09 each (20.4 total); scans parts 0.35-0.37 (3.6 total) -> 0.90-0.99 each (9.6 total after, incl. old); `residents.json` new, 1.26. `last_residence.json`, `journeys_county.json`, `story_stats.json` unchanged (git shows no diff).
- **Odd:** place_id `vts` is labelled "Vermont Co., VT" in `last_residence.json` (74 veterans; the Vermont-wide row, a pre-existing 1.7 label quirk, not changed). Veteran cards are now ~20 MB in total; the web loads one part (about 2 MB) per click. Quotes for `last_removal` rows describe a move, not a residence (see 1.7 `by_source`).
- **Limits:** nothing eye-checked on the new scans; the one-place quote is the residence row as matched by A05 (89-97% on decided rows, `docs/DATA.md`).


## Result B-069 (web)
- **Changed:** new `web/src/layers/residence.js` (the circles, the selected ring and a one-place veteran's one numbered point);
  `data.js` loads `last_residence.json` with the rest (the legend key counts its 39,134) and `residents.json` the first time the
  layer is on (`loadResidents`); `panel.js` adds the *Last known residence* entry between Journeys and Land for sale and drops
  the end-circle line from the Journeys key. Journeys and residence take turns: residence on hides the journeys and closes
  their county and card, and turning it off brings them back. `county.js` has a residence mode (`state.home`): "N veterans
  last lived here.", rows sorted like the journeys list (most stops first, one-place = 1, then name), tagged *journey* or
  not, and the Land ads tab still works. `drawer.js` builds a one-place card from his `residents.json` row and his county,
  with the claim from his card record; nothing is added to `data.journeys`. `main.js` handles the click, tooltip, Esc,
  click on open map and legend fold for `state.home`. `config.js`: a `residence` kind label ("last known residence").
- **Data handling:** the 138 widow-only places (n_veterans 0) are not drawn. The 234 places that are not journey counties
  take their label and position from `last_residence.json`. `vts` reads "Vermont (county not named)", with the crumb
  *State* instead of *County*.
- **Shared, not copied:** the radius uses `STORY.last`, and the colour is `COLORS.end`. `layers/story.js` was not in this
  task's files, so it keeps its own copy of the fill and stroke alphas (30 / 150 / 0.6, the same as the end circles).
- **METHOD:** no change. No METHOD entry describes the end circles; they were only in the Journeys key.
- **Tested:** `npm run build` passes. A headless Chrome check over CDP (dev server, `#explore`, real B-068 files, 1440 × 900)
  passes with no console errors. It covers the toggle and legend state, a circle click (Hawkins Co., TN: 59 rows = n,
  journey rows first), a one-place row (George Levisey: name, claim, served, one quote, the scan banner, one active point,
  the list underneath), closing the card and clicking the header (both go back to the list), a journey row (journeys on,
  his line active, card open, flown to), a non-journey county (Lexington Co., SC, 7 rows; its Land ads tab gives the
  nearest ad), closing the panel and Esc (the layer stays on), turning it off, coming back from Native land, and story
  `#k=S10` and `#k=S11` (story-last drawn). No stub was used.
- **Open:** the end circles are still drawn on the Journeys layer (they open a county), but no key line explains them now.
  The one-place card labels its stop "last known residence". For `last_removal` rows the quote describes a move into that
  county, not a residence; the card record doesn't say which rows those are.

## Result B-069a (web, Lara's review)
- **1 Legend:** the Journeys key reads "one line per veteran journey (total: 11,905)" and "Circles: where journeys end, sized by
  number of veterans per county." Last known residence reads "Circles: last known residence of 39,134 veterans, sized by
  number of veterans per county." Both numbers come from data (`data.journeys.length`, the sum of `n_veterans`).
- **2 METHOD:** a new entry, *Last known residence*: the rule (latest residence in the file, a pension transfer counts,
  else the last move within that state; a town drawn at its county's centre), veterans only, and the counts from
  `story_stats.json` (39,134; 27,494 with no other place; 18,894 widow files and 6,809 state-only veterans not mapped).
  `data.js` loads `story_stats.json` (2 KB) with the rest; `panel.js` fills `{res…}` placeholders as it fills `{n}`.
- **3 Zoom:** a circle click flies in (`fitHome` in `main.js`) through the journeys' own fit (`fitPaths`, FOCUS pad and max
  zoom), clear of the panels. The 1840 county shapes carry no place_id (and many residence counties are later ones), so it
  fits a box of ±`FOCUS.county` (0.3°) around the circle, not the county outline. Most clicks end at FOCUS.maxZoom (8).
- **4 One style:** `config.js` `LAST` (radius min/per, fill and stroke alpha, stroke width) replaces `STORY.last`;
  `layers/residence.js` exports `LAST_STYLE`, which both its layer and `layers/story.js` `lastLayer` spread. S10–S11 are
  otherwise unchanged.
- **5 Back from a journey:** a journey row keeps `state.home`, so the residence panel stays under his card with its header
  showing, as for one-place veterans. When nothing is open over it any more (its header, the card's ×, Esc), `settle()`
  in `main.js` turns the residence layer back on (journeys off) and flies back to the county. The list is not redrawn, so
  its scroll stays (the shorter header under a card can clip it by a few px at the very bottom). Clicking another
  veteran's line or a journey county on the map drops the residence list.
- **Tested:** `npm run build` passes. The headless Chrome check (CDP, dev server, real data) passes 34 of 34 with no console
  errors. Points 1–5: the exact key texts; the METHOD entry with its counts filled; a circle click zooming 4.86 → 8.00 onto
  Hawkins Co., TN; S10 and S11 drawing with `LAST_STYLE`'s fill, stroke, width and radius; and a journey row (William
  Williams) leaving the Hawkins list under his card, with the header and then the card's × each bringing back the residence
  layer, the same county and the list scroll (1128 → 1118 px), and flying back. The B-069 checks still pass.
