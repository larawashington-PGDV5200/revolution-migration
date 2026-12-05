# Story v5: keyframes (draft, 2026-12-04)

The narrative that plays on page load, before Explore. **A map documentary, not a slideshow:** the camera, the points and the lines carry the story; the text is short and supplementary. This file is the script: every keyframe with its camera, map state and **exact copy**. The build copies it into `web/src/story/beats.js`.
Plan: `tasks/T-043-story-mode-master.md`; keyframe build `tasks/T-045-story-keyframes.md`. Wording checks: `research/R15-story-v4-wording.md`, `research/R14-burnham.md`; quotes: `docs/storyboard/burnham/TRANSCRIPTS.md`.
v5 (Lara, 2026-12-04) replaces the v4 beats: far less text, many more frames, a title card on the full map, documentary datelines, a short service card with "Read more", fast flyovers between his stops, text written on the map for the wide beats, and a closing stat. v4 is in git history.
Counts from `web/data/story_stats.json` and `data/processed/households.parquet` (2026-12-04). **Verify** = check before it goes on the page.

## The arc
The whole map of lines → one man, born 1756 → the war → his moves after it, south then west → back to his children → one of 11,905 journeys → settlement growing west → Native land taken → where 39,134 veterans last lived → Explore.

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

## Style: documentary map
- **Camera first.** Slow push-ins onto a place (2–3 s), quick flyovers between his stops (about 1.2 s each, the line drawing behind the camera), a hold of about 1.5 s on each stop, and long pull-backs for the wide beats. Steps that are **auto** play on from the step before without a click.
- **Datelines** (lower third, left): the date in EB Garamond numerals, large; the place under it in spaced caps (Jost). They give the year and place the way a documentary title does. No other heading.
- **Place labels:** the current stop's name above its point in spaced caps. Earlier stops keep a small roman label (EB Garamond), muted. A place named only by state gets a point at the state's centre.
- **His line:** one plain rust line, a little heavier than the Explore lines, with small dark points at each stop. No keyline, numbered discs or hover styling.
- **Cards only for evidence:** a scan crop with its transcription, the ad, and the short service card. Each card has at most about 30 words of our own text.
- **Wide beats (K22–K25):** the copy is written straight on the map in open space (the Atlantic, the Gulf), in EB Garamond with a paper halo and no box. No legend and no data notes; those live in Explore.
- **Chrome:** only the progress marks and "Skip to explore". Type rules hold: italic only for quotes from the files, spaced caps only for labels, no bold.

## Keyframes v5
Copy in quotation marks is what appears on screen. *Crop* = scan image + typed transcription under it.

