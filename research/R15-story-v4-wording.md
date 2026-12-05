# R15: Story v4 wording and fact checks (beats 5–8) (agent research, 2026-12-04)

Historian check for T-043 pass 1. It builds on R12, R13 and R14 and uses `web/data/story_stats.json` and `web/data/last_residence.json` as they are today. *Verified* means I read it in the cited source this session. No code, data files or STORY.md were changed. A follow-up check of the v5 keyframe copy (B-060a) is at the end.

---

## 1. The 1840 population and the "small slice"

**Verified figures, 1840 census (Gibson and Jung 2002, table 1):**

| | 1840 |
|---|---|
| Total population | 17,063,353 |
| White | 14,189,705 |
| Black, free | 386,293 |
| Black, enslaved | 2,487,355 |
| American Indian | (NA): not counted as a category |
| 1790 total, for comparison | 3,929,214 |

- **Which total to use.** The Census Bureau now gives **17,063,353** (Gibson and Jung 2002; US Census Bureau n.d.-a). Older tables, including HSUS and Wikipedia, give 17,069,453, which is 6,100 more. I did not find the reason for the gap. Use "about 17 million" on the page and 17,063,353 in the source note.
- **Enslaved people are in the density map.** Forstall's county totals (R12), and so the beat 6 shading, are total population, enslaved people included. About one person in seven counted in 1840 was enslaved (2.49 of 17.06 million, my calculation). In the South the share by county was much higher, so dense shading there means many enslaved people, not only settlers.
- **Most Native people are not in the count.** The Constitution apportioned by population "excluding Indians not taxed" (US Constitution, art. I, sec. 2), and Gibson and Jung show no American Indian figure before 1860. Light or blank western counties therefore do not mean empty land. This also links beats 6 and 7.

**The ratio, phrased honestly.**
- 39,134 (veterans with a placed last residence) ÷ 17,063,353 = 0.23 %, **about 1 in 440**.
- 11,905 (veterans with a drawable journey) ÷ 17,063,353 = **about 1 in 1,430**.
- These are not shares of 1840 residents. The applicants applied from 1818 into the 1850s (STORY watchout 6), and many had died by 1840 while others applied later. The only honest form is a scale comparison: "even if every one of them were counted together…". Don't write "veterans were 0.23 % of the population".
- **Optional anchor, unverified.** The 1840 census also counted pensioners for the first time. The Census Bureau says the 1841 compendium "listed the surviving pensioners, including widows" of the Revolution (Vespa 2023), and a VA history page reportedly gives **20,797** as the total. I saw that figure only in search snippets: the VA page would not load and I did not open the volume. The total also includes widows and pensioners from other service. Don't put it on the page unless someone checks it against the 1841 volume.

**Suggested beat 6 sentence:**
> In 1840 the census counted about 17 million people, nearly 2.5 million of them enslaved. Put together, the 39,134 veterans in these files would be about one in every 440 of them, and many had died by then.

---

## 2. Westward settlement, 1790–1840 (beat 6)

The 1840 map can show only *where* people were counted in 1840. Any "moving west" has to come from a cited source, not from the map.

**Verified (US Census Bureau n.d.-b, mean centres of population):**
- 1790: Kent County, Maryland, "23 miles east of Baltimore".
- 1840: Upshur County, West Virginia (then Virginia), "16 miles south of Clarksburg".
- My calculation from the published coordinates: the centre moved about 220 miles west in 50 years. Say "about", or leave the distance out.
- Between 1790 and 1840 the population grew more than fourfold, from 3.9 to 17.1 million (Gibson and Jung 2002).

**Suggested text (two sentences):**
> Between 1790 and 1840 the counted population grew more than fourfold, and its centre moved from Maryland's Eastern Shore across the mountains into western Virginia (US Census Bureau). This map shows only 1840: each county shaded by people per square mile, as the census counted them that year.

- **Optional third line for the reveal:** "The counties fill lightest first; the order is for reading, not a timeline." This follows STORY watchout 9.
- **Check against the map before using it:** "densest along the Atlantic coast, thinning toward the Mississippi". It is true of the 1840 census in general, but I didn't look at the project's rendered classes.
- **Not supported:** that veterans led, followed or typified this movement; that the fill shows when counties were settled; any comparison of veteran density with county density (not measured).
- **Heading.** "Settlement, moving west" works only together with the cited first sentence. "Settlement by 1840" is safer if that sentence is cut.

---

## 3. Beat 7: cessions by treaty year, darkening with time

