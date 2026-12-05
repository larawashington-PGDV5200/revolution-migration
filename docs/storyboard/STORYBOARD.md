# Storyboard v3 (draft, 2026-12-03): superseded 2026-12-04

**Superseded by `docs/STORY.md` v4 (the script) and the live story mode in `web/` (T-043).** The frames below are kept as a record of v3; they predate the current UI (one line colour, no towns, log-class settlement scale, cessions darkening with time). Review the story on the dev server, not here.

Still frames for the 9 beats in `docs/STORY.md` (Gurdin Burnham opening). Frames: `frames/*.png`, drawn from the
exported web data and Burnham's crops by `render_frames.py` (run `.venv/bin/python docs/storyboard/render_frames.py`
from the repo root). Rough stills to agree on what each screen shows, not the final design.
The v2 frames, script and the Claude doc snapshot are in git history (before 2026-12-03).

Layer order, bottom to top: county density · Native land ceded · state lines · journeys · towns · reserves · Burnham's line.
Burnham's stops are drawn at county centres (snapped); the camera follows his line as it draws.

| # | Frame | Heading | On the map | Card | Data |
|---|---|---|---|---|---|
| 1 | `f01-born` | Born in East Hartford, 1756 | close on Hartford Co., CT; one point | p. 6 crop + typed text | `burnham/54114332_p6_birth.jpg` |
| 2 | `f02-enlisted` | Enlisted at home, May 1775 | camera stays on East Hartford; no service route | main card + side panel (service story, fireship crop) | `burnham/54114332_p7_fireship.jpg` |
| 3 | `f03-buckingham` | To Buckingham County, where he married | line runs fast Charleston → NC (label) → Powhatan → home → Powhatan → Buckingham | p. 8 crop; 1777 ad pinned at Buckingham | `p8_postwar`, ad crop |
| 4 | `f04-west` | West, and back to his children | earlier line faint; camera tracks VA → KY → TN → IN → IL → Vigo | reason quote, p. 4 crop | `p8_west`, `p4_reason` |
| 5 | `f05-all-journeys` | 12,226 journeys | zoom out; all journeys draw in; his line on top | counts by places named | `journeys_county.json` |
| 6a | `f06a-filling` | Settlement | counties fill light → dark to their 1840 class (a reveal, not a timeline); journeys faded on top | density key | `counties_1840.topojson` |
| 6b | `f06b-towns` | Settlement | full 1840 fill; town circles grow in and take priority | density key + towns | `urban_places.json` (111) |
| 7a–b | `f07a-1810`, `f07b-1840` | At the same time, Native land was being ceded | cessions animate in by treaty year 1784 → 1840, then reserves; journeys faded | year key | `cessions.topojson` (260), `reserves.json` (59) |
| 8 | `f08-last-residence` | Where they ended up | one circle per county, sized by veterans; Burnham's Vigo ringed | 39,134 veterans in 1,252 counties | `last_residence.json` (B-059) |
| 9 | `f09-explore` | Explore | all layers toggle | layer chips | all |

## Open
- Beat 3: the line Charleston → Powhatan is one curve with "North Carolina" on it; check it reads as a stay, not a pass-through.
- Beat 6: verify the urban share (1 in 20 → 1 in 10, Gibson 1998) before it goes on the page.
- Beat 8: "Vermont Co., VT" (66 veterans) is not a real county; drop it or count as state-only.
- Explore layer design: later.
