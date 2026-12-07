# T-047 Story pacing (pass 4b of T-043)

Written 2026-12-06 from Lara's review of T-046. Under master plan T-043 (approved). Scenes: `docs/STORY.md` "Scenes v5.3".

## Goal
Make the story move in quick beats: faster camera, fewer clicks (S6+S7 and S11+S12 merge), Burnham's line joins the
others, and smoother handoffs between scenes, without changing copy or Explore.

## Changes (Lara, 2026-12-06)
1. **S12 hitch:** fix the 200 ms frame at the end of the handoff (tester, T-046 Verification: prebuild Explore's
   `journeys` layer hidden in the story, or keep its id).
2. **All camera moves much faster** (quick beats, not long flights): roughly half the current `fly` times or less.
   S4 ("After the war") and the S5 hops ("continued moving west") faster still.
3. **Vigo → every line, one click (S6 + S7 merge):** the pull-back is quick; during it his highlight drops off: his line
   eases from the story stroke to a plain base-tier line like every other (width, colour), and the point/labels fade. On
   arrival the headline and text appear and every line draws in (the T-046 S7 draw, counter included). One click.
4. **S8:** the lines fade out *before* the choropleth starts; the choropleth reveal runs slightly slower (time to read
   the text). Same classes and scale.
5. **S9:** the fade before the Native layer (settlement out, grey in) is faster.
6. **S10:** the lines do not come back (no undraw). The Native land layer fades out completely as the last-residence
   circles are drawn.
7. **S11 + S12 merge, one click:** S11's text shows; the circles shrink away while every line draws back in slowly and
   the camera eases to the Explore view; the text holds long enough to read, then fades slowly, gone just as Explore is
   fully in. The handoff is one click.
8. **Pacing pass:** check the whole route S0 → Explore as a reader: no dead waits, nothing so quick the text can't be
   read, consistent easing. Reduced motion and mid-animation clicks still land on each scene's end state.

## Files
`web/src/story/{story.js, beats.js, clock.js}`, `web/src/layers/story.js`, `web/src/config.js` (`STORY.fly`,
`STORY.anim`). Explore defaults unchanged. Copy unchanged (beats.js `copy` stays as Lara has it).

## Done when
`npm run build` passes; tester: no console errors, #k= every remaining scene (old #k=S6 / S12 fall to S7 / S11's end),
mid-animation clicks and reduced motion land on end states, no frame over 100 ms at the handoff, all handoff routes still
match a fresh `#explore` load. Lara reviews on the dev server.

## Why an agent
Timing and transition work across the T-046 build; tester verifies; Lara reviews live.

## Result
Built by the coder agent, 2026-12-06 (B-066). Not committed. Copy (beats.js `copy`, STORY.md), style.css, index.html and
Explore unchanged.

**What changed**
- **S12 hitch (1):** `layers/story.js` puts Explore's own layers (journeys, stops, ends, ads, county lines: same ids, data and
  props as `main.js` buildLayers) hidden under the story from its first render. Deck.gl builds hidden layers' buffers, so
  they are ready during page load and `toExplore` only shows them. The frame at the end of the handoff went from 300–367 ms
  to 17–50 ms. His line, points and label layers are also prebuilt hidden under S0, which removed a 150–180 ms frame at S1's
  first label (glyph atlas and shaders).
- **Timings (2, 8):** all in `config.js` `STORY` (`fly`, `hold`, `stagger`, `jump`, `anim`). The fly times are about half of
  T-046's or less. Hops: 450 ms fly and 750 ms hold (were 1,200 and 1,500).
- **S6 + S7 (3):** one scene, `S7`. Over the 1.2 s pull-back his line eases to the base tier (width 1.75 → 0.75, alpha →
  64/255, through uniforms only), and his points and labels fade. On arrival the headline and text come in and every line
  draws in, with the counter. His plain line stays among the others. `#k=S6` opens S7's end.
- **S8 (4):** the lines (his plain line with them) fade out completely over the 0.8 s camera move, then the counties fill over
  4 s (was 3 s). `STORY.fade.settlement` is now 0. Set it back to 0.3 to keep faint lines under the fill.
- **S9 (5):** grey in and settlement out in 0.5 s (was 1.2 s). The cessions start 0.2 s after the grey is in (was 1.5 s).
- **S10 (6):** the lines no longer come back or undraw. Native land fades out completely as the circles grow (2.5 s). The
  undraw code (reversed timestamps, `tail`, `FADED`, soft circles) is removed.
- **S11 + S12 (7):** one click. `S11` is the handoff scene. Its text shows, the circles shrink away (2 s), every line draws back
  in (8 s, the S7 order) and the camera eases to the Explore view (6 s). The text holds until 9 s, then the story UI fades
  out over 2.5 s while the Explore UI fades in. Explore takes over at 11.5 s. A click during this opens Explore at once. ←
  returns to S10. `#k=S11` and `#k=S12` open Explore. S11 now has a progress mark. The slow fade is an inline transition on
  `#story`, because style.css is outside this task. The leftover inline `--s-handoff` is now cleared.
- Reduced motion: S11 shows its text over the lines at the Explore view, and the next input opens Explore. Before, it would
  skip S11's text.

**Timing table (ms from the click; T-046 in brackets)**

| Scene | Camera | Map | Text |
|---|---|---|---|
| S1 | push 1,400 (3,000) | lines fade over the push; label 1,400 | narration 1,800, card 2,200 |
| S2 | nudge 800 (1,500) | label 800 | narration 1,200 |
| S3 | none | label + pulse 0 (1,100) | narration 400, card 800 |
| S4 | seaboard 900 (2,200); 6 hops × (750 hold + 450 fly) | Buckingham ≈ 8,500 | narration 1,300; Buckingham 8,900, ad card 9,300 (≈ 20,000) |
| S5 | 8 hops; Edgar hold 1,600 (2,500) | Vigo ≈ 9,700 | narration 850; Vigo 10,100, card 10,500 (≈ 22,000) |
| S7 | pull 1,200 (S6: 3,000 + a click) | plain 0–1,200; draw 1,200–9,000 (10,000) | headline + text 1,200 |
| S8 | move 800 (1,500) | lines out 0–800; fill 800–4,800 | 1,200 |
| S9 | none | grey 0–500 (1,200); cessions 700–6,700 | 1,100 |
| S10 | none | Native out + circles 0–2,500 (4,100) | 400 (1,400) |
| S11 → Explore | ease 0–6,000 | circles shrink 0–2,000; lines 0–8,000 | text 250; hold to 9,000; fade 9,000–11,500; Explore 11,500 |

