# R13: Story v3 wording and fact checks (beats 6–7, opening veteran) (agent research, 2026-12-02)

Brief B-049, workstream C of T-026. Builds on R1, R3, R4, R7, R9, R10, R11 and the C01 notebook. *Verified* means read in the cited source this session or in a named earlier R file. No code or data files were changed.

---

## 1. Beat 6 text (Native land cessions)

> Each shaded area is land that a treaty ceded to the United States, coloured by the year of the treaty, from 1784 to 1840. Nations are named as the treaties name them, and the lines are the ones US commissioners drew (Royce 1899); the dots are reserves that Native communities kept inside ceded land, some only for a few years. Cessions and veterans' moves are shown together, not as cause and effect, and the map leaves out land taken before 1784 or by the states, as well as where people actually lived.

**Source line:** Royce (1899), via USDA Forest Service (2022), CC BY 4.0; reserves from R4 (a selection, 66 rows).

**Notes for the rewrite:**
- **"Ceded to the United States", not "Native land" or "homelands".** Royce maps US treaty cessions only (R10 §1; R7). An unshaded area means no cession yet, not empty land.
- **Removal destinations.** In Indian Territory, Kansas and Iowa, several Royce areas were *assigned* to removed nations in 1825–38 and ceded later. C01 redates them to the later cession (`cession_year`), so most fall after 1840 and stay unshaded (R10 §2; T-021). Do not caption them as 1830s cessions.
- **What's missing, and why.** Before 1784: colonial, Crown and private deeds are not in Royce (R10 §3; R11). By the states: for example New York's 1788–89 Onondaga and Cayuga cessions (R1). Reserves: R4 is a selection, drawn as points, not boundaries. The pre-1784 zone is dropped in T-027, so the sentence is the only place this gap is shown.
- **Optional Native voice** (verified in R4): the Mashpee council, 1833, "Resolved, That we, as a tribe, will rule ourselves" (Apess 1835). For removal, use R3-18 or R3-21 (Cherokee, written). Quote them; don't paraphrase.
- **Present-day names** belong in tooltips (USFS `presdaytrb`, R10 table), with one exception: area 492 (see §2b).

---

## 2. Open Native checks (PLAN "Open for Lara's Native pass", items 5–6)

### 2a. One-day-early cession dates: settled. The error is in the project's read of the file, not in USFS or Royce.
- **Royce prints signing dates.** The schedule gives Greenville as "Aug. 3", 1795, Fort Stanwix as "Oct. 22", 1784, and Hopewell as "Nov. 28", 1785 (Royce 1899, 648–54, archive.org OCR).
- **The live USFS service matches Royce.** Area 11 (Greenville) `cessdate1` = −5503896000000 ms = **3 Aug 1795, 12:00 UTC**. Areas 489 and 492 = −4319438400000 = **14 Feb 1833, 12:00 UTC**, the Kappler date (Kappler 1904, 2:385; R10). Both were queried on 2026-12-02.
- **The project's copy is one day early.** C01 reads the downloaded FileGDB table. It finds every date stored at 12:00 UTC to be one day before R1/Kappler (56 of 56). The only 4 dates stored at 00:00 are not shifted: 24 Jan 1826 for areas 128–130 and 5 Feb 1856 for area 272.
- **Likely cause (unverified, not tested).** FileGDB stores dates in the OLE format. Before 1899, a value with a half-day fraction counts the fraction forward from the day, and a naive conversion reads it as one day earlier. That matches the pattern exactly: noon values shift and midnight values don't.
- **Fix for C01.** Add +1 day to dates stored at 12:00 UTC, or re-read the dates from the REST service. Either way, assert that area 11 = 1795-08-03 and area 492 = 1833-02-14.
- **Effect on beat 6: none on colour.** C01 found 0 earliest dates in scope on 31 Dec, so no cession year changes. Only tooltips that show full dates are wrong today.
- **Unverified: Royce p. 744.** The OCR reads the 1833 Fort Gibson treaties as "Feb. 11". Kappler and USFS both give 14 Feb, so this is probably an OCR misreading of "14", but the page image was not checked.

### 2b. Area 492 attribute: settled as a USFS error. Don't show it.
- USFS gives area 492 `schdtrb` "Cherokee" but `presdaytrb` "Santee Sioux Nation, Nebraska". The only other areas with exactly that `presdaytrb` are 514, 523, 526 and 556, and all of those are Santee Sioux cessions in NE/SD. Area 489 comes from the same 1833 Western Cherokee treaty, uses the same Royce and Kappler links, and lists Cherokee Nation, Eastern Band of Cherokee Indians and United Keetoowah Band (USDA Forest Service 2022, queried 2026-12-02). That points to a data-entry slip.
- **Use:** in any tooltip, show 489's present-day nations for 492, noted "corrected from USFS (R13)", or show no present-day name. Keep C01's `attr_flag`. Report the error to USFS (Office of Tribal Relations, per the layer description).
- **Effect on beat 6:** C01 sets 492's `cession_year` to 1866 (R10; T-021), so it is not shaded in 1784–1840 anyway.

