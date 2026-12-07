# T-044 Story shell: 9 beats at their final static states, navigation, handoff to Explore

Written 2026-12-04 under master plan T-043 (pass 2). Orchestrator writes it; Lara approved the master plan.

## Goal
A step-through story mode that runs on page load, before the current Explore map. Each of the 9 beats (T-043 table) shows its
**end state**, with no animation yet, so Lara can judge flow, framing and pacing on the dev server. The card text is a draft (from
T-043 / STORY.md v3); the final words come in T-045.

## Files
- New: `web/src/story/beats.js` (the script as data), `web/src/story/story.js` (controller), `web/src/layers/story.js` (story-only layers),
  `web/data/story/burnham.json` (his 15 hand-checked stops), `web/data/scans/story/*` (copies of `docs/storyboard/burnham/*.jpg`).
- Edit: `web/index.html` (story overlay markup), `web/src/main.js` (`state.mode`, branch in `buildLayers()`, hide the Explore UI, view
  clamp bypass, handoff), `web/src/data.js` (load burnham + last_residence), `web/src/config.js` (`STORY` block), `web/src/style.css`.

## Design (from T-043)
- `state.mode: 'story' | 'explore'`; `state.story = { beat }`. In story mode: no picking, no tooltips; `#panel`, `#county`, `#drawer` hidden;
  `clampView` bypassed.
- Navigation: Next / Back buttons, ← → and space keys, wheel and touch swipe give **one beat per gesture** (debounced, ~700 ms lock).
  "Skip to explore" is always visible. A small progress mark (1–9). Loading `#explore` skips the story.
- Camera per beat: `FlyToInterpolator` (as in main.js `flyTo`). Beats 1–2 are close on Hartford Co., beat 3 fits Hartford → Buckingham,
  beat 4 fits his whole line, and beats 5–8 use the opening `BOUNDS` view.
- Layers per beat (static end states):
  1–2 his birth point; 3 his line to Buckingham + the ad pin; 4 his full line (NC as a label on the Charleston → Powhatan segment, no point);
  5 all journeys (existing base tier) + his line on top (active tier styling); 6 the settlement fill (existing `countyPopLayers`) + journeys
  faded; 7 cessions + reserves (existing `nativeLayers`) + journeys faded; 8 last-residence circles (`last_residence.json`, radius ∝
  √veterans) + Vigo ringed, no lines; 9 = hand over to Explore.
- Handoff: `mode = 'explore'`, the Explore UI shows, and the view resets to the opening fit. **Explore must look and behave exactly as today.**
- Card: left side, same pane look as the title box (paper, double rule), within the type rules at the top of `style.css`
  (italic only for quotes from the files, no bold, spaced caps only for labels). Beats 1–4 show the scan crop with the typed transcription
  under it (TRANSCRIPTS.md); beat 2 has a side panel in `#drawer` styling for his service story.
- `burnham.json`: stops from the table in `docs/STORY.md` (15 rows), positions from the county centres in `data.counties` (match by county +
  state). Each stop gets `{ n, place (as he says it), county, years (string, "about …"), position | null, label? }`. Stop 3 (North Carolina) has
  no position, just a label on the segment. Stop 10's town is Cripple Creek, not Grady (TRANSCRIPTS.md). Path curves use the same bend as the
  journeys (`LINE.bend`, `LINE.samples`; reuse the curve helper in `data.js`).

