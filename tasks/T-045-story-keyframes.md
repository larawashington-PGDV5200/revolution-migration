# T-045 Story keyframes v5: exact copy, documentary style, flyovers

Written 2026-12-04 under master plan T-043, from Lara's v5 rework (P-017). Orchestrator writes it. Replaces the
T-044 nine beats with the keyframes K0–K27 in `docs/STORY.md` ("Style: documentary map" + "Keyframes v5").

## Goal
Lara reviews the keyframes with the **exact copy** on the dev server: every step's camera, map state and on-screen text, with
real camera flies and the auto-playing hop chains, so the story reads as a map documentary. The real stroke-drawing and
year-by-year animations come later (T-046); here a hop's line segment simply appears as the camera arrives.

## Files
`web/src/story/{beats.js, story.js}`, `web/src/layers/story.js`, `web/data/story/burnham.json`, `web/index.html`, `web/src/main.js`,
`web/src/config.js`, `web/src/style.css`. Copy comes verbatim from `docs/STORY.md`.

## Do
1. **Keyframes as data:** `beats.js` holds K0–K27 (+ K5a). Each has `{ id, advance: 'click' | 'auto', hold ms, camera, map, copy }`.
   Copy goes in verbatim. Counts are still filled from data (11,905; 39,134), and 1869 is a constant with a comment (households.parquet,
   latest veteran application year).
2. **Auto chains:** K7–K12 and K14–K20 play on their own. Each step flies about 1.2 s and holds about 1.5 s; the last holds until a click.
   A click or key during a chain skips to its end. Back goes to the keyframe before the chain. Arrow keys still step one keyframe at a time for review.
3. **K0 title card:** centred, the title-box look (double rule) on translucent paper, so the lines show through. Same title and subtitle as
   Explore (the hyphen in "19th-century" goes: "19th century"). "Scroll to begin". All journey lines drawn as in Explore.
4. **Datelines:** lower-left: date in EB Garamond numerals (large), place in Jost spaced caps under it. Fade between keyframes.
5. **Place labels:** current stop label above its point in spaced caps; earlier stops keep a small muted roman label.
   North Carolina = a point at the state's centre (centroid of NC in `borders.topojson`, 1840), with a label. Stop 10 = "Cripple Creek".
   K3 adds a point and label at Lexington, MA (about −71.23, 42.45) with a slight pull-out.
6. **His line:** one plain rust line (`COLORS.line`, opaque, ~1.75 px) with small dark points. No keyline, numbered discs or active
   styling. It grows one hop per keyframe (the path up to the current stop).
7. **Cards:** evidence only. K2 birth crop, K13 ad crop (highlighted phrases), K21 reason crop: scan on top, transcription under it,
   as in T-044. K5 is the short service card on the right with a "Read more about his service" button. It opens **K5a**, a service
   timeline view (1775 · 1776 · 1777–78 · 1779 rows, fireship crop), with "Back to the story".
8. **Wide beats K22–K26:** the copy is set **on the map** (no box, paper halo) in open space, not in a card. K23 has the counter text
   ("1 … 11,905"; static final value for now). K24 has the settlement fill with no legend; K25 has cessions (their 1840 colours for now) with a
   static year label "1840" on the map; K26 has the centred stat over the last-residence circles, with no lines.
9. **K27:** the handoff to Explore, as T-044 (`toExplore()`), with the Explore UI unchanged.
10. Remove the T-044 left story card and the beat-numbered progress; progress is a thin row of marks (one per click keyframe).
11. Keep the controls: wheel or swipe = one click keyframe (the 700 ms lock from T-044), Skip, `#explore`. Add a dev aid: `#k=K14` opens a keyframe directly.

## Don't
Animate strokes, counters, fills or years (T-046); change Explore behaviour or any data pipeline; add dependencies; commit; take screenshots.

## Done when
`npm run build` passes. Headless Chrome on the dev server: no console errors; K0 → K27 by clicks (chains auto-play) and back; `#k=` works for
every keyframe; Skip and `#explore` give the same Explore state as before. Result section here with the review list.