| K | Step | Camera | Map | On screen (exact copy) |
|---|---|---|---|---|
| K0 | load | full opening view (Explore fit) | every journey line, rust, as in Explore | **Title box, centred**, the title-box look on a translucent paper ground so the lines show through: "Revolution Migration" / "Mapping Revolutionary War veterans’ journeys as told from their pension declarations, revealing the westward expansion of the 19th century." Cue under it: "Scroll to begin" |
| K1 | click | push in to East Hartford, CT (about 3 s) | the title box fades and the lines fade out as the camera moves; one point lands at East Hartford | Dateline: "1756" / "HARTFORD (NOW EAST HARTFORD), CONNECTICUT" |
| K2 | click | holds | the point | Card: "Gurdin Burnham was born on 13 February 1756." + *crop* p. 6 (birth lines) |
| K3 | click | holds, slight pull-out | the point | Dateline: "19 April 1775" / "LEXINGTON AND CONCORD, MASSACHUSETTS". Map text: "The Revolutionary War begins." |
| K4 | click | holds on East Hartford | the point pulses | Dateline: "May 1775" / "HARTFORD (NOW EAST HARTFORD)". Text: "Burnham enlists as a drummer. He is nineteen." |
| K5 | click | holds | the point | **Service card, right:** "He served until 1779, on land and at sea. He said he was burned when his fireship attacked British warships, and swam two miles to shore. He said he was twice captured at sea, imprisoned, and exchanged." Button: "Read more about his service" |
| K5a | optional (the button) | holds | — | **Service view**, headed "From his declaration", a timeline: 1775 drummer, Roxbury and Cohasset · 1776 New York, the fireship against the *Phoenix* and *Rose* (*crop* p. 7) · 1777–78 the *Alfred*: France, Africa, captured off Barbados, jailed, exchanged at Martinique · 1779 the *Nancy*, captured, a New York prison ship, exchanged at Boston. "Back to the story" returns to K5; Next goes on to K6. |
| K6 | click | pull back to the eastern seaboard | the point | Dateline: "After the war" |
| K7 | auto | fly to Charleston | line draws East Hartford → Charleston | Label: "CHARLESTON, SOUTH CAROLINA" |
| K8 | auto | fly | line → North Carolina (state centre) | Label: "NORTH CAROLINA" |
| K9 | auto | fly | line → Powhatan | Label: "POWHATAN COUNTY, VIRGINIA" |
| K10 | auto | fly north | line → East Hartford | Label: "EAST HARTFORD, CONNECTICUT" |
| K11 | auto | fly south | line → Powhatan | Label: "POWHATAN COUNTY, VIRGINIA" |
| K12 | auto, then holds | fly, settle on Buckingham | line → Buckingham | Label: "BUCKINGHAM COUNTY, VIRGINIA" |
| K13 | click | holds | the ad pinned at Buckingham | Text: "Here he married." Card: the ad crop with "about 1200 acres of very rich TOBACCO LAND" and "I believe no place in Virginia is healthier than hereabouts" highlighted; caption "Land for sale in Buckingham County. *Virginia Gazette*, 1777." |
| K14 | click | fly west | line → Campbell Courthouse | Dateline: "West" · label "CAMPBELL COURTHOUSE, VIRGINIA" |
| K15 | auto | fly | line → Fincastle | Label: "FINCASTLE, VIRGINIA" |
| K16 | auto | fly | line → Cripple Creek (Wythe Co.) | Label: "CRIPPLE CREEK, VIRGINIA" |
| K17 | auto | fly | line → Wayne Co., KY | Label: "WAYNE COUNTY, KENTUCKY" |
| K18 | auto | fly | line → Knox Co., TN | Label: "KNOX COUNTY, TENNESSEE" |
| K19 | auto | fly | line → Vigo Co., IN | Label: "VIGO COUNTY, INDIANA" |
| K20 | auto, then holds | fly | line → Edgar Co., IL | Dateline: "May 1832" / "EDGAR COUNTY, ILLINOIS" |
| K21 | click | short hop back, settle on Vigo | line → Vigo | Dateline: "By 1835" / "VIGO COUNTY, INDIANA". Text: "Old and infirm, he and his wife moved back to Indiana, to be near their children." Card: *crop* p. 4 (the reason) |
| K22 | click | long pull-back to the opening view | only his line, plain rust | (no text: a beat to see the whole of one life on the map) |
| K23 | click | holds | every other line draws in around his (Periscopic, slow then a flood); his line stays on top | Map text: "Burnham was one of 11,905 veterans whose journeys we can map from their pension files." Counter beside it: "1 … 11,905". |
| K24 | click | holds | the lines fade back; the counties fill light → dark to 1840 (a reveal, no legend) | Map text: "At the same time, settlement was growing and moving west." |
| K25 | click | holds | settlement fades; cessions appear year by year and darken as the years pass; the year runs on the map, 1784 → 1840 | Map text: "And as it expanded west, the United States took more and more Native land." |
| K26 | click | holds | the cessions fade; the lines return, then undraw into their last stop; last-residence circles grow | Stat, centred on the map: "In their pension files, 39,134 veterans told where they lived." Small line under it: "Each circle is where they last lived, as their files tell it." |
| K27 | click | eases to the Explore view | the circles ease to Explore's; the lines draw back in; the title box moves to its corner and the legend slides in | (Explore) |

### Notes on the copy (orchestrator, for Lara)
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
9. **County density** uses 1840 borders; 640 counties changed borders 1790–1840. Beat 6 shows 1840 only; the fill animation is a reveal, not a timeline (don't label it with years). 3.5% of 1840 counties have no census match.
10. **Order, not dates** for the 12,226 journeys: stop order is the order told; 4,104 moves carry a year (2,982 by 1810). The journeys' stops are regex-extracted (A05 v2), not hand-checked; Burnham's own A05 journey shows the kinds of error (missing stops, wrong order).
11. **Ads** in the table include notices and news: read every ad shown.

## Cut
v4 (2026-12-04): towns (largest urban places), colouring lines by number of stops, the storyboard PNGs as a review step.
v2: outcome beat (rejected vs successful, awards), pension-file count beats, reasons-by-theme beat, exploded view (parked, `v2-exploded` tag).

## Sources to cite
Burnham, Gurdin. Pension file S31585, NARA M804, NAID 54114332. Royce (1899) via USDA Forest Service (2022); Gibson (1998); Forstall (1996); Newberry AHCB; American Revolution Institute (n.d.). Full entries in R12 and R13.
