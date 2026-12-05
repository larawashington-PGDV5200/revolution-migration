# T-043 Story mode: the narrative before Explore (master plan)

Approved by Lara 2026-12-04 (plan mode). Orchestrator writes, dispatches and logs the sub-briefs (D-032). Agents never commit.

## Context
The storyboard frames (`docs/storyboard/frames/*.png`, 2026-12-03) are rough and out of date. Since they were made, the UI has changed: there is one rust line colour (no colouring by number of stops), the towns are gone, the settlement scale is log classes in ochre, and the cession ramp is flipped so that dark = earliest. Lara wants a guided narrative on page load that ends in the current Explore map:
**one veteran (Gurdin Burnham, 15 stops) → 1 of ~12k journeys drawn in, Periscopic-style → settlement filling westward, veterans a small slice → Native land ceded, darkening as time passes → where they ended up (lines undraw into circles) → Explore (lines draw back in).**

Decided (Lara, 2026-12-04):
- Step-through navigation: scroll, arrow key or Next moves one beat, and the beat's animation plays when it arrives. Back and "Skip to explore" are always there.
- The "where they ended up" beat stays as the data overview. The lines undraw into the last-residence circles, then in Explore the lines draw back.
- Settlement fills to its 1840 density as a reveal, not a census timeline.
- Workflow: script first, then build in the live app. The old frames are archived, not re-rendered.

This file becomes `tasks/T-043-story-mode-master.md`. Per the master-brief rule, Lara approves this plan once. I then write, dispatch and log each sub-brief in `log/PROMPTS.md`. Agents never commit.

## Recommended workflow (5 passes; Lara reviews on `npm run dev` after each)
1. **Script (orchestrator + historian).** Rewrite `docs/STORY.md` as v4. It becomes the single source for every beat: text, map state, camera, animation and duration. Update `STORYBOARD.md` to point to it, and mark the frames as superseded. The historian checks the new claims (see below). **Gate: Lara edits the words in STORY.md before pass 3.**
2. **Shell (coder, T-044).** Story mode with all 9 beats at their *final* static states, no animation yet: cards, navigation, skip, handoff to Explore. Lara judges flow and pacing with throwaway text.
3. **Burnham (coder, T-045).** His hand-checked line draws stop by stop, the camera follows it, and the cards show the scan crops and transcriptions.
4. **Wider picture (coder, T-046).** All the journeys draw in with a counter; the settlement reveal; cessions by year, darkening with age; the retract into circles; the morph into Explore.
5. **Polish and verify (tester, then scribe).** Reduced motion, timing, frame rate with 12k animated lines, no console errors.

