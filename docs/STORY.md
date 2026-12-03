# Story outline v3 (draft, 2026-12-02)

Scroll-driven story before the explore map. Replaces the v2 outline (pension-file beats; see git history).
Decisions: `tasks/T-026-story-v3-master.md`. Wording checks: `research/R13-story-v3-wording.md`.
Counts from A05 v2 after T-025 and B-046a (2026-12-03). **Verify** = check before it goes on the page.

The opening follows one veteran, still to be picked from `docs/storyboard/SHORTLIST.md`. The draft text below uses
the top-ranked candidate, **Simeon Porter** (NAID 196421356), as the working example; swap in the chosen veteran.

## Beats

| # | Text (draft) | Map | Data |
|---|---|---|---|
| 1 | **Birth.** "Born in the town of Bethlehem formerly called Woodbury in the County of Litchfield and State of Connecticut…" *from his declaration, p. 4* | zoom to his birth county; county outline only | `residences` born stop; crop `shortlist/196421356_p4_birth_moves.jpg` |
| 2 | **Service.** "In the fall of the year of 1774 … at the first alarm at Boston … I Equip'd and turn'd out with the Militia." Service years ~1775–1779 (**verify** p. 5–6). | line to his enlistment place if stated, else his served state; service years as a label | `service`, `households`; crop `_p4_service.jpg` |
| 3 | **The move.** Stockbridge, Massachusetts, 1778; Addison County, Vermont, 1794; near Buffalo, 1826; then back to Vermont "on account of his age and infirmity" (p. 24). | line grows stop by stop; years only where he states them | **hand-checked stop list** (A05 lacks his return to VT); crop `_p24_reason.jpg` |
| 4 | **Land for sale.** A Hartford paper, 1783, sells a farm "in the town of Pittsfield, Berkshire County … an unfailing stream of water". Ads sold places, not to him. | the ad crop pinned to the county; marketing words highlighted | `ads.parquet` (`iiif_service` + `block_bbox`); crop `sn84023855_1783-10-14…_ad.jpg` |
| 5 | **Zoom out.** He was one of **8,505** veterans whose declarations let us draw a journey at county level: 6,027 with 2 places, 1,823 with 3, 489 with 4, 166 with 5 or more. | every journey with 2+ stops (Periscopic-style), drawn at once | `journeys_county.json`, `story_stats.json` |
| 6 | **Land ceded.** Each shaded area is land that a treaty ceded to the United States, coloured by the year of the treaty, from 1784 to 1840. Nations are named as the treaties name them, and the lines are the ones US commissioners drew (Royce 1899); the dots are reserves that Native communities kept inside ceded land, some only for a few years. Cessions and veterans' moves are shown together, not as cause and effect, and the map leaves out land taken before 1784 or by the states, as well as where people actually lived. | cessions shaded by year (plum ramp, no slider); reserves as points; journeys faint on top | `cessions.topojson` (260), `reserves.json` (59) |
| 7 | **Settlement.** The circles are the largest towns: about one American in twenty lived in an urban place in 1790, about one in ten in 1840 (Gibson 1998; **verify** %). The frontier filled up as farms and rural counties, which the county shading shows and the circles do not. | 1840 county density (people / sq mi, census classes); largest towns as solid circles | `counties_1840.topojson` (Forstall 1996), `urban_places.json` (111) |
| 8 | **Explore.** | flat map; toggles: journeys, ads, Native land ceded, reserves, largest towns, county population | T-024 + T-027 + T-028 |

## Watchouts
1. **One veteran is not typical.** Say so when zooming out (beat 5): most journeys have 2 places; his has 4–5.
2. **"From his declaration", never "in his hand".** A clerk or attorney usually wrote it from what he said; he signed or made his mark (R13 §3). Avoid formulaic clerk phrases as quotes. W files: the declaration may be the widow's.
3. **Not the population.** Pension applicants were veterans alive and willing to apply, mostly 1818–1850s. Say "veterans in these files".
4. **Co-location, not cause.** Cessions, ads and moves share the map; no wording that one caused another.
5. **Urban vs rural.** The town circles are not "all places ≥ 2,500": 1840 = Gibson's top 100 (≥ 4,226) + 11 places from an earlier census. Don't claim veterans moved mostly to rural places (not measured).
6. **County density** uses 1840 borders; 640 counties changed borders 1790–1840, so a county's series can drop at a split. 3.5% of 1840 counties have no census match (mostly unenumerated, e.g. northern Michigan).
7. **Order, not dates.** Stop order is the order told in the declaration; 3,947 moves carry a year (2,881 of them by 1810).
8. **Extraction error.** Stops come from regex (A05 v2). The opening veteran's stops are hand-checked; the 8,505 are not (A07 re-label pending). Reasons usually describe the *last* move, which A05 often holds only at state level (SHORTLIST Finding 1).
9. **Ads** date 1777–1799 for the shortlist; they name the place, not the veteran. Surviving papers skew to VA, PA, DC. Some "ad" rows are notices or news: read every ad shown.
10. **Cession dates** in tooltips are one day early until C01 is fixed (R13 §2a); years are right.

## Cut from v2
Outcome beat (rejected vs successful, awards), pension-file counts beats, reasons-by-theme beat, exploded view (parked, `v2-exploded` tag).

## Sources to cite
Royce (1899) via USDA Forest Service (2022); Gibson (1998); Forstall (1996); Newberry AHCB; American Revolution Institute (n.d.). Full entries in R12 and R13.