---

## 3. Who wrote the pension declarations (opening veteran)

> Most declarations were written out by a court clerk or an attorney from what the veteran said aloud, sworn in open court, and then signed by him or, if he could not write, marked with an X ("his mark"), so a quote is his account in someone else's hand and often in their phrasing.

Source: American Revolution Institute (n.d.): "usually written up by a court clerk or an attorney from a statement given orally by the veteran, but some ... were written by the veteran himself"; "If a veteran was unable to sign his name, he wrote an X." The "open court" formula appears in 1832-act declarations (e.g. Grayson Co., VA, 1832, seen in search results only). This fits T-026's caption "from his declaration", not "in his hand".

**Caveats:**
- In a W (widow) file, the declaration may be the widow's, made after his death (PLAN risks).
- Formulaic phrases (e.g. "for the purpose of obtaining the benefit of the act") are the clerk's, not the veteran's. Avoid them as the "reason" quote.
- A scholarly source on court practice (e.g. Dann 1980, introduction) was **not opened**. The claim rests on one secondary source, so treat it as "usually", never "always".

---

## 4. Beat 7: urban places vs rural settlement

> The circles are the few places the census counts as urban (2,500 people or more): 24 in 1790 and 90 in 1830 (Gibson 1998). They held about one American in twenty in 1790 and about one in ten in 1840, so the frontier filled up as farms and rural counties, which the county shading shows and the circles do not.

**Checks:**
- Place counts: verified (Gibson 1998, which also says 1840 was "the first census year in which there were as many as 100 urban places").
- 5.1 % (1790) and 10.8 % (1840): from the Census urban–rural series as reported by HSUS table Aa22-35 (Carter et al. 2006) and a mirror of the Census table, **seen in search results only**. The census.gov original was not opened, so say "about" in the text.
- The 2,500 threshold is the later (1930s) definition applied backwards to 1790–1840 (Gibson 1998). Note this in the source line.
- 1840 gap: the project's 1840 list is Gibson's top 100 (≥ 4,226) plus 10 places carried from 1830 (DATA.md). Don't say "all places ≥ 2,500 in 1840".
- **Not supported:** any claim that *veterans* mostly moved to rural places. The project hasn't measured it, so the sentence speaks only of the population.

---

## Unverified (summary)
- Why the FileGDB dates are one day early (the OLE-date explanation is a hypothesis).
- Royce p. 744 OCR "Feb. 11" against Kappler/USFS 14 Feb 1833 (page image not checked).
- The 1790/1840 urban percentages (HSUS and a mirror via search; census.gov table not opened).
- Who wrote declarations: one secondary source; Dann (1980) not opened.

## Sources (Chicago author-date)
- American Revolution Institute. n.d. "The Legacy of America's First Veterans" (lesson plan). Society of the Cincinnati. https://www.americanrevolutioninstitute.org/lesson-plans/legacies-of-the-revolution/revolutionary-war-veterans/.
- Apess, William. 1835. *Indian Nullification of the Unconstitutional Laws of Massachusetts Relative to the Marshpee Tribe*. Boston: Jonathan Howe. https://www.gutenberg.org/ebooks/12486.
- Carter, Susan B., et al., eds. 2006. *Historical Statistics of the United States, Millennial Edition Online*. Table Aa22-35. New York: Cambridge University Press. https://hsus.cambridge.org/HSUSWeb/toc/treeTablePathIdAa22-35.html. (Search results only.)
- Dann, John C., ed. 1980. *The Revolution Remembered: Eyewitness Accounts of the War for Independence*. Chicago: University of Chicago Press. (Not consulted.)
- Gibson, Campbell. 1998. *Population of the 100 Largest Cities and Other Urban Places in the United States: 1790 to 1990*. Population Division Working Paper No. 27. Washington, DC: US Census Bureau. https://www.census.gov/library/working-papers/1998/demo/POP-twps0027.html.
- Kappler, Charles J., comp. 1904. *Indian Affairs: Laws and Treaties*. Vol. 2, *Treaties*. Washington, DC: GPO. https://treaties.okstate.edu/.
- Royce, Charles C., comp. 1899. *Indian Land Cessions in the United States*. 18th Annual Report of the Bureau of American Ethnology, pt. 2. Washington, DC: GPO. https://lccn.loc.gov/13023487. OCR used: https://archive.org/stream/annualreportofbu218smit/annualreportofbu218smit_djvu.txt.
- USDA Forest Service. 2022. "Tribal Lands Ceded to the United States (Feature Layer)." CC BY 4.0. https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer. REST service queried 2026-12-02: https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TribalCessionLands_01/MapServer/0.