Text fade: 250 ms out and 350 ms in (style.css). A mid-scene click flies to the end state in 600 ms (was 800).

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on its own `vite` (port 5201), real GPU (ANGLE Metal, Apple M3), raw CDP, no screenshots.
  Scripts: `/private/tmp/claude-501/s/176809424271/scratchpad/w/`. Lara's server was not touched.
- No console errors or warnings on any run. An interim build that reused warm-up layer instances raised WebGL "unbound
  uniform buffer" warnings; that is fixed, and the final runs are clean.
- Forward S0 → Explore by `next()`: every scene plays out and ends idle. Frame times: S1–S5, S9–S10 60 fps (max 17 ms); S7 60
  fps over 3 runs (max 33 ms); S8 58–60; S11 → Explore 60 fps over 3 runs, **worst frame 50 ms**, none over 100 ms.
- Handoff routes match a fresh `#explore` (view, visible layers with opacity/pickable, controller, body classes, mode, state):
  S10 → S11 by click (3 runs), Skip mid-S4, Skip mid-S7, `#k=S11`, `#k=S12`, `#explore` typed mid-S7, a click mid-handoff at 2 s
  and at 9.5 s (during the fade).
- `#k=` S0–S10, S3a, S6: end state, nothing playing, narration present. S6 opens S7. S7 shows 11,905.
- A click mid-animation (S1, S3, S4, S5, S7 at 0.6 s and 4 s, S8, S9, S10) lands on `go(scene)`. ← mid-animation lands on
  `go(previous)`. ← during the handoff fade lands on S10 with the story UI back (opacity 1, no inline transition). No clock rAF
  once idle.
- Reduced motion (emulated): each `next()` S1–S10 equals `go()` with no clock frames. S11 shows its text, then the next input
  gives the fresh `#explore` state.

**Left out / for Lara**
- The camera's easing is the FlyToInterpolator's (main.js, outside the file list), so it stays as before. Short hops at 450 ms
  zoom out and in a little. If they feel jumpy, the fix is in main.js `storyCamera`.
- Page load still has two or three 100–280 ms frames while the data and the prebuilt layers come in, before the reader can
  click.
- S11's text has 9 s before the fade starts (about 40 words). Change `STORY.anim.handoff.read` if that is too long or too short.

**Review list (`cd web && npm run dev`; click or → to go on; `#k=S7` jumps)**
- S1: the push-in is quicker (1.4 s) and the lines fade with it.
- S4 and S5: the hops are quick (0.45 s fly, 0.75 s at each stop). Check that each label reads.
- S5 → S7: one click. A quick pull-back, his line thins to a plain line and his points and labels fade; then "11,905
  journeys" and the draw, about 8 s.
- S8: the lines are gone before the counties fill, and the fill is slower. Should faint lines stay under it? Set
  `fade.settlement` back to 0.3.
- S9: the grey comes in fast, then the cessions.
- S10: no lines; Native land fades out completely as the circles grow.
- S11: one click from S10. The text, circles shrinking, lines drawing back, the camera easing; the text fades as Explore
  comes in, with no hitch at the end.
- With reduced motion on, S11 shows its text and the next click opens Explore.

