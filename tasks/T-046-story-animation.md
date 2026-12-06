# T-046 Story animation (pass 4 of T-043)

Written 2026-12-06 by the orchestrator for the next session. Under master plan T-043 (approved). Scenes and copy are settled in
`docs/STORY.md` "Scenes v5.2"; the static build is T-045 (`web/src/story/*`, `web/src/layers/story.js`).

## Goal
Animate the settled scenes so the story plays like a map documentary (reference: guns.periscopic.com), without changing copy,
layout or Explore.

## Animations (from T-043 "Animations", adapted to v5.2)
1. **His line draws behind the camera** (S4, S5): `TripsLayer` (in `@deck.gl/geo-layers`) on his segments; each hop's stroke
   draws during its 1.2 s fly; the label appears as the stroke reaches the point.
2. **S1:** the lines fade out during the push-in; **S3:** the Hartford point pulses once.
3. **S7, every line draws in, Periscopic-style:** a random rank per journey, start offsets on a concave curve (a few slowly, then a
   flood, about 10 s), `timestamps` from `data.js` scaled; one `currentTime` prop per frame. The "11,905 journeys" headline counts up with it.
4. **S8:** counties fill paper → their 1840 class, light classes first (`reveal` 0→1 in `countyPopLayers`); a reveal, no years.
5. **S9:** the grey before-1784 east first, then cessions appear in treaty order and darken with years since cession
   (`cessionColor(year, asOf)`; `asOf = 1840` equals the Explore colours). No year on screen (Lara, 2026-12-06).
6. **S10:** the cession colours fade; the journeys come back, then **undraw into their last stop** (trailLength → 0); the
   last-residence circles grow.
7. **S12:** the lines draw back in quickly as Explore fades in.
8. `prefers-reduced-motion`: jump to each scene's end state. A click mid-animation jumps to the end (as now).

## Files
`web/src/story/{story.js, beats.js, clock.js (new)}`, `web/src/layers/{story.js, native.js, settlements.js}`, `web/src/config.js`
(timings). Explore defaults unchanged.

## Done when
`npm run build` passes; tester: no console errors, frame rate during S7 (12k lines) acceptable on the dev machine, reduced motion
lands on end states, all handoff routes still match a fresh `#explore` load. Lara reviews on the dev server.

## Decided (Lara, 2026-12-06)
Vigo's wider zoom in S5 is fine; S3a may scroll at small windows; "Revisit the story" reloads the page.

## Why an agent
Multi-file animation work against a settled script; tester verifies; Lara reviews live.

## Result
Built by the coder agent, 2026-12-06 (B-064). Not committed. Copy, layout and Explore unchanged.

**What changed**
- `web/src/story/clock.js` (new): one requestAnimationFrame clock. Tweens write values into `state.story.anim` (line,
  time, tail, pulse, reveal, asOf, opacities), then one render per frame. When a tween ends, its values are removed, so the
  scene's map shows its end state. `cancel()` drops every tween at once. Easings: `linear`, `in`, `out`, `inOut`.
- `web/src/story/story.js`: named animations (`ANIMS`). A step's `during` runs over its camera fly, and its `anim` starts on
  arrival. A click, a wheel or →/space while steps or an animation are still running jumps to the scene's end state, and so
  do ←, `#k=` and resize. With reduced motion, every scene opens at its end state. S12 draws the lines back in over the ease
  to Explore. The S7 headline number sits in a `.s-count` span that counts up with the clock.
- `web/src/story/beats.js`: `during` / `anim` added to steps (S1, S3, hops, S7, S8, S9, S10), and `count: 'journeys'` on
  S7's narration. S10's circles step now waits `STORY.anim.retire.back` (900 ms) instead of 500 ms, so the journeys come
  back before they undraw. The narration therefore arrives 400 ms later. Copy is untouched.
