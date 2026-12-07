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

### B-062a follow-up (2026-12-05, from Lara's review): places and years at their points, text upper left
**What changed** (copy wording unchanged; STORY.md "Style: documentary map", updated 2026-12-05)
- The lower-left dateline is gone. Each dateline place is now the label at its point: the place in spaced caps (Jost) beside the
  point, its year under it in EB Garamond numerals: K1–K2 "HARTFORD (NOW EAST HARTFORD), CONNECTICUT" / 1756; K3 "LEXINGTON AND
  CONCORD, MASSACHUSETTS" / 19 April 1775 at the Lexington point (East Hartford goes to a small muted label); K4–K5a "HARTFORD (NOW
  EAST HARTFORD)" / May 1775; K20 "EDGAR COUNTY, ILLINOIS" / May 1832; K21 "VIGO COUNTY, INDIANA" / By 1835. Hop stops (K7–K19) keep
  their label with no year. K6 (the seaboard pull-back) shows his point with a small muted "East Hartford" only.
- The label sits on the side away from the line head (the side the last move did not come from); his first stop and Lexington go
  right. The camera already keeps his point left of the card column, so a right-hand label clears the card.
- One text block on the map, upper left under the progress marks (which moved to the upper left), paper halo, no box, the K21
  look: the period ("After the war" K6–K13, "West" K14–K19, "1840" in K25), then the supplementary text (K3, K4, K13, K21, K23 with
  its counter, K24, K25) and K26's stat (no longer centred). The wide-text anchor in the Atlantic is gone (`STORY.wideText` removed).
- Files: `web/src/story/beats.js` (dateline fields → map `current` / `year` and copy `period` / `text` / `counter` / `stat`),
  `web/src/layers/story.js` (place + year labels, `labelSide`), `web/src/story/story.js` (one note block), `web/src/style.css`,
  `web/index.html` (four text elements → `#story-note`; marks moved above it), `web/src/config.js` (`wideText` removed).