**What the encoding means.** Each cession appears in its treaty year at the lightest shade and darkens each year after. At 1840 the shade = years since the treaty, so the darkest land is the land ceded longest ago. This matches the Explore ramp (dark = 1784; `config.js` CESSION). The shade does **not** show when people left, how many lived there, removal, or settler arrival.

**Suggested card text:**
> **At the same time, Native nations were ceding land to the United States by treaty.** Each area appears in the year its treaty was signed and darkens as the years pass, so by 1840 the darkest land is the land ceded longest ago. Shade shows time since the treaty, not when people left or who came. Nations are named as the treaties name them; the lines are those US commissioners drew (Royce 1899). The dots are reserves that Native communities kept inside ceded land, some only for a few years.

**Co-location line** (keep it, short):
> The cessions and the veterans' moves share this map; it does not show that one caused the other.

**What's missing** (one line on the card, or in the source note):
> Not shown as cessions: land taken before 1784 under colonial treaties and purchases, land New York and other states bought from Native nations after 1784, and nearly all of New England, where land passed by colonial and state deeds that Royce did not map. Grey marks land taken before 1784 or not mapped. Unshaded land was not empty.

- The grey wording matches the Explore legend ("taken before 1784, or not mapped") and the tooltips (`layers/native.js`). In Explore the grey also covers northern New York, Maine and Vermont, which are later state dealings, not pre-1784 (D-030). That is why the text says "or not mapped". If beat 7 doesn't show the grey, drop that sentence.
- **Verified basis:** R10 §3, R11, R13 §1, D-030; New York state treaties of 1788–97 (R11, from Hough 1861 and Royce 1899, 656–58).
- **Unverified:** the Maine dates (Massachusetts treaties with the Passamaquoddy and Penobscot, about 1794 onward) were never checked (R11). "Nearly all of New England" rests on R3/R1, which found no Royce cessions there 1784–1840. I didn't re-query USFS for New England polygons.
- **Removal lands west of the Mississippi.** Areas *assigned* to removed nations in 1825–38 are dated to their later cession and stay unshaded through 1840 (R13 §1; T-021). Don't caption them as 1830s cessions.
- **Headline wording.** "Native land was being ceded" is passive and hides who received it. "Native nations were ceding land to the United States by treaty" says what Royce records. Don't add "under pressure" or "forced" as a general claim without a source per treaty. Let a Native source speak instead (below).