## Why an agent
Multi-file front-end build against a fixed script; the orchestrator reviews, Lara checks on the dev server.

## Result
Built by the coder agent, 2026-12-04, on top of T-044. Not committed.

**What changed**
- `web/src/story/beats.js`: K0–K27 + K5a as data (`id, advance, hold, camera, map, copy`). Copy is verbatim from `docs/STORY.md`,
  including the two coordinator updates (K5 last sentence, K26 stat and small line; K1 / K4 dateline places, K5a heading
  "From his declaration", K21 "By 1835"). A script check finds every quoted string of the keyframe table in `beats.js`, except the
  two K13 phrases (highlighted across the transcription's line break "TOBAC-/CO LAND") and the K23 counter (its final value, below).
  Counts are filled from the data (11,905 from `story_stats.json`; 39,134 = sum of `last_residence.json`). No 1869 constant (dropped with K26's new copy).
  "Hold" cameras and datelines are resolved once at load, so any keyframe opens directly.
- `web/src/story/story.js`: controller rebuilt on T-044's input code. Next = click on the map or the title card, a wheel or swipe
  gesture (700 ms lock), space, Enter, ↓, PgDn; back = wheel or swipe back, ↑, PgUp; ← → step one keyframe with no auto-play
  (review). Chains: K6 → K7…K12 and K14 → K15…K20 play on (each hop flies 1.2 s, its segment, point and label appear as the
  camera arrives, then holds 1.5 s; K6 and K14 hold 1.5 s after their fly before the chain starts); the last of each holds until a
  click. Next during a chain skips to its end; back from inside a chain or its end goes to K6 / K14, which then waits.
  K5's button opens K5a; "Back to the story" returns to K5; next from K5a goes to K6. `#k=K14` (any id, also `K5a`, `K27`) opens a
  keyframe; `#explore` and Skip hand over. Camera: K1 push-in 3 s, K3 / K4 1.5 s, K6 seaboard 2.2 s, hops 1.2 s, K22 pull-back 3 s;
  on Burnham the camera keeps his point clear of the evidence-card column. Text by a point is placed where the point will be once
  the camera arrives, and fades in on arrival.
- `web/src/layers/story.js`: his line as one plain rust line (`COLORS.line`, opaque, 1.75 px) with small dark points; current
  label above its point in spaced caps (Jost, tracked with hair spaces, as TextLayer has no letter spacing); earlier places keep a
  small muted EB Garamond label. Lexington point and label (K3). The ad ring (K13). Journeys (K0, K23; faded under the settlement in
  K24), settlement fill (K24), cessions in their 1840 colours (K25), last-residence circles (K26). Nothing pickable.
- `web/data/story/burnham.json`: stop 3 (North Carolina) now has a point at the centroid of NC in `borders.topojson`, 1840
  (−79.41, 35.547; area-weighted, one-off script in the session scratch folder).
- `web/index.html`: the T-044 card, side panel and nav buttons replaced by title card, dateline, map text, wide text, stat,
  evidence card, progress marks and Skip. `web/src/style.css`: the story section rewritten (documentary style, paper halo on map
  text, title card on translucent paper with the double rule). `web/src/main.js`: `storyLayers` takes `state.story.map`;
  `flyTo` takes an optional duration (Explore's call unchanged); the story camera flies for a set time. `web/src/config.js`: `STORY` block rewritten.
- `web/src/data.js`: not touched (not in T-045's list); its T-044 loader handles North Carolina now having a position.

**Not done here, or done differently (for Lara)**
- No animation (T-046): the strokes don't draw, K4's point doesn't pulse, K1's lines don't fade out (they go at the click; the
  title card does fade), K23's counter shows only its final value "11,905", K24's fill and K25's years don't run, K26's lines don't undraw.
- K25: only the cessions are drawn (no pre-1784 grey, no reserves), and the year "1840" is set in the dateline place (lower left,
  same numerals), which is "on the map" without a new element. Say if you want it elsewhere.
- Labels: K1–K6 have no label above the East Hartford point, and K20–K21 none above Edgar / Vigo, since the table gives no label
  copy there and the dateline names the place. K3 labels the new point "Lexington"; East Hartford's label goes muted.
- Datelines carry on through the keyframes without one (K2, K5, K7–K13, K15–K19) until replaced; cleared at K22.
- Type rules over the markdown: ship and paper names (Phoenix, Rose, Alfred, Nancy, Virginia Gazette) are set roman, since italic
  is only for quotes from the files. Crop captions (not in the table) follow "Making the handwriting legible": "From his declaration,
  p. 6 / p. 7", "From his 1835 transfer, p. 4" for the reason (it isn't the declaration).
- K0 has "19th century" without the hyphen; Explore's own title box still reads "19th-century", left unchanged (Explore untouched).
- There are no Next / Back buttons (chrome is only the marks and Skip): a click on the map is "next".
- The wide-beat text (K23–K25) is anchored in the Atlantic off Virginia and kept inside the window; checked at 1440 × 900 only.
  Narrow screens (≤ 700 px) were not tested.

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on `npm run dev`, over the DevTools protocol, no screenshots; no console errors or warnings.
  - Forward by clicks from K0: rests at K1 K2 K3 K4 K5 K12 K13 K20 K21 K22 K23 K24 K25 K26, then the handoff. Each with the expected
    dateline, labels, text, card (scan images load), wide text, stat and layers; progress marks advance one per click keyframe.
  - Chains, left alone: K6 at 0 s → K7 at 3.7 s, then one hop every 2.7 s, his line growing one stop at each arrival → K12 at 17.2 s,
    which holds. K14 → K20 the same (K20 at 16.2 s, holds). A click mid-chain lands on K12 / K20.
  - Back from K26: K25 K24 K23 K22 K21 K20 K14 K13 K12 K6 K5 K4 K3 K2 K1 K0 (title back). → from K6 steps to K7 and stays; ← steps back.
  - K5 → "Read more" → K5a (heading, timeline, fireship crop) → "Back to the story" → K5; K5a → next → K6.
  - One 40-event trackpad flick = one keyframe, both ways.
  - `#k=` opens every keyframe K0–K26 and K5a; text boxes all inside the window and never over the evidence card.
  - K27 by clicks, Skip from K13, `#k=K27`, and `#explore` typed during the story all give the same Explore state as a fresh
    `#explore` load (view, layer list and visibility, controller, legend, toggles, legend open).
  - Headless runs at about 2 frames per second, so the look of the flies and fades is for Lara on the dev server. (One run stalled when
    the headless software GPU got stuck; on a fresh Chrome it passed in full.)

**Review list (Lara, `cd web && npm run dev`; click the map or scroll to go on; `#k=K14` jumps)**
- K0: title card centred over all the lines; "Scroll to begin".
- K1: 3 s push-in to Hartford; one point; dateline "1756 / HARTFORD (NOW EAST HARTFORD), CONNECTICUT".
- K2: birth card on the right (crop + transcription).
- K3: slight pull-out to Lexington; dateline "19 April 1775"; "The Revolutionary War begins." beside Lexington.
- K4: back in on Hartford; "May 1775"; the enlistment line beside the point.
- K5: service card; try "Read more about his service" (K5a) and "Back to the story".
- K6: pull back to the seaboard, "After the war"; then the chain plays K7–K11 on its own (labels above each stop, the line growing
  behind) and stops on K12, Buckingham.
- K13: "Here he married." and the ad card, ring at Buckingham.
- K14: "West", Campbell Courthouse; the chain plays K15–K19 and stops on K20, Edgar Co., "May 1832".
- K21: the hop back to Vigo, "By 1835", the reason card.
- K22: the long pull-back, only his line.
- K23: all the lines with his on top; the 11,905 text in the Atlantic.
- K24: settlement fill, lines faded, the text.
- K25: the cessions, "1840" lower left, the text.
- K26: last-residence circles, the stat centred.
- K27 (next click): Explore, as before. Also try "Skip to explore" from anywhere, and `/#explore`.