**How it was tested** (headless Chrome on `npm run dev`, no screenshots)
- `npm run build` passes.
- `#k=` for every keyframe K0–K26 and K5a at 1440 × 900, 1280 × 720 and 1024 × 700: each opens; the note block and the card are
  inside the window and never overlap; no point of his line falls under the note; each place label (measured with its fonts) is
  inside the window, clear of the card, and clear of the line head (the last move's curve). No console errors or warnings.
- The navigation and handoff pass from above, rerun: same rests forward (K1 K2 K3 K4 K5 K12 K13 K20 K21 K22–K26, then Explore) and back, chains, K5a, flick, and all four handoff routes identical to a fresh `#explore` load; no console errors.

**For Lara to look at:** K1 (the place and 1756 at the point), K3 (Lexington and Concord with its date, the text upper left),
K4, K6 ("After the war" upper left), K7–K12 (labels flip to the left on westward hops), K13, K14, K20 (Edgar, May 1832), K21 (Vigo,
By 1835), K23 (counter and text upper left over all the lines), K25 ("1840" above the text), K26 (the stat upper left, no longer centred).

### B-062b follow-up (2026-12-06, from Lara's review): scenes v5.1, one click per scene, script narration
Replaces the K0–K27 keyframes with the scenes S0–S11 (+ S3a) of docs/STORY.md "Scenes v5.1". Copy unchanged from the script: a
check finds every quoted string of the scenes table verbatim in `beats.js` (S4 and S5 narration are the script's placeholders).

**What changed**
- `web/src/story/beats.js`: `SCENES` as data. A scene is a list of steps `{ wait, fly?, map?, narr?, card? }`: a step with a fly
  shows its map, narration and card when the camera arrives; label → narration → card are 500 ms apart (`STAGGER`); flyover
  hops fly 1.2 s and hold 1.5 s, Edgar holds 2.5 s. `endState(scene)` = what a mid-scene click, ←, `#k=` and resize show.
  Labels and dates as in the table (S1 "13 February 1756", S2 "19 April 1775", S3 "May 1775", S5 Edgar "May 1832", Vigo "By 1835");
  hops without dates.
- `web/src/story/story.js`: one click per scene (map or title click, wheel or swipe gesture with the 700 ms lock, →, ↓, space,
  Enter, PgDn); the same input mid-scene jumps to the scene's end state; ←, ↑, PgUp, wheel or swipe back = the scene before,
  at its end state. S3's button opens S3a, "Back to the story" returns to S3, next from S3a plays S4. `#k=S4` opens any scene
  (S0–S11, S3a) at its end state; Skip, `#explore`, `toExplore()` as before. While the camera flies, his line stays but its labels
  go (S0's lines go at once). The camera keeps his line clear of the narration: on a stop it slides the stop left or zooms out
  half a step if the line would run under the right-hand column (S4 at Buckingham settles at zoom 6.5, left of centre); the wide
  view (S0, S6–S10) moves the map left or up if his line would run under the bottom-right narration (only needed on small windows).
  Imports the fonts below.
- Narration (our voice) in Petit Formal Script, self-hosted (`@fontsource/petit-formal-script`), behind `--narration-font` in
  `style.css`; IM Fell English italic (`@fontsource/im-fell-english`, italic loaded) is installed to try:
  `--narration-font: 'IM Fell English', serif`. Body size clamp(22px, 1.7vw, 28px), 24.5 px at 1440 wide; S4's heading 1.25×.
  On the map with a paper halo, no box: S1–S5 in a right-hand column as a heading over its card (alone there with no card);
  S7–S10 bottom right. Counters and years (S7 "11,905", S9 "1840") in EB Garamond numerals. The upper-left text block is gone;
  the progress marks stay upper left, one per scene (S0–S10).
- Title card (S0): title 42 px, subtitle EB Garamond 500 at 20 px (`@fontsource/eb-garamond/latin-500.css`), and a small
  "Use the arrow keys to navigate" (the old cue and its mark are gone). Explore's own title box is unchanged.
- Files: `web/src/story/{beats.js, story.js}`, `web/src/layers/story.js` (comments only), `web/src/style.css`, `web/index.html`
  (title, marks, the side column with narration and card, the wide narration), `web/package.json` and `package-lock.json`
  (the two font packages only). `config.js` and `main.js` not touched.

**Not done / to know**
- No animation (T-046): S3's pulse, the line drawing behind the camera, S7's draw-in and count-up, S8's fill, S9's years, S10's
  undraw. S9 shows the cessions' 1840 colours and "1840".
- The script face is new to the type rules (v5.1 in STORY.md). With IM Fell English the narration would be italic, which the
  rules otherwise keep for quotes from the files.
- On a slow machine, the steps after a fly are timed (not tied to the camera finishing), so a label can appear a moment before the
  camera settles. Headless (2 frames a second) caught S1's label while the push-in was still finishing; at rest it is clear.
- Narrow screens (≤ 700 px) not tested.

**How it was tested** (headless Chrome on `npm run dev`, no screenshots)
- `npm run build` passes. No console errors or warnings in any run.
- One click per scene S0 → S10, then S11 hands over. Each end state has its label and date, narration in Petit Formal Script
  (24.5 px), card (scan images load) and marks. The flyovers play on their own: S4 hops every 2.7 s from Charleston to Buckingham,
  then the narration swaps and the ad card follows 250 ms after it; S5 the same to Vigo, with the 2.5 s hold at Edgar.
- A click 5 s into S4 jumps to its end (Buckingham, the ad card); the same in S5. ← from S5: S4 S3 S2 S1 S0 (title back).
  S3 → "Read more" → S3a (heading, timeline, fireship crop) → "Back to the story" → S3; next from S3a plays S4. One trackpad flick = one scene.
- `#k=` for every scene (S0–S10, S3a) at 1440 × 900, 1280 × 720 and 1024 × 700: narration and card inside the window and not
  overlapping; no point or segment of his line under the narration or the card; each place label (measured with its fonts) inside
  the window and clear of the column.
- S11 by clicks, Skip, `#k=S11` and `#explore` typed during the story give the same Explore state as a fresh `#explore` load.

**Review list, per scene (Lara, `cd web && npm run dev`; arrow keys; `#k=S4` opens a scene)**
- S0: the larger title and the heavier subtitle over all the lines; "Use the arrow keys to navigate".
- S1: the push-in to Hartford; the label with "13 February 1756", then "Gurdin Burnham was born." in the script face, then the birth card.
- S2: the pull-out to Lexington and Concord, "19 April 1775"; the narration alone on the right.
- S3: back on Hartford, "May 1775"; the enlistment narration, then the service card; try "Read more about his service" (S3a).
- S4: the seaboard, "After the war, 1783" as the heading, the flyover on its own to Buckingham, then the narration swap and the ad card.
- S5: the flyover west on its own, the longer hold at Edgar ("May 1832"), back to Vigo ("By 1835"), the reason card.
- S6: the pull-back to his whole line, no text.
- S7: all the lines, "11,905" and the narration bottom right.
- S8, S9, S10: settlement, the cessions with "1840", the last-residence circles, each with its narration bottom right.
- Font: to compare, set `--narration-font: 'IM Fell English', serif` at the top of the story section in `web/src/style.css`.

### B-062c (2026-12-06): scenes v5.2
**What changed** (`web/src/story/beats.js`, `story.js`, `web/src/layers/story.js`, `web/src/style.css`, `web/index.html`)
- Copy: v5.2 verbatim, S0–S12. Each scene now has a `copy` object in `beats.js` (the words only), so copy edits don't touch
  the steps. S9 shows no year. Footnote figures come from story_stats.json (78,745; 39,134; 6,809; 18,894 widow files from
  `last_residence.widow_files`), not typed in.
- Narration face: IM Fell English, roman and italic loaded, narration set in the italic. The second `--narration-font` (the one
  that overrode Lara's line) is gone: line 10 of `style.css` is the only place it's set. Petit Formal Script is no longer imported.
- Title card: opaque paper, slight drop shadow, subtitle in regular weight, ← → key icons before "Use arrow keys to navigate".
- Reading order: the camera puts his current point upper left of centre (32% across, 27% down); the narration starts under it in
  the bottom-right half, with the card under the narration. If his line would run under them, the camera zooms out half a step
  at a time, then moves the point further up and left. S5 at Vigo ends at zoom 5 to clear the line. Wide scenes keep the
  narration bottom right.
- S2 and S3: one view, Hartford at the point's place with Lexington up and to the right, so both labels sit above the narration.
  S3 doesn't move the camera. Lexington keeps its full label, and Hartford gets a full label with "May 1775".
- Labels: a real paper halo (about 3 px; the old outline was under 1 px). Each label checks its sides in the target view: no label
  covers a point, the Buckingham ad ring (the label sits 20 px from its centre) or another label. A muted label with no free side
  is dropped.
- Cards: only the quoted passage, as running text, with no highlight. Birth, fireship and reason crops are trimmed to the
  passage's lines (bands read from the scans' ink rows). The ad keeps the top of the ad, with its selling phrases in EB Garamond
  600. The ad card fits without scrolling: its crop shrinks first, and its type scales with window height.
- S8–S11: the camera fits every county with settlement data (`matched` in counties_1840), kept clear of the narration. In S9 the
  grey before-1784 area shows first (as Explore draws it, open areas too), then the cessions. In S10 both fade, then the
  circles and the footnote appear. In S11 the circles soften under the closing text.
- S12: the camera eases to Explore's opening view while the story UI fades out and Explore's fades in, then Explore takes over.
  The view matches a fresh `#explore`, so nothing jumps.
- Explore: "Revisit the story", top right where Skip was, reloads the page without the hash, so the story plays from S0. This is
  the one change to Explore's UI.

**How it was tested** (headless Chrome on `npm run dev`, no screenshots)
- `npm run build` passes. No console errors in any run.
- `#k=` for every scene (S0–S11, S3a) at 1440 × 900, 1280 × 720 and 1024 × 700. Narration and card stay inside the window and
  don't overlap. His line and points stay clear of the narration and card. Every label (measured with its font) is inside the
  window, clear of points, the ad ring, other labels and the text. Labels sit above the narration, and the narration above the
  card. No card scrolls, except S3a at 1024 × 700 (see below).
- S2 → S3 leaves the camera where it is. One click per scene, S0 → S12, ends in Explore. S12 by clicks, Skip, `#k=S12` and a
  typed `#explore` all give the same Explore state (view included) as a fresh `#explore` load. Mid-scene click, ←, S3a, a
  trackpad flick and Revisit (Skip → Revisit → S0) all work.
- Copy check: every quoted string in the v5.2 table is in `beats.js` once the counts are filled in.

**Open**
- S3a (the service timeline) still scrolls at 1024 × 700, by about 170 px. It fits at 1280 × 720 and above.
- The S12 fade could not be timed headless: the transitions start, but headless Chrome draws too few frames to play them.
- During playback on a slow machine, a label can still appear a moment before the camera settles (steps are timed).
- Narrow screens (≤ 700 px) not tested.

**Review list (Lara: `cd web && npm run dev`; arrow keys; `#k=S4` opens a scene, `#k=S12` opens Explore)**
- S0: opaque title card, shadow, regular subtitle, the ← → keys.
- S1: Hartford upper left, its label and date, then the narration under it to the right, then the birth card with its trimmed crop.
- S2 → S3: no camera move. Both labels stay full size, the narration swaps, then the service card with "From his declaration".
- S4: the halo on the labels over state lines; the Buckingham label clear of the blue ring; the ad card in full at 1024 × 700.
- S5: the flyover; Vigo ends further out (zoom 5) to keep his line clear of the card.
- S8: the zoom-out to every county with settlement data. S9: grey first, then the cessions, no year. S10: faded cessions,
  the circles, ¹ and the footnote. S11: the closing text over softer circles.
- S12: the ease to Explore and the fade-in; "Revisit the story" top right, which replays from S0.