- `web/src/layers/story.js`: his line is one `TripsLayer` (timestamps = stop numbers), so a hop's stroke follows the camera.
  All journeys are one `TripsLayer` (`story-trips`, the Explore base look). `tripTimes()` gives each journey a seeded random
  rank and a start at `span × rank^(1/3)`, with moves at 350 ms each and at most 1.5 s per journey. The whole draw takes about
  10 s. S10 undraws with reversed timestamps, because TripsLayer's `trailLength` only works with a fading trail. Also new:
  the S3 pulse ring and growing last-residence circles (`radiusScale`). Settlement, Native land, circles and journeys stay in
  the layer list (hidden when not shown), so their buffers are built once, not when an animation starts.
- `web/src/layers/settlements.js`: optional `{ reveal }`: one layer per class, revealed by opacity (paper first, then light
  classes before dark). Explore still calls it without the option and gets one layer, as before.
- `web/src/layers/native.js`: `cessionColor(year, asOf = 1840)` and an optional `{ asOf, fadeIn }` on `nativeLayers`.
  Cessions appear in treaty order and darken with the years since cession. The story runs asOf to 1841.5, so it ends on the
  exact Explore colours. Explore calls are unchanged.
- `web/src/config.js`: `STORY.anim` holds every duration and easing.

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on `npm run dev`, over the DevTools protocol, no screenshots. It ran on the real GPU (ANGLE Metal,
  Apple M3), so the frame rates mean something.
  - No console errors or warnings in any run. The only output is three luma.gl debug lines, which also show on a plain `#explore` load.
  - Forward S0 → S12 by `next()`, each scene left to play out. Every scene ends with no animation running and the expected map.
  - **Frame rate (rAF timing):** S7, over the 10 s draw: 57–58 fps, median frame 16.7 ms, worst 33 ms, no frame over 50 ms.
    S4/S5 hops: 60 fps. S8 reveal: 48–55 fps. S9 cessions: 52 fps. S10 undraw: 53–58 fps. S12 handoff: 60 fps.
    One 50 ms frame remains at the start of S9.
  - The S7 counter sampled every 0.5 s: 3, 19, 65, 153, 300 … 8,143, 9,885, 11,790, 11,905.
  - A click mid-animation (S1 fade, S3 pulse, S5 hop, S7 draw, S8 reveal, S9 cessions, S10 undraw) lands on the same scene's
    end state, with no animation left and the counter at 11,905.
  - `#k=` on a fresh load for S0–S11 and S3a: end state, nothing playing, narration present. S7 shows 11,905.
  - Reduced motion (emulated): every `next()` lands on the end state at once. S12 goes straight to Explore.
  - These routes give the same state as a fresh `#explore` load (view, layer ids / visible / pickable / opacity, controller,
    body classes, legend, Revisit button, state flags): S12 by clicks, Skip mid-flyover, `#k=S12`, `#explore` typed mid-S7,
    a click mid-handoff, and S12 under reduced motion.

**Left out / for Lara**
- S11's circles still soften in one step (not in the spec).
- The S7 count is set in the narration face, which has proportional figures, so the number may jitter slightly as it counts.
  Tabular figures would need a change to `style.css`, which is not in this task's file list.
- S9's settlement and S8's lines fade out together as the grey comes in (STORY.md says "settlement fades").

**Review list (`cd web && npm run dev`; click or → to go on; `#k=S6` jumps)**
- S1: the lines fade out over the 3 s push-in, then the point, the narration and the birth card.
- S3: Hartford's point pulses once as its label grows.
- S4: after the seaboard, each hop's stroke draws behind the camera, and the label appears as the stroke reaches the point.
- S5: the same, west to Edgar and back to Vigo.
- S7: a few lines start slowly, then the flood, about 10 s in all. "11,905 journeys" counts up with them. Click mid-draw to jump to the end.
- S8: the lines fade over the camera's move, then the counties go paper and fill, light classes first.
- S9: the settlement fades as the grey east comes in, then the cessions appear in treaty order and darken. No year shown.
- S10: the cession colours fade and the journeys come back, then they undraw into their last stops as the circles grow.
- S12: the lines draw back in quickly as Explore fades in.
- With reduced motion on (macOS Accessibility → Display → Reduce motion), every scene should open at its end state.

