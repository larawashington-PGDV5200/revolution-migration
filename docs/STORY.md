# Story v5.2: scenes (draft, 2026-12-06)

The narrative that plays on page load, before Explore. **A map documentary, not a slideshow:** the camera, the points and the lines carry the story; the text is short and supplementary. This file is the script: every keyframe with its camera, map state and **exact copy**. The build copies it into `web/src/story/beats.js`.
Plan: `tasks/T-043-story-mode-master.md`; keyframe build `tasks/T-045-story-keyframes.md`. Wording checks: `research/R15-story-v4-wording.md`, `research/R14-burnham.md`; quotes: `docs/storyboard/burnham/TRANSCRIPTS.md`.
v5 (Lara, 2026-12-04) replaces the v4 beats: far less text, many more frames, a title card on the full map, documentary datelines, a short service card with "Read more", fast flyovers between his stops, text written on the map for the wide beats, and a closing stat. v4 is in git history.
Counts from `web/data/story_stats.json` and `data/processed/households.parquet` (2026-12-04). **Verify** = check before it goes on the page.

## The arc
The whole map of lines → one man, born 1756 → the war → his moves after it, south then west → back to his children → one of 13,469 journeys → settlement growing west → Native land taken → where 42,797 veterans last lived → Explore.

## Opening veteran: Gurdin Burnham (S file, NAID 54114332)
Chosen by Lara 2026-12-03. Source: his 1833 declaration (Edgar Co., IL, pp. 6–8) and 1835 transfer (Vigo Co., IN, p. 4).

### His stops, hand-checked (A05 has 8 of them; it misses 7 and has the last two in the wrong order)
Years marked ~ are worked out from the durations he gives ("after about 3 years…"), counted forward from 1783 and back from May 1832; read them as ± 3 years.

| # | Place (as he says it) | County to snap to | Years | In A05? |
|---|---|---|---|---|
| 1 | East Hartford (then part of Hartford), Connecticut: born 13 Feb 1756 | Hartford Co., CT | 1756 | yes |
| — | *Service 1775–79* (see beats 2–3) | — | — | — |
| 2 | Charleston, South Carolina (after a voyage to the West Indies) | Charleston District, SC | ~1784–87 | no |
| 3 | North Carolina | **no county: label on the line, no point** (Lara) | ~1787–89 | no |
| 4 | Powhatan County, Virginia | Powhatan Co., VA | ~1789–92 | no |
| 5 | back to his father's, East Hartford | Hartford Co., CT | ~1792–94 | no |
| 6 | Powhatan County again | Powhatan Co., VA | ~1794–95 | no |
| 7 | Buckingham County, "there married" | Buckingham Co., VA | ~1795–98 | yes |
| 8 | Campbell Courthouse | Campbell Co., VA | ~1798–99 | no |
| 9 | Fincastle, Botetourt County | Botetourt Co., VA | ~1799–1801 | yes |
| 10 | Preston's Ironworks on Cripple Creek; then Rye Valley, head of the Holston | Wythe Co., VA (Rye Valley: Wythe or Washington Co. then, unconfirmed; label without county) | ~1801–06 | yes |
| 11 | Wayne County, Kentucky | Wayne Co., KY | ~1806–17 | yes |
| 12 | Knox County, Tennessee | Knox Co., TN | ~1817–21 | yes |
| 13 | Vigo County, Indiana | Vigo Co., IN | ~1821–32 | yes (wrong order) |
| 14 | Edgar County, Illinois | Edgar Co., IL | May 1832 | yes |
| 15 | back to Vigo County, near his children | Vigo Co., IN | by May 1835 | yes (wrong order) |