Skills to use: `frontend-design` for the story card (inside the archival-atlas type rules: italic only for quotes, no bold, caps only for labels) and `dataviz` for the year counter and keys. The animation uses deck.gl `TripsLayer` (already installed in `@deck.gl/geo-layers`) and a small rAF clock. No new dependencies (no Scrollama or GSAP: step navigation doesn't need them).

## Beats v4 (draft text; final words come from pass 1)
| # | Beat | Map and animation | Reuses |
|---|---|---|---|
| 1 | Born in East Hartford, 1756 | close on Hartford Co.; one point fades in | p6 birth crop + TRANSCRIPTS.md |
| 2 | Enlisted at home, May 1775 | camera holds; service told in a side panel (fireship crop) | `#drawer` styles |
| 3 | After the war, to Buckingham, "there married" | line draws fast through Charleston → NC (a label on the line) → Powhatan → home → Powhatan → Buckingham; the camera follows; the 1777 ad is pinned at Buckingham | p8 crop, ad crop |
| 4 | West, and back to his children | line draws VA → KY → TN → IN → IL → Vigo; the reason quote is large | p8 west, p4 reason |
| 5 | One of 11,905 journeys | camera pulls back to the opening view; his line stays on top; the other lines draw in Periscopic-style, a few slowly at first and then faster, in random order (order told, not dates), while a counter ticks up; text: each line is a pension file with its own story | `journeys` data, `timestamps` |
| 6 | Settlement, moving west | journeys fade; counties fill paper → their 1840 class colour, light classes first; text: veterans a small slice (≈39k of ~17M in 1840: **verify**) | `countyPopLayers`, `COUNTY_POP` |
| 7 | At the same time, Native land was being ceded | settlement dims; a year counter runs 1784 → 1840; each cession appears in its treaty year at the lightest shade and darkens as years pass; at 1840 it matches the Explore ramp exactly; reserves at the end; co-location wording | `nativeLayers`, `cessionColor` |
| 8 | Where they ended up | cessions fade; the lines come back, then **undraw into their last stop**; last-residence circles grow (39,134 veterans, 1,252 counties); Burnham's Vigo ringed | `last_residence.json` |
| 9 | Explore | circles ease to the Explore end-circle sizes; the lines redraw quickly; title, legend and panel slide in; story UI gone | existing Explore |

Counts come from `web/data/story_stats.json` at build time: 11,905 journeys now, not the 12,226 in STORY v3.

## Build design
**Mode switch.** Add `state.mode: 'story' | 'explore'` and `state.story = { beat, t, ... }` in `web/src/main.js`. `buildLayers()` branches on mode. In story mode, picking is off, the `#panel`, `#county` and `#drawer` UI is hidden, and view clamping is bypassed (as during flies, T-042). On exit, `resetView()` runs with the existing fit-to-`BOUNDS` logic. A `#explore` hash skips the story (useful in dev).

**New files**
- `web/src/story/beats.js`: the script as data, one object per beat: `{ id, card, side?, camera, layers, anim: { kind, ms } }`. Text is copied from STORY.md.
- `web/src/story/story.js`: controller: Next/Back/Skip buttons, arrow and space keys, debounced wheel/touch steps (one beat per gesture), go(i) cancels the running tween and sets the beat's start state, then plays. A progress mark shows 1–9.
- `web/src/story/clock.js`: rAF tween (`play(ms, ease, onFrame) → cancel`). Under `prefers-reduced-motion` it jumps to the end.
- `web/src/layers/story.js`: story-only layers. Burnham's `TripsLayer` with stop dots and place labels; the all-journeys `TripsLayer`; the last-residence circles.
- `web/data/story/burnham.json`: his 15 hand-checked stops (STORY.md table), snapped to county positions from `data.counties`. NC is a label on the segment with no point; the years carry "about". Crops copied from `docs/storyboard/burnham/` to `web/data/scans/story/`.

**Animations (all cheap per frame)**
- *Line drawing (beats 3–5):* `TripsLayer` with `currentTime = t`. For the Periscopic draw-in, each journey gets a random rank `r`, a start offset `s(r)` on a concave curve (a few, then a flood), and `timestamps = s(r) + existing stop-index timestamps × speed` (`data.js` already builds `timestamps`). One prop changes per frame, on the GPU.
- *Undraw (beat 8):* the same layer with per-journey normalised timestamps, `currentTime` held at the end while `trailLength` shrinks to 0, so each line retracts into its last stop. Then the circles grow (radius transition).
- *Cessions (beat 7):* `cessionColor(year, asOf)` in `layers/native.js`: colour from `(asOf − year)/(1840 − 1784)`, alpha 0 before cession. `asOf = 1840` gives the current static colours, so Explore is unchanged. 260 polygons; `updateTriggers` on the year.
- *Settlement (beat 6):* a `reveal` 0→1 parameter on `countyPopLayers`. Each class fades in on a stagger; the final state is the current Explore colours.
- *Camera:* `FlyToInterpolator` between beats (already used in main.js). During Burnham's line, the view follows the line head, smoothed.

**Files touched:** `web/index.html` (story overlay markup), `web/src/main.js`, `web/src/data.js` (load burnham + last_residence), `web/src/config.js` (`STORY` timings), `web/src/style.css` (story card), `web/src/layers/{native,settlements}.js` (optional `asOf` / `reveal`, defaults keep Explore as is), new `web/src/story/*`, `web/src/layers/story.js`. Docs: `docs/STORY.md`, `docs/storyboard/STORYBOARD.md`, tasks T-043–T-046.

## Historian check (pass 1, `research/R15-story-v4-wording.md`)
- 1840 US population and the "small slice" ratio (veterans in these files vs. total; the files are applicants, not all veterans).
- One sentence on westward settlement 1790–1840 that the county map can support. No claim that veterans led it.
- Wording for "darkening with time": shade = years since cession, co-location not cause, what's missing (pre-1784 land, state purchases).

## Verification
- `cd web && npm run build` passes.
- Tester runs headless Chrome on the dev server: no console errors; it steps through all 9 beats forward and back, checks that Skip and `#explore` land on the same Explore state as now (same view, layers and legend), reads the frame rate during beat 5 (12k lines) and checks that reduced motion lands on the final states. No screenshots.
- Lara reviews on `npm run dev` after passes 2, 3 and 4. Each report gives what to click and which beat to look at.
- The scribe logs decisions (step navigation, beat 8 kept with undraw, reveal not timeline, frames archived) in `log/DECISIONS.md`.
