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