### His service (p. 6–8): enlisted where he was born
- **May 1775, East Hartford (then part of Hartford):** enlisted as a drummer, 8 months (Capt. George Pitkin; roll: 2nd Co., 4th CT, Col. Benjamin Hinman, 19 May–10 Dec 1775), marched to Roxbury, stationed at Cohasset, MA; re-enlisted 12 months; into Boston, March 1776.
- **1776, New York:** via New London; helped begin Fort Washington; volunteered for a **fireship** sent against the *Phoenix* and *Rose* on the North River (Tappan Zee, night of 16–17 Aug 1776); "severely & powerfully burnt by the flash of powder", swam two miles to shore, carried to Washington's quarters, then home to East Hartford to recover till November.
- **1777–78, at sea:** Continental ship *Alfred*; France, the Senegal coast, Cape Verde; burnt again when the powder chest blew up in a fight off Barbados (captured March 1778 by HMS *Ariadne* and *Ceres*); jailed at Bridgetown, exchanged at Martinique, back to Boston ~Aug 1778.
- **1779:** brig *Nancy*, captured; prison ship *Felicity* in New York; exchanged at Boston.
- **Checked (R14):** enlistment, fireship attack, *Alfred* and county dates are supported. Only his file supports the two-mile swim, Cohasset, Senegal/Cape Verde, the powder-chest explosion, Bridgetown jail and the Martinique exchange: frame them as "he said". *Nancy* not found; *Felicity* confirmed as a prison ship, year not. Fireship captain Thomas: "missing, presumed drowned". Col. Benjamin Hinman (1775) and Capt. Elisha Hinman (*Alfred*) are two men. Cite the 1775 roll only after checking Johnston (1889).
- **Data bug:** A05 service extraction gives 1779–1779 (it caught only "1779 when he again entered into the service" and missed "May 1775. he enlisted"). Fixed in T-031 (B-052): now 1775–1779.

## Style: documentary map (v5.1, Lara 2026-12-06)
- **Camera first.** Slow push-ins onto a place (2–3 s), quick flyovers between his stops (about 1.2 s each, with a hold of about 1.5 s on each stop), long pull-backs for the wide beats. **One click per scene:** everything inside a scene (labels, narration, cards, the flyover stops) plays on its own after the camera arrives.
- **Places on the map, at their point:** the place in spaced caps beside the point, its date under it in EB Garamond numerals where the file gives one (13 February 1756; 19 April 1775; May 1775; May 1832; by 1835). Flyover stops have no date. The current label is full size and earlier ones are small, muted and roman. A place named only by state gets a point at the state's centre.
- **Narration, our voice, in a script face** (Lara: storytelling, like an old tale told by hand). It's set straight on the map with a paper halo and no box, and it fades in as the scene plays:
  - **Burnham's scenes (S1–S5):** on the right, as a heading directly above the card it introduces. With no card, it sits alone in the same place.
  - **Wide scenes (S7–S10):** bottom right, where the map has room.
  - The script face is for our narration only. The quotes from his file stay as the scan crop plus a transcription in EB Garamond italic, so nobody mistakes the narration for his hand (watchout 2).
- **Cards only for evidence:** the scan crops, the ad and the short service card, under their narration.
- **His line:** one plain rust line with small dark points. No keyline or numbered discs.
- **Chrome:** progress marks (upper left) and "Skip to explore". No upper-left text block.
- **Type rules (updated):** italic only for quotes from the files; the script face only for narration; spaced caps only for place labels. The title card is the one place with heavier weight (Lara: more prominent on load).

## Scenes v5.3 (Lara, 2026-12-06): pacing
Changes to v5.2 below (T-047); copy unchanged.
- Camera moves are quick beats (about half the v5.2 times or less); S4 and the S5 hops faster still.
- **S6 + S7 are one click:** a quick pull-back from Vigo, his highlight easing into a plain line like every other; then the headline and text, and every line draws in.
- **S8:** lines fade out first, then the counties fill (slightly slower, time to read).
- **S9:** quicker fade into the grey east.
- **S10:** the lines don't come back; the Native land fades out fully as the circles are drawn.
- **S11 + S12 are one click:** S11's text shows; the circles shrink, every line draws back in slowly and the camera eases to Explore; the text fades slowly, gone as Explore is fully in.