## Don't
Animate anything (that's T-045/T-046); change Explore behaviour, data pipelines or other web/data files; add dependencies; commit.

## Done when
`npm run build` passes. Headless Chrome on the dev server: no console errors; all 9 beats forward and back; Skip and `#explore` both land on
the same Explore state as before T-044 (opening view, legend, layers). No screenshots.

## Why an agent
Multi-file front-end work against a fixed spec; the orchestrator reviews and Lara checks on the dev server.

## Result
Built by the coder agent, 2026-12-04. Not committed.

**What changed**
- `web/src/story/beats.js`: the 9 beats as data (`card`, `side`, `camera`, `layers`, `anim: null`). Counts in the card text
  (11,905 journeys, 8,511 two-place, 278 five-plus, 39,134 veterans, 1,252 counties, Worcester 716) are filled at runtime from
  `story_stats.json` and `last_residence.json`, not typed in.
- `web/src/story/story.js`: controller. Next / Back, ← → ↑ ↓ PgUp PgDn and space, one beat per wheel or swipe gesture
  (700 ms lock, extended while the gesture's inertia keeps firing), Skip, `#explore` (on load or typed in during the story).
  A wheel over the card scrolls the card first while it can. Progress: 9 marks and "n of 9"; on beat 8, Next reads "Explore the map".
  Camera: beats 1–2 the same close view on Hartford Co. (room kept for beat 2's side panel), 3 fits stops 1–7, 4 his whole line,
  5–8 BOUNDS, all fitted clear of the card; FlyToInterpolator between beats.
- `web/src/layers/story.js`: Burnham's line in active-tier styling (keyline, darkest rust, numbered discs, "1·5" where a county is
  told twice, place names in EB Garamond); North Carolina as a label at the middle of the Charleston → Powhatan curve, no point; the
  1777 ad as a ring in the land-ad blue around Buckingham; beat 5 reuses the Explore `journeys` layer (same id, so its buffers carry
  over to Explore) with his line on top as dots; 6 and 7 reuse `countyPopLayers` / `nativeLayers` with the journeys at 0.3 / 0.25;
  8 last-residence circles (1.5 + 1.0 × √veterans px) with Vigo ringed and labelled. Nothing is pickable.
- `web/data/story/burnham.json`: 15 stops from the STORY.md table (stop 10 = Cripple Creek), positions = county centres in
  `journeys_county.json` (one-off script, session scratch folder). `web/data/scans/story/`: the 6 crops, copied.
- `web/src/main.js`: `state.mode` / `state.story`; `buildLayers()` branches to `storyLayers`; no hover, click, tooltips or pointer
  cursor in story mode; controller kept (it runs the flies) but with every input off; no clamp in `flyTo` / `onViewStateChange`
  in story mode (`flyTo` takes optional fly options, default unchanged); window resize leaves the story camera alone;
  `toExplore()` = Explore as on a `#explore` load (UI back, controller back, `fitted()` view). Dev hook `__rx` also exposes
  `story` and `deck`.
- `web/src/data.js`: `curve` exported; `loadStoryShell()` loads burnham + last_residence + story_stats and builds his segments.
- `web/src/config.js`: `STORY` block. `web/index.html`: story markup, plus a one-line script that sets `body.story` before
  first paint (so the Explore UI never flashes). `web/src/style.css`: story section at the end (card in the title-box look, side
  panel in the drawer look, type rules kept: transcriptions italic, labels spaced caps, no bold).

**Left out / to know**
- No animation (T-045 / T-046). Card text is a draft from T-043 / STORY v3; STORY.md v4 landed during this build and T-045 should
  copy its words. Beat 6's "17 million" is marked `[to verify, R15]` on the card.
- STORY v3's "27,175 who named only one place" does not match `last_residence.json` (sum of `n_single_place` = 27,494), so beat 8
  leaves that number out.
- In beats 3–4 the Virginia labels (Powhatan, Buckingham, Campbell Courthouse) sit close together and can overlap; T-045 can place them.
- Narrow screens (≤ 700 px): the card is a bottom sheet; not tested headless. There is no "replay story" from Explore: reload the
  page without `#explore`.

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on `npm run dev`, driven over the DevTools protocol, no screenshots: no console errors or warnings;
  beats 1 → 8 with → and 8 → 1 with ←, the camera on each beat's target once the fly ends; layers per beat as listed above; scan
  images all load; a 40-event trackpad flick = one beat, both ways; a single wheel notch = one beat; a wheel over the long beat-3
  card scrolls the card, no step; a swipe up = next; space, Next, Back; Back is disabled on beat 1.
- Skip, Next on beat 8 (beat 9), and `#explore` typed during the story each give the same Explore state as a fresh `#explore`
  load: same view (−82.763, 39.264, zoom 5.003, minZoom 4.603), layer list and visibility, controller, legend text and toggles,
  legend open, `zoomedIn` false. Arrow keys after the handoff no longer step.
- Headless runs at about 2 frames per second, so the flies and the look were not judged there: for Lara on the dev server.

**How to review (Lara, `cd web && npm run dev`)**
1. Load the page: beat 1, close on Hartford with his birth disc and the p. 6 crop. Press → (or scroll once, or Next).
2. Beat 2: the camera holds; the service panel opens on the right with the fireship crop.
3. Beat 3: his line Hartford → Charleston → (North Carolina label) → Powhatan → Hartford → Powhatan → Buckingham, the blue ad ring at Buckingham; scroll the card to see the ad.
4. Beat 4: his whole line to Vigo, the reason quote set large.
5. Beat 5: all the journeys at Explore weight, his line on top.
6. Beats 6 and 7: settlement, then Native land, with the journeys faded.
7. Beat 8: last-residence circles, Vigo ringed. Next ("Explore the map") opens Explore.
8. Reload and use "Skip to explore" (top right) from any beat; load `/#explore` to skip the story entirely.