## Verification
Tester agent (B-065), 2026-12-06. Own scripts in `/private/tmp/claude-501/s/176809424271/scratchpad/v` (lib.mjs, t1–t6.mjs; Node + raw CDP, no screenshots). Headless Chrome 1440 × 900 on the real GPU (ANGLE Metal, Apple M3), dev server on :5199. No production file edited.

**Verdict: PASS** (one minor perf finding, one cosmetic note).

| Done when | Result |
|---|---|
| `npm run build` | pass (vite, 603 ms) |
| No console errors | pass: S0 → S12 forward, `#k=` for S0–S11 and S3a, 8 mid-animation next/back runs, reduced motion, all handoff routes. Only 3 luma.gl debug lines (also on a plain `#explore` load). |
| S7 frame rate (12k lines) | acceptable: 3 runs of the 10 s draw gave 54.4, 55.0, 52.4 fps; median frame 16.7 ms, p95 33 ms; 1–2 frames over 50 ms per run (worst 100 ms, at the start). Static S7 end state with 12k lines: 60 fps. S8 48.9 fps, S9 57.2, S10 57.8. |
| Reduced motion lands on end states | pass: with `prefers-reduced-motion: reduce` emulated, every `next()` S0 → S11 gives the same view, layers (id, opacity, visible, pickable) and DOM as `go(id)` within 900 ms (the 150 ms narration fade); no animation, `playing` false, S7 counter 11,905; S11 → Explore at once; clock rAF count stays 0. |
| Handoff routes vs fresh `#explore` | pass: S12 by click, Skip mid-S4 flyover, Skip mid-S7 draw, `#k=S12`, `#explore` typed mid-S7, click mid-handoff all give the same view, layer ids/visible/opacity/pickable, controller, body classes, visible UI, state flags as a fresh `#explore`. Wheel zoom works afterwards. Revisit (from S12 and from `#explore`) reloads to `/` at S0, same as a fresh story load. Only difference: leftover inline `--s-handoff` on `<body>` (code unchanged from HEAD, harmless). |

**Other checks**
- Clock leaks: a patched `requestAnimationFrame` counted calls made from `clock.js`. After every jump (next mid-animation, ← mid-animation, `#k=`, `#explore`, Skip, S12 end) the count stays at 0 over a 6 s idle window. No timers leak either: the state 6 s after a mid-animation ← / click equals the state at 1.8 s.
- Mid-animation click lands on the same end state as `go(scene)` for S1, S3, S4, S5, S7, S8, S9, S10 (view, layers, narration/card DOM).
- ← mid-animation (S1, S3, S4, S5, S7, S8, S9, S10) lands on the previous scene's end state, equal to `go(prev)`.
- `#k=` on a fresh load: view, layers and `anim` empty equal `go()`; DOM text differs only by the hidden title card (`visibility: hidden`).
- Diff review: copy unchanged (beats.js changes are comments, `during` / `anim`, `count`, and S10's step wait 500 → `STORY.anim.retire.back`); style.css and index.html untouched. Explore defaults: `cessionColor(year, asOf = CESSION.years[1])` reproduces the old formula; `nativeLayers` and `countyPopLayers` called without options take the old branches (only a harmless `updateTriggers` was added to cessions).

**Findings**
1. Minor (perf): `web/src/layers/story.js` `journeyTrips` (id `story-trips`). The story no longer reuses Explore's base layer id (`journeys`), so when S12 ends and Explore draws, the 12k-line buffers are built again. Result: one 217–233 ms frame at the end of the S12 handoff in 4 of 4 runs (about 1.5 s in). At HEAD the same measurement gave 100, 200, 150, 100 ms. Possible fix: have `toExplore` or the last handoff frame render Explore's layer one frame before the story layer is dropped, or keep the Explore `journeys` layer (hidden) in the story's list so its buffers are built during S7. Not blocking.
2. Cosmetic, for Lara: the S7 draw has 1–2 frames of 50–100 ms at its start (new layer buffers). Looks like a stutter, not a freeze.

**Unverified**
- Visual quality (stroke timing, label sync, colours): not judged, no screenshots. Lara reviews live.
- Tabular-figure jitter of the S7 counter (known, coder's note).
- Small-window and touch/swipe input paths.
- Absolute fps on other machines; numbers are from an M3.