## Scenes v5.2 (Lara, 2026-12-06)
One click per scene; *then* = plays on its own. Copy in quotation marks is what appears on screen. **Edit copy here; the build copies it into `web/src/story/beats.js`** (each scene's `copy`), which Lara can also edit directly.

**Reading order in every Burnham scene:** place + date at the point (upper left of centre) → narration under it, in the bottom-right half → the card under the narration. The camera puts the point there to make room.

| S | Camera | Map | On screen (exact copy) |
|---|---|---|---|
| S0 | full opening view | every journey line | Title card, centred, **opaque paper, slight drop shadow**: "Revolution Migration" / "Mapping Revolutionary War veterans’ journeys as told from their pension declarations, revealing the westward expansion of the 19th century." (larger, regular weight). Under it, small, with ← → key icons: "Use arrow keys to navigate" |
| S1 | push in to Hartford (~3 s) | *then* point + label "HARTFORD (NOW EAST HARTFORD), CONNECTICUT" / "13 February 1756" | *then* narration: "Gurdin Burnham was born." *then* birth card |
| S2 | slight pull-out to Lexington | point + label "LEXINGTON AND CONCORD, MASSACHUSETTS" / "19 April 1775" | narration: "The Revolutionary War begins." |
| S3 | **no camera move** (stays on the S2 view) | Lexington stays labelled; the Hartford label grows to full size, with "May 1775" under it | "The Revolutionary War begins." fades; in its place: "At nineteen, Burnham enlists as a drummer in Captain George Pitkin’s company." *then* service card: "He served until 1779, on land and at sea. He was burned when his fireship attacked British warships, and swam two miles to shore. Then, he was captured twice at sea, imprisoned, and exchanged." Caption: "From his declaration". Button: "Read more about his service" → S3a |
| S4 | seaboard, *then* the flyover to Buckingham | line grows hop by hop; labels, no dates | narration: "After the war, 1783" / "Burnham went to sea, then south to Charleston, and kept on moving." (**placeholder**). At Buckingham: "Here he married. Years before, a Virginia newspaper had advertised land in the same county:" (**placeholder**) *then* the ad card |
| S5 | flyover west to Edgar ("May 1832"), back to Vigo ("By 1835") | line grows hop by hop | narration: "He continued moving west." (**placeholder**). At Vigo: "His final move brought him and his wife back to Indiana, to be near their children in their elderly years." *then* the reason card |
| S6 | long pull-back | only his line | (no text) |
| S7 | holds | every other line appears around his | bottom right: headline "13,469 journeys" / "Burnham is one of 13,469 veterans whose journeys are mapped from their pension files." |
| S8 | **zooms out to fit every county with settlement data** | lines fade; counties fill to 1840 | heading "The Westward Expansion" / "During this time, populations were growing and settlements were expanding westward." + settlement legend |
| S9 | holds (same view) | settlement fades; **the grey "taken before 1784" east shows first**, then the cessions come in from it (year by year in T-046); **no year shown** | heading "Native land cessions" / "Meanwhile, the United States took more and more land through treaties, broke them, and forced Native Americans out of their ancestral homes." + cessions legend |
| S10 | holds | the cession colours fade; the last-residence circles are drawn | "Through the pension files, we have records of where 42,797 veterans lived.¹" Footnote, small: "¹ Of 78,745 files in the collection, the circles show the 42,797 veterans whose last home can be placed in a town or county. Another 3,313 veterans placed only to a state, and 20,438 widow residences (out of 25,599 widow claim files), are not mapped." |
| S11 | holds | the circles stay, softened | "As we explore their journeys, we must also consider the unmapped journeys of the settlers who came before them, where their children continued on to, and the Native Americans displaced as a consequence of the Westward Expansion." |
| S12 | eases to the Explore view | **Explore fades in** | (Explore) |

**Cards (v5.2):**
- **Transcriptions:** only the quoted passage, as running text with normal line breaks (not the scan's line breaks), and no highlight. The scan crop above it is trimmed to the same lines where that's clean.
- **No scrolling in cards:** the ad card shows in full (scale the crop and type to fit the window).
- **Explore:** "Revisit the story" sits where "Skip to explore" was; it replays from S0.
- **The ad card:** the selling phrases are set in a heavier weight instead of highlighted (Lara's exception to the no-bold rule).

### Notes on the copy (orchestrator, for Lara)
- **v5.2 (2026-12-06):** Lara's copy for S3, S5, S7–S11; "He said" dropped from the service card, with "From his declaration" as its caption instead (the swim and the captures rest on his file only, R14). Footnote figures from `story_stats.json` (files.total 78,745; last_residence.veterans 39,134; not_placed_state_only.veteran 6,809; last_residence.widow_files 18,894, not drawn for now, may change).
- **v5.1 (2026-12-06):** scenes replace keyframes. K1+K2, K4+K5, K6–K13 and K14–K21 each became one click. Narration moved to the right, in a script face, as the heading over its card; the wide scenes are bottom right; the upper-left text block is gone. K25 now uses the historian's wording (Lara). S3 names Captain George Pitkin from his declaration. The regiment (4th CT, Col. Hinman) is from the roll and is not cited until Johnston (1889) is checked (R14). He went to sea only from 1777, so "naval" doesn't fit 1775. S4 "1783": the war ended with the Treaty of Paris, September 1783.
- **K3 date:** Lexington and Concord on 19 April 1775 is standard; the historian checks it with the rest.
- **K4 enlistment day:** his file gives "about the 12th or 15th of May"; the dateline says "May 1775" to avoid it.
- **K5 framing:** the swim and the prison details come only from his own file (R14), hence "He said".
- **K21 order:** he did not end in Illinois. He moved to Edgar Co., IL in May 1832, then back to Vigo Co., IN by 1835 to be near his children; that's his last residence in the data too.
- **K5, K26 changed** (R15 v5 check): K5 merged two captures (1778 off Barbados → Martinique; 1779 → Boston); K26 dropped "By 1869": 1869 is only the latest *veteran* application year, widow files run later, and a veteran filing in the late 1860s is likely a later paper or an extraction error. "Most had filed by 1856" is supported if a year is wanted.
- **Lara, 2026-12-04:** "Hartford (now East Hartford)" in K1/K4 (East Hartford split off in 1783; K10, ~1792, stays East Hartford); K5a headed "From his declaration"; K21 "By 1835"; no "most named two places" line in K23.
- **K25 wording:** this is your wording. Historian suggests: "Meanwhile, treaty by treaty, the United States took more and more Native land." ("as it expanded" reads as cause; "it" is ambiguous). R15 suggested naming nations ("Native nations ceded land by treaty"). "Took" is fair for cessions often made under pressure, but the historian should check it before the copy is final.
- **K26 numbers:** you said 39,104; the data says **39,134**. Not all 39,134 moved: 27,494 named only one place, so the copy says "told where they lived", not "moved to".
- **Cut from the screen** (kept in Explore and Methodology): every source note, the 1840 population figures, the Worcester count, and the legends in K24–K25.

## Making the handwriting legible
The scans are clerks' hands and hard to read. Decided (Lara, 2026-12-03): the **real crop** on top, a **typed transcription** right under it in a clean serif, line for line, quoted words highlighted in both; caption "from his declaration, p. N". On hover or tap, the crop can zoom. Proofread transcriptions: `docs/storyboard/burnham/TRANSCRIPTS.md` (B-054, read from the images; Lara to check). Use those, not the OCR, for every on-screen quote. The reason quote has the clerk's opening quote mark on every line and no closing mark: typeset it as one quotation. Keep his spelling and punctuation; mark gaps as [illegible].

## Watchouts
1. **One veteran is not typical.** Say so in beat 5: most veterans name 1–2 places; he names 15.
2. **"From his declaration", never "in his hand".** A clerk or attorney usually wrote it from what he said; he signed (R13 §3). The 1833 declaration is in the third person ("He states…").
3. **Approximate years.** Only 1756, 1775–79, May 1832 and 1835 are stated; the rest are worked out from durations. Show them with "about".
4. **Snapped points.** Stops are drawn at county centres, not where he lived. Towns he names (Fincastle, Preston's Ironworks) can be labels.
5. **The ad is for the place, not for him.** It ran ~20 years before he married there.
6. **Not the population.** Pension applicants were veterans alive and willing to apply, mostly 1818–1850s. Say "veterans in these files".
7. **Co-location, not cause.** Cessions, ads and moves share the map; no wording that one caused another.
8. **Urban vs rural.** The town circles are not "all places ≥ 2,500": 1840 = Gibson's top 100 (≥ 4,226) + 11 from an earlier census. Don't claim veterans moved mostly to rural places (not measured).
9. **County density** uses 1840 borders; 640 counties changed borders 1790–1840. Beat 6 shows 1840 only; the fill animation is a reveal, not a timeline (don't label it with years). 5.1% (69 of 1,345) of 1840 counties/non-county areas have no census match.
10. **Stop sequence** for the 13,469 journeys: stop order is the order told; 4,190 moves carry a year (3,042 by 1810). The journeys' stops are extracted by rule-based matching (`A05`), and Burnham's own `A05` journey shows the kinds of error (missing stops, wrong order).
11. **Ads** in the table include notices and news: read every ad shown.

## Cut
v4 (2026-12-04): towns (largest urban places), colouring lines by number of stops, the storyboard PNGs as a review step.
v2: outcome beat (rejected vs successful, awards), pension-file count beats, reasons-by-theme beat, exploded view (parked, `v2-exploded` tag).

## Sources to cite
Burnham, Gurdin. Pension file S31585, NARA M804, NAID 54114332. Royce (1899) via USDA Forest Service (2022); Gibson (1998); Forstall (1996); Newberry AHCB; American Revolution Institute (n.d.). Full entries in R12 and R13.