**Native-authored voice (optional, quote, don't paraphrase):**
- Cherokee Nation, memorial to Congress, December 1829: "The land on which we stand, we have received as an inheritance from our fathers" … "We cannot consent to abandon it." Verified in the Old Sturbridge Village transcription (Cherokee Nation 1829). The page images of the *Cherokee Phoenix* were not checked. The English is a "free translation" of the Cherokee original (R3-18). Today: Cherokee Nation, Eastern Band of Cherokee Indians, United Keetoowah Band of Cherokee Indians.
- Alternative: the Mashpee council, 1833, "Resolved, That we, as a tribe, will rule ourselves" (Apess 1835; verified in R4/R13). It fits the "reserves" line, since Mashpee land is a New England case Royce doesn't map. Today: Mashpee Wampanoag Tribe.

---

## 4. Card lines for beats 5 and 8

### Beat 5
> **One of 11,905 journeys.** Each line is one veteran's moves, read from his pension file and drawn in the order told, not by date. Most name two places (8,511); Burnham names fifteen.

- Counts from `story_stats.journeys`: 11,905 veterans; 8,511 with 2 stops; 278 with 5 or more. STORY v3's 12,226, 8,654 and 293 are **stale**.
- "His" is accurate for the subject. In W files the declarant may be the widow (R13 §3), so don't write "as he told it" in the card. "In the order told" is safe.
- **Source note:** "Places extracted by pattern-matching, not checked by hand; Burnham's own file shows the kinds of error (missing stops, wrong order)" (watchout 10).
- Lines draw in random order. If anyone might read the draw-in as chronology, add "Lines appear in random order" as a small label.

### Beat 8
> **Where they last lived.** 39,134 veterans in these files, in 1,252 counties: the last home each file gives, most often where he lived when he applied. Most in Worcester County, Massachusetts (716).

- Verified against data: `last_residence.veterans` 39,134; `places` 1,252; Worcester Co., MA `n_veterans` 716 (`last_residence.json`).
- **"Ended up" overstates.** 37,853 of the 39,134 come from "now resides" at the declaration (`by_source`). That is residence when he applied, not where he died. Keep "Where they ended up" as the heading only if the card says "the last home each file gives".
- **Not shown:** 6,809 veterans placed only to a state. Put this in the source note.
- **Stale in STORY v3:** "27,175 who named only one place". The current `veterans_single_place` is **27,494**.
- **Vigo: resolved.** The orchestrator reports Burnham's `final_place_id` in `households.parquet` is `ins_vigo` (B-060a), so ringing Vigo is fine.

---

## Unverified or unsupported (summary)
- The 6,100 gap between 17,069,453 and 17,063,353: reason not found. The page uses "about 17 million".
- The 1840 *Census of Pensioners* total (20,797): search snippet only. It includes widows and other service.
- Maine state-treaty dates; "nearly all of New England" not re-queried in USFS.
- *Cherokee Phoenix* page image for the 1829 memorial not checked (transcription only).
- Titles of three web pages were not seen exactly (marked in Sources).
- **Not supportable:** veterans as a share of the 1840 population; veterans leading or typifying westward settlement; the density reveal as a timeline; cession shade as the date of removal or settlement; any causal link between cessions and moves.

## Sources (Chicago author-date)
- Apess, William. 1835. *Indian Nullification of the Unconstitutional Laws of Massachusetts Relative to the Marshpee Tribe*. Boston: Jonathan Howe. https://www.gutenberg.org/ebooks/12486.
- Cherokee Nation. 1829. "Memorial of the Cherokee Nation." December. *Cherokee Phoenix*, January 1830; *Niles' Weekly Register* 38, March 13, 1830. Transcription edited by Old Sturbridge Village, Teach US History. https://teachushistory.org/node/156.
- Forstall, Richard L., comp. 1996. *Population of States and Counties of the United States: 1790 to 1990*. Washington, DC: US Bureau of the Census. (Via R12.)
- Gibson, Campbell, and Kay Jung. 2002. *Historical Census Statistics on Population Totals by Race, 1790 to 1990, and by Hispanic Origin, 1970 to 1990, for the United States, Regions, Divisions, and States*. Population Division Working Paper No. 56. Washington, DC: US Census Bureau. Table 1. https://www.census.gov/content/dam/Census/library/working-papers/2002/demo/POP-twps0056.pdf.
- Hough, Franklin B., ed. 1861. *Proceedings of the Commissioners of Indian Affairs … in the State of New York*. Albany: Joel Munsell. https://www.canadiana.ca/view/oocihm.58728. (Via R11.)
- National Park Service. n.d. "April 19, 1775." Minute Man National Historical Park. Accessed December 4, 2026. https://www.nps.gov/mima/learn/historyculture/april-19-1775.htm. (Seen in search results; the park describes the sites as "the first armed conflict of the American Revolution", https://www.nps.gov/mima/index.htm.)
- Royce, Charles C., comp. 1899. *Indian Land Cessions in the United States*. 18th Annual Report of the Bureau of American Ethnology, pt. 2. Washington, DC: GPO. https://lccn.loc.gov/13023487.
- US Census Bureau. n.d.-a. "Decennial Census of Population and Housing by Decades: 1840." Accessed December 4, 2026. https://www.census.gov/programs-surveys/decennial-census/decade.1840.html. (Title paraphrased from the page heading.)
- US Census Bureau. n.d.-b. Centers of population, United States, 1790–2020 (table). Accessed December 4, 2026. https://www.census.gov/geographies/reference-files/time-series/geo/centers-population/united-states.html. (Exact page title not seen.)
- US Constitution. 1787. Art. I, sec. 2. National Archives transcription. https://www.archives.gov/founding-docs/constitution-transcript.
- USDA Forest Service. 2022. "Tribal Lands Ceded to the United States (Feature Layer)." CC BY 4.0. https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer.
- Vespa, Jonathan. 2023. [Census Bureau story on the history of veterans in the census.] US Census Bureau, November 7. https://www.census.gov/library/stories/2023/11/veterans-history.html. (Exact title not seen.)
- US Department of Veterans Affairs. n.d. "Object 95: 1840 Census of Pensioners." VA History. https://department.va.gov/history/100-objects/object-95-1840-census-of-pensioners/. (Page did not load; 20,797 from search snippet only.)

---

## v5 keyframe copy (B-060a, 2026-12-04)

Checked against `docs/STORY.md` "Keyframes v5", R14 and the sources above. Verdicts: **fine** / **change** (suggested wording keeps Lara's voice and length) / **can't support**.

| K | On-screen copy | Verdict | Note and suggested wording |
|---|---|---|---|
| K3 | "19 April 1775" / "LEXINGTON AND CONCORD, MASSACHUSETTS"; "The Revolutionary War begins." | **fine** | The date and places are standard. NPS calls them "the first armed conflict of the American Revolution" (National Park Service n.d.). |
| K4 | "May 1775" / "EAST HARTFORD"; "Burnham enlists as a drummer. He is nineteen." | **fine, one optional change** | The drummer role and May 1775 are supported (the 1775 roll gives 19 May; R14). He was 19: born 13 Feb 1756. East Hartford was the east side of Hartford until 1783 (R14 §2). The dateline is fine as a place name, but to match watchout and R14, the K1 or K4 dateline could read "EAST HARTFORD (THEN PART OF HARTFORD)". At least one card should say "then part of Hartford". |
| K5 | "He served until 1779, on land and at sea. He said he was burned when his fireship attacked British warships, and swam two miles to shore. Captured at sea, he was imprisoned and exchanged at Boston." | **change (last sentence)** | The first two sentences are fine: the fireship attack is supported, and "He said" covers the burn and the swim. The last sentence merges two captures. In 1778 the *Alfred* was taken off Barbados, and he said he was jailed at Bridgetown and exchanged at Martinique. In 1779 the *Nancy* was taken, and he said he was held on a New York prison ship and exchanged at Boston. Neither the *Nancy* capture nor the 1779 prison ship is confirmed outside his file (R14), so "He said" has to cover them too. **Suggested:** "He said he was twice captured at sea, imprisoned, and exchanged." |
| K5a | service timeline (optional view) | **fine, one caution** | The *Alfred* capture off Barbados in March 1778 is supported. Cohasset, the Bridgetown jail, Martinique, the *Nancy* and the 1779 prison ship rest on his file only (R14). Head the view "From his declaration" or similar, so the reader sees it is his account. |
| K21 | "1835" / "VIGO COUNTY, INDIANA"; "Old and infirm, he and his wife moved back to Indiana, to be near their children." | **fine** | It matches p. 4: "Having three sons and one daughter living in Indiana, only five miles from his former residence … he moved with his wife (both being old and infirm) so as to have the comfort and assistance of their children." "Back" is right: he lived in Vigo before Edgar (STORY stops 13–15). The 1835 transfer shows the move was done "by May 1835"; it doesn't give the move year. If Lara wants it exact, the dateline can read "By 1835". |
| K23 | "Burnham was one of 11,905 veterans whose journeys we can map from their pension files." | **fine** | Matches `story_stats.journeys.veterans`. Watchout 1 (one veteran is not typical) is no longer on screen. Optional ending: "…from their pension files. Most named two places; he named fifteen." |
| K24 | "At the same time, settlement was growing and moving west." | **fine** | Supported by the census: fourfold growth, and the centre moved from Kent Co., MD (1790) to Upshur Co., (W)VA (1840) (§2). The map itself shows only 1840 and the fill is a reveal. Explore must carry the source. |
| K25 | "And as it expanded west, the United States took more and more Native land." | **change** | (1) "it" is unclear: settlement or the United States? (2) "As it expanded" reads as cause. Settlement driving cessions is a fair general historical claim, but the map doesn't show it, and watchout 7 asks for co-location wording. (3) "Took" is defensible for cessions often made under pressure, and "more and more" is true by construction: the shaded area only grows. But every shaded area on this map is a treaty cession (Royce). Saying so keeps the claim exact and keeps the Native nations as parties. **Suggested:** "Meanwhile, treaty by treaty, the United States took more and more Native land." |
| K26 | "By 1869, when the last of these pension files was submitted, 39,134 veterans had told where they lived." / "Each circle is where they last lived." | **change; part can't be supported** | (1) 1869 is the latest *veteran* `application_year`. The data also holds widow files, so "the last of these pension files" is not supported as written. (2) By the late 1860s almost no Revolutionary veterans were still alive. A veteran application dated 1869 may be a later paper in the file or an extraction error, so check that record before printing the year. 99 % were filed by 1856. (3) 37,853 of the 39,134 places are where the veteran lived when he applied, not where he died. **Suggested:** "In their pension files, 39,134 veterans told where they lived." Small line: "Each circle is where they last lived, as their files tell it." If a year is wanted, "Most had filed by 1856" is supported. |

Sources for this section: R14 (Burnham service and places); `story_stats.json`; orchestrator's B-060a note on `households.parquet` (1869, 99 % by 1856, `ins_vigo`), which I did not re-run; National Park Service (n.d.); US Census Bureau (n.d.-b); Gibson and Jung (2002).
