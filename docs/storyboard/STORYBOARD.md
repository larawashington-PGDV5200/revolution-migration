# Storyboard (draft, 2026-12-02)

Still frames for the beats in `docs/STORY.md`. The live, editable copy is the Claude doc
[Revolution Migration — Storyboard](https://claude.ai/artifact/KmxL1mgHfU4opshMBAANgZ) (comment and edit there).
This file is a snapshot of it. Still frames: `frames/*.png`, drawn from the real exported data by
`render_frames.py` (run `.venv/bin/python docs/storyboard/render_frames.py` from the repo root). Counts come from `web/data/story_stats.json` (V01, T-024a), not from the STORY.md draft.

Layer key: state borders · applied-from dots (`applied.json`) · journey lines, rust, darker = more stops
(`journeys_county.json`) · ad circles, filled = in-state, ring = out-of-state (`ads.json`) · county endpoint circles (T-024).

| # | Heading | Text (draft) | On the map | Fades / changes | Data (file · n) |
|---|---|---|---|---|---|
| 0 | Where did the soldiers of the Revolution go? | Scroll to follow them. | State borders only, flat, 1840 outlines. | — | `borders.topojson` |
| 1 | 175,000–250,000 | Served as Continental soldiers or militia, 1775–1783; men counted twice. **Verify.** | Big number over the map. | Borders dim to ~20%. | Estimate, cited |
| 2 | 78,745 files survive | 36,105 veterans' · 25,599 widows' · 11,145 rejected · 3,227 bounty only · 2,669 other. | Unit bar by type. No map layer. | Big number leaves. | `story_stats.files` |
| 3 | Most said where they lived | Most claimants named their town or county. | 42,289 applied-from dots; veteran 26,637 / widow 15,652 tints. | Unit bar shrinks into dots. | `applied.json` |
| 4 | Some said where he was born | Lines run from home back to birthplace. | 6,185 dots stay; lines grow to birthplace. | Dots without birthplace ~10%. | `applied.has_born`, `journeys_county` |
| 5 | Some told every move | Counter 2 → 3 → 4 → 5+. | Journeys redraw by stop index: 5,590 → 1,640 → 442 → 153. | Dots fade out; shorter journeys dim. | `journeys_county` · 7,825 / 18,696 stops |
| 5a | Land for sale | Ads mostly local, some for KY, NY, ME. | Out-of-state rings (1,660) bright; in-state (5,303) fainter. | Journeys ~30%. | `ads.json` · 6,963 runs |
| 6.1–6.4 | Why did they move? | One quote per theme. | Theme's journeys lit + quote card. | Ads leave; others ~10%. | `reasons_index` · 1,630 statements, 278 located |
| 7 | The more they moved, the harder it was to prove | 13% (1 place) → 25% (5+) rejected. **Verify.** | Journeys coloured successful / rejected; small bar in card. | Theme highlight clears. | `rejection_by_places` · 31,921 files |
| 8 | What a pension was worth | Median $80/yr; most common $96. Bounty land in acres. **Verify.** | 3–4 example cards. Map dimmed. | Journeys ~10%. | `veterans/*.json` · 1,730 rates, 3,068 acres |
| 9 | Explore | Featured veterans or click a county. | T-024 map. | Map becomes interactive. | All |

Coverage gaps, changes from the STORY.md draft and open questions: see the doc.