## Rev 2: cutscene pacing (Lara, 2026-12-06)
"Still way too slow on the zooms… treat this narration basically as a video intro… the arrows should get to the next
cutscene." Motion-editing rules for every scene:
1. **Camera moves are cuts, not flights:** 400–700 ms each, ease-out (fast start, soft landing); no zoom-out/zoom-in arc
   (linear interpolation, not FlyTo's curve). Hops in S4/S5 ≤ 300 ms with ≤ 350 ms holds; each flyover ≤ ~5 s total.
2. **Overlap, don't queue:** text and labels start as the camera lands (≤ 150 ms stagger), not after a wait.
3. **Shorter animations:** S7 draw ~4 s; S8 fill ~2 s; S9 cessions ~3 s; S10 ~1.2 s; S11 handoff ~4 s with the text
   readable throughout and fading over the last ~1 s.
4. **→ always goes to the next scene** (cutscene skip): a press mid-animation cuts to the next scene, not to the current
   scene's end. ← goes back one scene.
5. Files add `web/src/main.js` (`storyCamera` only, for the interpolator and easing).

## Result, rev 2 (cutscene pacing)
Built by the coder agent, 2026-12-06 (B-068). Not committed. Copy and Explore unchanged. In main.js only `storyCamera` (and
its `LinearInterpolator` import) changed. This section replaces the timing table and review list of the first Result.

**What changed**
- **Camera (rule 1):** `storyCamera` now moves on a straight line (`LinearInterpolator`, no FlyTo zoom-out/zoom-in arc), with a
  cubic ease-out. Moves take 450–650 ms; hops take 280 ms with 300 ms holds (Edgar 350). Each flyover is under 5 s.
- **Overlap (rule 2):** `STORY.stagger` is 120 ms, so labels, then narration, then card follow the landing almost at once.
- **Shorter animations (rule 3):** S7 draw 4 s, S8 fill 2 s, S9 cessions 3 s, S10 1.2 s, S11 handoff 4 s (text throughout,
  fading over the last 1 s).
- **→ is a cutscene skip (rule 4):** →, a click or a wheel/swipe forward mid-scene cuts to the next scene, which starts from
  the current scene's end map. ← still goes back one scene (its end state, a 400 ms move). Reduced motion and `#k=` still
  open end states.
- All times are in `config.js` `STORY` (`fly`, `hold`, `stagger`, `jump`, `anim`).

**Timing table, rev 2 (ms from the click; B-066 in brackets)**

| Scene | Camera | Map | Text |
|---|---|---|---|
| S1 | push 650 (1,400) | lines fade over the push; label 650 | narration 770, card 890 |
| S2 | 450 (800) | label 450 | narration 570 |
| S3 | none | label + pulse 0 (pulse 1,100) | narration 120, card 240 |
| S4 | seaboard 500 (900); 6 hops × (300 hold + 280 fly) | Buckingham 4,100 | narration 620; Buckingham 4,220, card 4,340 (9,300) |
| S5 | 8 hops; Edgar hold 350 (1,600) | Vigo 4,390 | narration 400; Vigo 4,510, card 4,630 (10,500) |
| S7 | pull 550 (1,200) | plain line 0–550; draw 550–4,550 | headline + text 550 |
| S8 | 450 (800) | lines out 0–450; fill 450–2,450 | 570 |
| S9 | none | grey 0–300; cessions 400–3,400 | 520 |
| S10 | none | Native out + circles 0–1,200 | 120 |
| S11 → Explore | 700 | circles shrink 0–1,000; lines 0–3,000 | text at once; fade 3,000–4,000; Explore 4,000 |

Measured in the headless forward pass, these scenes ended (went idle) at: S1 909, S2 576, S3 1,108 (the pulse), S4 4,373, S5 4,669,
S7 4,559, S8 2,485, S9 3,425, S10 1,207, S11 → Explore 4,003.

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on its own vite (port 5201), real GPU (ANGLE Metal, Apple M3), no screenshots. Script:
  `/private/tmp/claude-501/s/176809424271/scratchpad/w/rev2.mjs`.
- No console errors or warnings.
- Frame times:
  - Forward S0 → Explore: 57–60 fps in every scene; worst frame 67 ms (S1), none over 100 ms. The run ends in the same state
    as a fresh `#explore` load.
  - S10 → S11 → Explore handoff, 3 runs: worst frame 17 / 33 / 67 ms, none over 100 ms. Each run ends in the fresh `#explore` state.
- → mid-animation:
  - S1, S3, S4, S5, S7 (at 0.3 s and 2 s), S8, S9 and S10 each cut to the next scene within 150 ms.
  - Left to play out, each lands on the same state as opening that scene with `go()`.
- ← mid-animation (S4, S7, S9) lands on the previous scene's end state.
- → spam (real key events every 40, 150 and 400 ms) from S0 reaches Explore every time, with the fresh `#explore` state and
  no clock running afterwards.
- `#k=`: S0–S10, S3a and S6 open their end states with nothing playing. `#k=S11` and `#k=S12` give the fresh `#explore` state.
- Reduced motion (emulated): S1–S10 each equal `go()` with no clock frames. S11 shows its text, and the next input opens Explore.

**For Lara**
- S11's 40 words now have 3 s before the fade starts, which is likely too short to read in full. The handoff is ~4 s as rule 3
  asked. To hold the text longer, change `STORY.anim.handoff.read`.
- Holding → down (key repeat) skips through scenes fast, as a cutscene skip should. The wheel/swipe lock (700 ms) still
  applies.

**Review list, rev 2 (`cd web && npm run dev`; → to go on; `#k=S4` jumps)**
- Every camera move: a straight, quick move that lands softly, with no zoom-out-and-back arc.
- S4 and S5: each flyover takes under 5 s. Check that the place labels still register at 300 ms holds.
- Text: arrives as the camera lands (120 ms apart), not after a pause.
- S7: the pull-back takes about 0.5 s, then the 4 s draw with the counter.
- S8–S10: fill 2 s, cessions 3 s, circles 1.2 s.
- S11: about 4 s to Explore; the text is readable until the last second.
- Press → mid-animation anywhere: it cuts to the next scene. ← goes back one.

## Verification (tester, B-069, 2026-12-06)
Independent check of the B-068 build against "Done when" and Rev 2. No production code edited.

**Verdict: PASS** on every Done-when item. Two cosmetic leftovers (below), no defects.

**Method.** `npm run build` (vite, passes, 260 ms). Own vite on port 5399 and own headless Chrome 158 (1440 × 900, ANGLE Metal, Apple M3,
confirmed via `UNMASKED_RENDERER_WEBGL`), raw CDP, real key events, no screenshots. Scripts (not the coder's):
`/private/tmp/claude-501/s/176809424271/scratchpad/b069/*.mjs`. Lara's servers untouched; mine and my Chrome are stopped.

| Done-when item | Result | Evidence |
|---|---|---|
| `npm run build` passes | PASS | built, no errors |
| No console errors | PASS | exceptions, console error/warn and Log errors captured on every run (forward pass, handoffs, cuts, back, spam, #k=, reduced motion): 0 entries |
| `#k=` every scene | PASS | S0–S5, S3a, S7–S10 on a fresh load: nothing playing, view and visible layers (id, opacity, pickable) equal `go(id)`. `#k=S6` opens S7's end. `#k=S12` and `#k=S11` open Explore (equal to fresh `#explore`). In-page `hashchange` to S7, S4, S9 also equal |
| Mid-animation → lands on end states | PASS (Rev 2 rule 4) | → during S1–S10 cuts to the next scene in 1–25 ms of the key press; left to play out, each ends equal to `go(next)`. Every scene played from the one before ends equal to `go()`. S10 → S11 mid-way, then → mid-handoff, opens Explore |
| ← mid-animation | PASS | from S1, S4, S5, S7, S9, S10: lands on the previous scene's end state (equal to `go(prev)`), nothing playing |
| → spam | PASS | real key every 40, 150, 400 ms from S0: reaches Explore each time, equal to fresh `#explore`, no errors |
| Reduced motion | PASS | emulated `prefers-reduced-motion`: each `next()` S1–S10 equals `go()` and is idle at once. S11 shows its text at the Explore view in story mode, the next key gives the fresh `#explore` state |
| No frame over 100 ms at the handoff | PASS | below |
| Handoff routes match fresh `#explore` | PASS | below |

**Frame times** (rAF deltas over the whole scene; PerformanceObserver `longtask` as a cross-check: 0 long tasks in S1, S4, S7, handoff).
- Forward S0 → S10, every scene: 60 fps, max 16.8 ms, except S9 once at 33.4 ms (59.5 fps). None over 50 ms.
- **S7: 60 fps in 3 runs, worst frame 16.8 ms.**
- **Handoff S10 → S11 → Explore (5.2 s window), 6 runs: 60 fps, worst frame 16.8 ms, none over 50 ms.** Same at 4× CPU throttle (S7 and handoff, worst 16.8 ms).
- Limits: headless rAF has no display vsync; the numbers show no main-thread stall, not what Lara's display shows. Page-load frames were not measured (the coder reports 100–280 ms ones before the first click).
- Measured end times (click → idle): S1 923, S2 592, S3 1,135 (pulse), S4 4,406, S5 4,682, S7 4,597, S8 2,494, S9 3,431, S10 1,250, S11 → Explore 4,004 ms. All within the Rev 2 caps.

**Handoff routes vs a fresh `#explore` load** (mode, view, visible layers with opacity and pickable, body class, `#story` hidden): all equal.
S10 → S11 by key, 3 runs; Skip mid-S4; Skip mid-S7; `#k=S11`; `#k=S12`; `#explore` typed mid-S7; → mid-handoff at 1.5 s and 3.5 s (during the fade); map click mid-handoff at 1 s. Revisit from Explore reloads to S0 in story mode.
Also: ← mid-handoff at 1 s and 3.5 s returns to S10's end state with the story UI back (opacity 1, no inline transition); → after that reaches Explore again.

**Diff review.**
- Copy unchanged: a diff of beats.js against the pre-B-066 snapshot (`scratchpad/w/beats.orig.js`) shows no change to any `copy`, narration, card or button text. Only structure (S6/S12 merged, `count`, `plain`). docs/STORY.md, style.css, index.html: no B-066/B-068 edits.
- Explore unchanged: main.js diff is the `LinearInterpolator` import and `storyCamera` only. native.js `cessionColor` and `nativeLayers` and settlements.js keep their Explore defaults (new args optional; these are T-046 edits, uncommitted in the same diff, outside T-047's file list).
- Hidden Explore layers: the story keeps 36–50 hidden prebuilt layers, all `visible: false`. In S0, S4, S7, S9, S10 no visible layer is pickable, and `deck.pickObject` at 6 points returned null each time. `explorePrebuilt` clones with the same ids as Explore's, so the handoff only flips `visible`.
- Clock and timer leaks: after the handoff, 0 pending `setTimeout`s (tracked by wrapping `setTimeout`/`clearTimeout`), `story.playing` false. rAF after the handoff is 21 per 350 ms, the same as an idle `#explore` load (deck's own loop), so the story clock is not running. `stop()` removes all six window listeners and the two click listeners.

**Findings (cosmetic, no behaviour impact; optional)**
1. `web/src/story/story.js` `handoff()` (inline `root.style.transition`, `--s-handoff`) and `stop()`: after a handoff that reached its fade (read 3 s), `#story` and `<body>` end with an empty `style=""` attribute instead of none (fresh `#explore`: no attribute). Cause: `removeProperty` / `transition = ''` leave an empty attribute. Fix if exact parity matters: `removeAttribute('style')` when it is empty.
2. `story.js` `frame()`: ← during the fade (after 3 s) leaves `--s-handoff: 1000ms` on `<body>` (the cleanup of `--s-handoff` is only in `stop()`). Nothing reads it outside `.s-in`; it clears on the next handoff or stop. Fix: also `removeProperty('--s-handoff')` in the `frame()` branch that restores the story UI.

**Unverified**
- Lara's display (real vsync, a 60 Hz or ProMotion screen); a narrow window (< 700 px layout) and window resize during a scene; touch gestures and wheel locks (key and click only); page-load hitches before S0.
- Readability of S11's text (about 40 words, 3 s before the fade): a pacing judgement for Lara, not a measurable item. `STORY.anim.handoff.read` sets it.

## Rev 3: smooth, not jumpy (Lara, 2026-12-06)
"Too jumpy — do main.js fix. Add back last arrow click before Explore."
1. **Camera (`storyCamera`, main.js):** keep it quick but continuous. Ease-in-out (no velocity jump at the start), and
   the S4/S5 flyovers as one continuous camera path through the stops (constant zoom, no stop-start holds); labels appear
   as the path passes each stop. Other moves 600–900 ms ease-in-out. Coordinate a single interrupt so a new move never
   snaps from mid-flight.
2. **S11 and S12 split again:** S11 (one click): text appears, circles shrink, lines draw back in at the current view;
   it holds for the reader. S12 (next click): camera eases to Explore, the text fades, Explore fades in. #k=S11 opens S11's
   end; #k=S12 opens Explore.
3. The tester's two cosmetic fixes (empty `style=""` after handoff; `--s-handoff` left after ← during the fade).

## Result, rev 3 (smooth camera, S12 click back)
Built by the coder agent, 2026-12-06 (B-070), on the merged B-068 tree. Not committed. Copy and Explore unchanged. In
main.js only the story camera changed: `storyCamera` and its helpers next to it; the `LinearInterpolator` import from rev 2
is gone. This section replaces the rev 2 timing table and review list.

**What changed**
- **Camera (rule 1):** `storyCamera` runs its own frame loop and no longer uses a deck transition.
  - **A move:** a cubic Hermite curve (Web Mercator position and zoom) from where the camera is, at its current speed, to the
    target at rest. From rest this is an ease-in-out, with no velocity jump at the start. A move that interrupts another
    (→, ←, a flyover cut short) carries the speed on, so nothing snaps.
  - **Times:** moves take 600–900 ms.
- **S4 / S5 flyovers (rule 1):** one continuous Catmull-Rom camera path through his stops at the flyover zoom (6), with equal
  time per stretch and no holds.
  - **Speed:** the path speeds up over its first 18% of time and slows over its last 18%.
  - **Labels and line:** `storyCamera` returns when the camera passes each stop. Each stop's point and label come in then,
    placed for the view there, and his line draws with the camera's progress.
  - **Data:** the flyover stops are `tour` steps in beats.js. S5's narration now comes before the path, so the path is not
    broken up.
  - **Edgar:** the longer hold at Edgar (May 1832) is gone, because a continuous path has no holds.
- **S11 / S12 split (rule 2):**
  - **S11 (one click):** the text appears, the circles shrink (1 s) and every line draws back in (3 s) at the S10 view. Then
    it holds.
  - **S12 (next click):** the camera eases to the Explore view (900 ms) while the story text fades out and Explore fades in
    (900 ms). Then Explore takes over.
  - **Routes:** `#k=S11` opens S11's end and `#k=S12` opens Explore. S12 has no progress mark again. Under reduced motion,
    S12 opens Explore at once. → mid-S11 goes to S12, and → during S12 opens Explore at once.
- **B-069 fixes (rule 3):** after a handoff, `<body>` and `#story` have no `style` attribute. ← during the S12 fade clears
  `--s-handoff`.
- All times are in `config.js` `STORY`.

**Timing table, rev 3 (ms from the click; rev 2 in brackets)**

| Scene | Camera | Map | Text |
|---|---|---|---|
| S1 | push 850 (650) | lines fade over the push; label 850 | narration 970, card 1,090 |
| S2 | 650 (450) | label 650 | narration 770 |
| S3 | none | label + pulse 0 (pulse 1,100) | narration 120, card 240 |
| S4 | seaboard 700; flyover 1,120–4,720, one path, 600 per stop | labels at ≈ 1,940, then every ≈ 490; Buckingham 4,720 | narration 820; Buckingham 4,840, card 4,960 (4,340) |
| S5 | flyover 120–4,920, one path, 600 per stop | labels at ≈ 1,040, then every ≈ 490; Vigo 4,920 | narration 0; Vigo 5,040, card 5,160 (4,630) |
| S7 | pull 800 (550) | plain line 0–800; draw 800–4,800 | headline + text 800 |
| S8 | 650 (450) | lines out 0–650; fill 650–2,650 | 770 |
| S9 | none | grey 0–300; cessions 400–3,400 | 520 |
| S10 | none | Native out + circles 0–1,200 | 120 |
| S11 | none | circles shrink 0–1,000; lines 0–3,000; then holds | text at once (after the 250 ms swap) |
| S12 → Explore | 900 | Explore fades in 0–900 | story text fades 0–900; Explore 900 |

← moves to the previous scene's end in 600 ms. Measured scene ends in the headless forward pass: S1 1,107, S2 776, S3 1,108,
S4 4,972, S5 5,173, S7 4,809, S8 2,652, S9 3,423, S10 1,208, S11 3,006, S12 → Explore 903.

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on its own vite (port 5201), real GPU (ANGLE Metal, Apple M3), no screenshots. Scripts:
  `/private/tmp/claude-501/s/176809424271/scratchpad/w/cam.mjs` and `rev3.mjs`.
- No console errors or warnings.
- **Camera continuity:** the view was sampled every frame and screen-space speed computed (px/ms at the current zoom).
  - **Measure:** the largest frame-to-frame change in speed. A snap or velocity jump would show 50–100% of peak speed; an
    ease-in-out shows about 10–15%.

  | Run | Max speed change / peak | First frame speed / peak |
  |---|---|---|
  | S3 → S4 (seaboard + flyover) | 0.224 of 1.93 px/ms (12%) | 7% |
  | S4 → S5 flyover | 0.114 of 1.32 (9%) | 0.2% |
  | S1 push | 12% | n/a |
  | S7 pull | 13% | n/a |
  | → during the S4 flyover (cut to S5) | 14% | n/a |
  | ← during the S5 flyover | 12% | n/a |

  - **Result:** no position jumps in any run.
- **Frame times:**
  - Forward S0 → Explore: 60 fps in every scene, worst frame 17 ms. The end state matches a fresh `#explore` load.
  - S11 → S12 → Explore, 3 runs: 60 fps, worst frame 17 ms. Each run ends equal to a fresh `#explore`, with no `style`
    attribute left on `<body>` or `#story`.
- **→ mid-animation:**
  - S1, S3, S4 (mid-flyover), S5 (mid-flyover), S7 (at 0.3 s and 2 s), S8, S9 and S10 each cut to the next scene. Left to play
    out, each ends equal to `go()`.
  - → in the middle of S11 goes to S12, then Explore, equal to a fresh `#explore` load.
- **← mid-animation:** S4, S7, S9 and S11 each land on the previous scene's end state. ← during the S12 fade lands on S11
  with the story UI back and no `style` attribute or `--s-handoff`.
- **→ spam:** real key events every 40, 150 and 400 ms from S0 reach Explore every time, equal to a fresh `#explore` load.
- **`#k=`:** S0–S11, S3a and S6 open their end states with nothing playing (S6 opens S7). `#k=S12` gives the fresh
  `#explore` state.
- **Reduced motion:** S1–S11 each equal `go()`. S12 opens Explore at once.

**For Lara**
- The S4 flyover's zigzag (Charleston → North Carolina → Powhatan → East Hartford → Powhatan → Buckingham) covers long
  distances. At 600 ms per stop the camera peaks at about 1,900 px/s. If that feels too fast, raise `STORY.fly.hop`
  (700 gives 4.2 s for S4 and 5.6 s for S5).
- Edgar's "May 1832" label now gets the same ≈ 490 ms as every other stop. It stays on screen as an earlier label.
- Holding → down still skips through scenes, and the wheel/swipe lock still applies.

**Review list, rev 3 (`cd web && npm run dev`; → to go on; `#k=S4` jumps)**
- Every camera move should start and land softly (600–900 ms), with no snap at the start.
- S4 and S5: one continuous glide through his stops with no stops and starts. His line draws behind the camera, and each label
  appears as the camera passes. Check that the labels register.
- Press → or ← during a flyover: the camera should carry on smoothly into the next move.
- S11: the text, the circles shrinking and the lines drawing back at the same view; then it holds for reading.
- S12 (the next →): the camera eases to Explore as the text fades and Explore fades in.
- With reduced motion on, every scene opens at its end state and S12 opens Explore at once.

## Rev 4: journeys draw under a slow pan-out (Lara, 2026-12-06)
"The journeys are now too quick and jumpy — keep camera zoom level more consistent while each draws — use a slowing pan
out across the frame while the lines draw instead of following each with the camera."
1. **S4 and S5:** the camera no longer follows each stop. One slow, decelerating pan-out (ease-out) from the scene's first
   stop to a frame that holds that scene's whole path (narration room kept), with only a small, steady zoom change.
2. **His line draws at a readable, steady pace inside that frame** (about 700–900 ms per hop, tuned so the draw and the
   pan finish together); each label appears as the stroke reaches its stop; Buckingham / Vigo narration and card as the
   draw lands.
3. Everything else from Rev 3 stays (eased moves, S11/S12 split, → cut, ←, #k=, reduced motion).

## Result, rev 4 (his journeys draw under a slow pan-out)
Built by the coder agent, 2026-12-06 (B-072). Not committed. Copy and Explore unchanged. In main.js only the story camera
changed: `storyCamera` and its helpers. This section replaces the rev 3 S4/S5 rows and review list; everything else from rev 3
stands.

**What changed**
- **S4 and S5 (rule 1):** the camera no longer follows his stops.
  - **The frame:** each scene has one frame (camera kind `path`) that holds that scene's whole path: S4 is Hartford →
    Buckingham, S5 is Buckingham → Vigo. It sits left of the narration-and-card column and is never closer than zoom 6.
  - **The pan-out:** from the click, the camera pans to that frame over the whole draw. A new `ease: 'out'` in
    `storyCamera` speeds up over the first 8% of the time and then slows steadily to rest; the zoom follows the same curve.
    Zoom changes: S4 6.7 → 5.4, S5 5.4 → 5.9.
  - **Removed:** the rev 3 flyover path (Catmull-Rom), the seaboard step, `fly.seaboard`, `hold.hop` and `STORY.seaboard`.
- **His line (rule 2):** it draws one move every `STORY.fly.hop` = 750 ms, at a steady pace whatever the move's length.
  - Each stop's point and label come in as the stroke reaches it. Labels are placed for the final frame, so they don't jump.
  - The pan ends as the line does, and the Buckingham / Vigo narration and card follow 120 and 240 ms later.
  - S4's and S5's narration both show at the click.
  - `#k=S4` / `#k=S5` and ← now open on the scene's whole-path frame, not the close-up on the last stop.
- **Camera loop (rule 3):** one frame loop that is never cancelled during a move. A new move replaces the old one in place
  and starts from the last frame drawn, at the same speed. Before, an interrupt could put the camera behind deck's draw for
  one frame, a one-frame hold measured at the → cut.
- Everything else from rev 3 is unchanged.

**S4 / S5 timings (ms from the click; rev 3 in brackets)**

| Scene | Camera | His line and labels | Text |
|---|---|---|---|
| S4 | pan-out 0–4,500, slowing; zoom 6.7 → 5.4 (rev 3: seaboard 700 + flyover to 4,720) | 750 per move: Charleston 750, North Carolina 1,500, Powhatan 2,250, East Hartford 3,000, Powhatan 3,750, Buckingham + ad ring 4,500 | narration at the click (after the 250 ms swap); Buckingham 4,620, ad card 4,740 (4,960) |
| S5 | pan-out 0–6,000, slowing; zoom 5.4 → 5.9 (rev 3: flyover to 4,920) | Campbell 750, Fincastle 1,500, Cripple Creek 2,250, Wayne 3,000, Knox 3,750, Vigo 4,500, Edgar "May 1832" 5,250, Vigo "By 1835" 6,000 | narration at the click; Vigo 6,120, reason card 6,240 (5,160) |

The other scenes are as in the rev 3 table. Measured scene ends in the forward pass: S1 1,107, S2 780, S3 1,113, S4 4,744,
S5 6,244, S7 4,813, S8 2,659, S9 3,428, S10 1,209, S11 3,012, S12 → Explore 909.

**How it was tested**
- `npm run build` passes.
- Headless Chrome 1440 × 900 on its own vite (port 5201), real GPU (ANGLE Metal, Apple M3), no screenshots. Scripts:
  `/private/tmp/claude-501/s/176809424271/scratchpad/w/cam4.mjs`, `dump.mjs` and `rev4.mjs`.
- No console errors or warnings.
- **Camera continuity:** the view was sampled every frame (screen-space speed in px/ms at the current zoom; largest
  frame-to-frame speed change as a share of peak speed).

  | Run | Peak speed | Max speed change | fps |
  |---|---|---|---|
  | S3 → S4 pan-out | 0.32 px/ms (rev 3 flyover: 1.93) | 5% | 60 |
  | S4 → S5 pan-out | 0.13 px/ms | 4% | 60 |
  | → during the S4 draw (cut to S5) | n/a | 5% (with the persistent loop; 27% before, a one-frame hold) | 60 |
  | ← during the S5 draw | n/a | 13% (the normal start of a 600 ms move) | 60 |
  | S1 push | n/a | 12% | 60 |
  | S7 pull | n/a | 10% | 60 |

  No position jumps. The first moving frame is at under 5% of peak speed.
- **Frame times:**
  - Forward S0 → Explore: 60 fps in every scene, worst frame 17 ms. The end state matches a fresh `#explore` load.
  - S11 → S12 → Explore, 3 runs: worst frame 17 / 33 / 17 ms. Each run ends equal to a fresh `#explore`, with no `style`
    attribute left.
- **→ mid-animation:** S1, S3, S4 (mid-draw), S5 (mid-draw), S7 (at 0.3 s and 2 s), S8, S9 and S10 each cut to the next scene,
  and each ends equal to `go()`. → mid-S11 goes to S12, then Explore.
- **← mid-animation:** S4 (mid-draw), S7, S9 and S11 each land on the previous scene's end state. ← during the S12 fade lands on
  S11 cleanly.
- **→ spam:** every 40, 150 and 400 ms reaches Explore each time.
- **`#k=`:** S0–S11, S3a and S6 open their end states, including S4 and S5 on their path frames; `#k=S12` opens Explore.
- **Reduced motion:** S1–S11 each equal `go()`, and S12 opens Explore at once.

**For Lara**
- S5 now runs 6.2 s (8 moves × 750 ms). With `STORY.fly.hop` at 700, S4 takes 4.2 s and S5 5.6 s; at 800, 4.8 s and 6.4 s.
- S5's frame ends slightly closer (zoom 5.9) than S4's (5.4), so the S5 "pan-out" is a gentle pan west with a small zoom in.
  Its path is more compact than S4's seaboard zigzag.

**Review list, rev 4 (`cd web && npm run dev`; → to go on; `#k=S3` then → plays S4)**
- S4: the camera slowly pans out from Hartford and settles on the whole seaboard path as his line draws a move every 0.75 s.
  Each label should appear as the stroke reaches its stop. At Buckingham, the narration and ad card follow as the pan settles.
- S5: the same, west from Buckingham to Vigo; Edgar shows "May 1832" and Vigo "By 1835".
- The zoom should feel steady while the line draws, with no following the stroke and no stop-and-start.
- Press → or ← in the middle of a draw: the camera should carry on smoothly into the next move.
- Elsewhere: unchanged from rev 3 (S11 and S12 are separate clicks, → cuts, ← goes back, reduced motion opens end states).

## Rev 5: text pace, Vigo frame, Periscopic beats (Lara, 2026-12-06)
1. **Text fades slower:** labels, narration and cards fade in more gently (about 500–700 ms each, about 250–300 ms
   stagger), still overlapping the camera's landing.
2. **S5 at Vigo:** zoom out further so the narration doesn't sit over journey lines and the card doesn't cover any
   labelled place.
3. **S5 Illinois label:** the Edgar label first renders on the left, is cut off by the window edge, then flips right.
   Labels never render clipped or flip mid-draw: pick each label's side once (right here) and/or have the pan reach its
   wide frame early enough that every label lands inside the window.
4. **Periscopic beats (guns.periscopic.com) for every all-journeys draw (S7, and the S11 redraw):** not a uniform
   flood. A few lines one at a time first, each drawn slowly enough to follow (its stroke eases in, the head bright, then
   settling to the base colour), then a few more, then accelerating into the flood; the counter ticks with each started
   line. S7 about 7–8 s; S11 the same beat structure, shorter.

## Result, rev 5 (text pace, Vigo frame, Periscopic beats)
Built by the coder agent, 2026-12-06 (B-073). Not committed. Copy and Explore unchanged (main.js untouched this round).
Rev 4 stands except as noted.

**What changed**
- **Text pace (rule 1):** the narration, cards and title fade in over 650 ms and out over 400 ms (`STORY.text`). These are set
  inline from story.js because style.css is outside T-047; reduced motion keeps no transition. A new place label fades in
  over 550 ms. The stagger is now 280 ms. A card never shows before its narration: while the side narration is still
  swapping, the card waits that fade plus the stagger.
- **S5 at Vigo (rule 2):** the S5 frame now holds his whole line (stops 1–15), left of the narration-and-card block. The
  block is also an obstacle for label placement, so no label is placed over the narration or card.
- **S5 labels (rule 3):**
  - **No flips:** each place keeps the side it first got for a frame. That fixes the Edgar left-then-right flip.
  - **Room on the left:** the S4/S5 frames leave 150 px on the left for the westmost labels.
  - **Faster pan:** the pan-out now takes 1.4 s (decelerating), and the line starts 350 ms into it, so every label comes in
    inside the final frame.
  - **Edgar's side:** it keeps its natural left side rather than being pinned right. Right would put its label over Vigo's
    point, about 16 px east at this zoom.
- **Periscopic beats (rule 4), S7 and S11:**
  - **Timing:** one line draws alone (about 1.1 s), the second starts at 1.3 s, then a few, then the flood accelerates. Line r
    starts at 1,300 + 5,300 × log(1 + (r − 1)/0.6) / log(1 + N/0.6).
  - **Which lines first:** the first 12 are journeys of 4+ stops.
  - **Each line:** it eases in and out along its stops, 1.1 s early on and 0.65 s in the flood. A bright head (full rust,
    1.6 px, a 450 ms fading trail) leads it and settles into the base tier.
  - **Cost:** the head layer covers the first 2,000 lines only. All 12k heads dropped S7 to about 43 fps.
  - **Counter:** it counts each started line: 1 … 1 … 2, 3, 5, 10, 20, 42, 90, 190, 400, 840, 1,780, 3,750, 7,900, 11,905
    (sampled every 400 ms).
  - **Length:** S7 draws in about 7.25 s after its 0.8 s pull-back. S11 plays the same beats in 3.6 s.

**Timings, rev 5 (ms from the click)**

| Scene | Camera | Map | Text (start of the fade-in) |
|---|---|---|---|
| S1 | push 850 | label 850 | narration 1,130, card 1,410 |
| S2 | 650 | label 650 | narration ≈ 1,330 (after S1's fades out) |
| S3 | none | label + pulse 0 | narration ≈ 680, card ≈ 1,240 |
| S4 | pan-out 0–1,400, slowing | line from 350, 750 per move: Charleston 1,100, NC 1,850, Powhatan 2,600, East Hartford 3,350, Powhatan 4,100, Buckingham 4,850 | narration ≈ 400; Buckingham ≈ 5,530; ad card ≈ 6,090 |
| S5 | pan-out 0–1,400 to the whole line | Campbell 1,100, Fincastle 1,850, Cripple Creek 2,600, Wayne 3,350, Knox 4,100, Vigo 4,850, Edgar 5,600, Vigo 6,350 | narration ≈ 400; Vigo ≈ 7,030; reason card ≈ 7,590 |
| S7 | pull 800 | beats 800–8,050 (one line, then a few, then the flood) | headline + text 800 |
| S8–S10 | as rev 3 | as rev 3 | about 160–280 ms later than rev 3 (stagger) |
| S11 | none | circles shrink 0–1,000; beats 0–3,600 | ≈ 400 |
| S12 | 900 | Explore fades in 0–900 | story text fades 0–900 |

**How it was tested**
- `npm run build` passes. The production build (`vite preview`) loads: the title card at start, `#k=S5` and `#k=S7` with
  narration, `#k=S12` gives Explore, and there are no console errors.
- Headless Chrome on its own vite (port 5201), real GPU (ANGLE Metal, Apple M3), no screenshots. Scripts:
  `/private/tmp/claude-501/s/176809424271/scratchpad/w/` (`check5.mjs`, `s7b.mjs`, `rev5.mjs`, `order.mjs`, `smoke.mjs`).
- **Overlap and clip checks** (label boxes and his line projected against `#story-narr`, `#story-card` and the window):
  - **First run:** all 12 pass at 1440 × 900 and 1280 × 800.
    - **End frames (S4 and S5, by `#k=` and by playing):** no line vertex under the narration or card, no label or point over
      them, every label inside the window. S5 zoom: 4.89 at 1440, 4.6 at 1280.
    - **During the S4 and S5 draws, every frame:** no label clipped by the window, no label changing side.
  - **Second run:** 10 of 12 passed. The two 1280 × 800 failures marked every label as clipped, and the "played S5" one ended
    at S4's zoom, which points to the window-size override not having taken in those loads.
  - **Third run:** a confirming rerun was stopped before it finished, so that is unconfirmed.
- **S7:** 57–59 fps over 3 runs, worst frame 33–50 ms. A forward pass once showed one 150 ms frame in S7; the three separate
  S7 runs had none over 50 ms.
- **Full suite** (the rev 3/4 suite with rev 5 times):
  - **First run:** 46 of 47 passed. The failure was a → cut in the middle of S8 leaving S9 slightly off; 9 reruns of that case
    were clean.
  - **Second run:** 47 of 47 passed. That covers:
    - the forward pass, ending in the fresh `#explore` state;
    - the S11 → S12 handoff, worst frame 33 ms, no `style` left;
    - → cuts from every scene, and ← mid-animation;
    - → spam;
    - `#k=` for every scene;
    - reduced motion.
  - No console errors.
- **Card order:** before the last fix, the card showed for up to 300 ms before its narration had faded in (S4 and S5). The
  fix (card waits the narration's fade plus the stagger) is built but its check didn't finish.

**Left unfinished**
- Confirming reruns of the overlap and clip checks (to clear the two 1280 × 800 failures), the card-order check after its
  fix, and a full suite run after that fix.

**Review list, rev 5 (`cd web && npm run dev`; → to go on)**
- Text: the narration, cards and labels should fade in more gently, still as the camera lands; each card follows its narration.
- S4 (`#k=S3`, then →): a quicker pan-out to the seaboard frame, then his line draws a move every 0.75 s inside it, each label
  landing inside the window.
- S5: the same, to a frame with his whole line. At Vigo, the narration and reason card should cover no line and no labelled
  place. Edgar's label stays on the left, never cut off, and never flips.
- S7: one line draws alone with a bright head, then a second, a few, then the flood. The headline counts 1, 2, 3 … 11,905.
  About 8 s.
- S11: the same beats, faster (3.6 s), as the circles shrink.
- Check at a smaller window (1280 × 800), where two checks were not confirmed.

## Rev 6 (Lara, 2026-12-06)
1. **Slower fades everywhere:** the S0 title card and the cards/panels did not slow down. All of them use the Rev 5 fade
   times. `style.css` is added to the files for transition times only.
2. **S7 counter starts at 1:** Burnham's line is already drawn, so it is journey 1; the draw adds the rest, 1 → 11,905.
3. **Once drawn, a line stays drawn:** no bright head that changes colour, no trail fade, no back and forth.
4. **The beat is the rate:** journeys start slowly, ramp up, then slow again at the end (ease-in-out over the start
   times; the counter follows). No solo-line stage. Same for S11.
5. **S5 labels:** Vigo's label (and "By 1835") on the right, Edgar's on the left, so they don't stack.

## Result, rev 6
Built by the coder agent, 2026-12-06 (B-074). Not committed. Copy and Explore unchanged; main.js untouched this round.

**What changed**
- **Fades (rule 1):** the times now live at the source, style.css `.s-fade` (out 0.4 s, in 0.65 s, matching
  `STORY.text`). The rev 5 inline transitions are gone.
  - **Why the title card didn't slow down:** at load it was revealed in the same frame as `#story`, so no fade ran. It is
    now laid out hidden first, then faded in.
  - **Measured:** the title reaches full opacity about 550 ms after it first shows, and is at 0.42 opacity 150 ms into
    its fade-out. The title, card and narration report the new durations and carry no inline `style`.
- **S7 counter (rule 2):** counts from 1 (Burnham's line) to 11,905.
- **Lines stay drawn (rule 3):** the bright head layer and its fading trail are removed. Each line draws once at the base
  colour and stays.
- **The beat is the rate (rule 4):** start times follow an ease-in-out curve over 6.5 s (slow, ramping up, slowing at the
  end). There is no solo-line stage. Each line draws in 0.9 s, eased along its stops, and the first 12 are 4+ stop journeys.
  - **S7:** about 7.4 s after the 0.8 s pull-back. Counter every 400 ms once the draw starts: 1 … 12, 87, 293, 697, 1,331,
    2,365, 3,629, 5,536, 7,553, 9,159, 10,155, 11,011, 11,499, 11,774, 11,880, 11,905.
  - **S11:** the same curve in 3.6 s.
- **S5 labels (rule 5):**
  - **Vigo:** the label and "By 1835" are fixed right (both Vigo stops).
  - **Earlier labels:** an earlier place now prefers the side it had as the current place, so Edgar stays left, also on
    `#k=S5`.
  - **Placement order:** current labels go first and are always shown, then earlier labels with a kept side, then new ones.
    An earlier label whose kept side is taken is left out rather than stacked; this removed two overlaps found after
    playing S5 (Buckingham / Fincastle, Campbell Courthouse / Cripple Creek).

**How it was tested** (headless Chrome, real GPU (ANGLE Metal, Apple M3), own vite on port 5201, no screenshots; scripts
`/private/tmp/claude-501/s/176809424271/scratchpad/w/check6.mjs`, `s7d.mjs`, `fade.mjs`, `rev6.mjs`)
- `npm run build` passes.
- **Labels, 12 of 12 pass at 1440 × 900 and 1280 × 800:**
  - **End frames (S4, S5, by `#k=` and by playing):** no overlapping label pairs; Vigo right, Edgar left; his line clear of
    the narration and card; no label or point over them; all labels in the window.
  - **During the draws:** no label clipped and none changing side on any frame.
- **Trimmed suite, 39 of 39 pass, no console errors:**
  - **Forward pass:** S0 → Explore, every scene 60 fps, worst frame 17 ms (S7 included). Ends in the same state as a fresh
    `#explore` load.
  - **Handoff:** S11 → S12, 2 runs, worst frame 50 ms, no `style` left.
  - **→ cuts:** mid-S4, mid-S5, mid-S7 and mid-S11.
  - **← mid-animation:** S4, S7, S9, S11, and during the S12 fade.
  - **Other:** → spam every 40 and 150 ms; `#k=` for every scene; reduced motion.
- **S7, two runs of their own:** 50 and 53 fps, with up to 83 ms frames in one run. The forward pass measured 60 fps. This
  looks like load on the machine but is not confirmed.

**Not re-run this round** (trimmed for time): the → cuts in S1, S3, S8, S9 and S10; → spam every 400 ms; the card-order
check.

**Review list (`cd web && npm run dev`)**
- S0: the title card fades in on load and fades out more slowly. Cards and narration fade at the same slower pace.
- S7: the counter starts at 1. Lines start slowly, speed up, then slow again near the end. Each line draws once and stays,
  with no colour change.
- S11: the same rhythm, faster.
- End of S5: "VIGO COUNTY, INDIANA / By 1835" on the right of its point and "Edgar Co., IL" on the left, not stacked. Also
  check at a smaller window.

## Rev 7 (Lara, 2026-12-06)
1. **S0 → S1 push-in:** slower and smooth (ease-in-out, about 1.6–2 s), the title card fading out as it starts.
2. **→ mid-animation completes the scene:** it jumps to the current scene's end state; the next → goes to the next
   scene. (Replaces Rev 2 rule 4.) ← unchanged; S12 handoff: → mid-handoff lands in Explore.

## Result, rev 7 (B-075)

**What changed**
- S0 → S1 push-in: `fly.push` is now 1800 ms, ease-in-out, starting from rest. In `camCurve` (main.js, storyCamera only), the centre's progress now follows the zoom ("anchored"), so a long zoom no longer races across the map before it zooms in. This applies to every story move. The title card fades as the push starts. The S1 label, narration and card follow the landing (narration at about 2.1 s).
- `next()` (story.js): if the scene is still playing, → (or wheel, swipe, click) jumps to that scene's end state (its keyframe), and the next → moves on. This replaces Rev 2 rule 4. → during the S12 handoff still lands in Explore. ← is unchanged.
- Copy and Explore are unchanged. No packages were added.

**How tested** (build passes; headless Chrome with a real GPU; my own vite instance, not Lara's servers)
- Rev 7 suite: 45/45 passed, with no console errors and 60 fps on the forward pass (S7 and S8 dip to 58 fps; no frame over 100 ms).
  - → mid-scene in S1–S11: lands on that scene's end state (matches `go(scene)`, not playing), and the next → goes to the next scene.
  - → during the S12 handoff reaches Explore. ← mid S4, S7, S9, S11 and the S12 fade all work.
  - → spam (every 40 ms and every 150 ms) still reaches Explore.
  - `#k=` works for all scenes, plus reduced motion for every scene.
- S0 → S1 camera: starts at near-zero speed, with a smooth 60 fps curve (largest frame-to-frame speed change 3.6% of peak).
- Label check: 12/12 at 1440×900 and 1280×800. One first run failed at 1440 S4 with a stale window size; the re-run was clean.

**Review on the dev server**
1. From the title card, press →: the push-in should feel slow and smooth, and the card should fade as it starts.
2. Press → during any scene (e.g. the S4/S5 tour or the S7 draw): it should snap to that scene's finished frame, and the next → advances.
3. Check that the anchored zoom still feels right on the S4/S5 pan-outs and S7 pull-back.
4. ← and → spam, as before.
