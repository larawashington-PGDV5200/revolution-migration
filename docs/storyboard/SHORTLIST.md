# Opening-veteran shortlist (B-047, 2026-12-02)

Five candidates for the story opener, read from their declarations. Captions: "from his declaration". Page numbers are the pension page (1-based; the OCR block data is page - 1). Burnham was chosen (2026-12-03); his crops are in `burnham/`. The other candidates' crops were removed on 2026-12-03 and are in git history (commit 1eaeae6).

## Filter rule (rebuilt; the original 58-code was not saved)
Veteran stops as in V01 (`residences`: person = veteran, kinds born / enlisted / removed_to / now_resides, no `most_frequent` fallback, consecutive duplicates merged; claims S, W, R, BLWT).
1. 2+ stops, no state-level stop (every stop located to county or town), first stop = `born` at county or town precision.
2. At least one `reasons` row with `source = reason_statement`.
3. A county-level land ad (`ads.parquet`: run-first, not `is_fallback`, precision county) in the county of a stop after birth, and that county is not the birth county. Ad date and ad state are not constrained.

| step | veterans |
|---|---|
| 1 (journey + born first, located) | 7,097 |
| 1 + 2 (reason statement) | 184 |
| 1 + 2 + 3 | **86** (95 if the ad may sit in the birth county) |
| 1-3 and the reason's destination state is a later stop | 16 (see Finding 1) |

The old 58 cannot be re-run. It was counted before T-025 and with an unsaved rule, so 58 -> 86 is not like for like. Full list: `shortlist/candidates_86.csv`.

## Findings that affect the choice
1. **The reason quote usually describes the last move, which A05 often does not hold as a stop.** Transfer statements say "removing from X to Y" and Y is usually state-level on the page, so it is dropped. Only 16 of the 86 have the reason's destination state among their later stops, and 25 are clearly not (45 had no parseable "from X to Y").
2. **Stop errors in the 10 read** (flagged per veteran below). Three top-ranked files by stops/ads are wrong: Wilkerson (111711188) and Bruce (54085450) have "born" stops copied from a summary letter about a different soldier (John Freeman; William Bruce); Jacob Miller (196255043) has a birthplace only in a summary page. Do not use them.
3. **Ad table has non-land blocks.** Buckingham VA's top "ad" is a Mutual Assurance notice and a "Foreign Intelligence" news column. All ads below were read and are real land sales.
4. Ad dates run 1777-1799, before or after the veteran's stay; the ad names the county (sometimes the town), not him.

## Ranking (the five, best first)
| # | Veteran | NAID | Route (from his declaration) | Pitch |
|---|---|---|---|---|
| 1 | Simeon Porter | 196421356 | Bethlehem/Woodbury, Litchfield Co. CT -> Stockbridge, Berkshire MA (1778) -> New Haven, Addison VT (1794) -> Hamburg/Buffalo NY (1826) -> back to VT (1834) | His own sentence lists every place and year; the page is large and clear. |
| 2 | Gurdin Burnham | 54114332 | East Hartford CT -> Charleston SC / NC -> Powhatan, Buckingham, Campbell, Botetourt, Wythe VA -> Wayne KY -> Knox TN -> Vigo IN -> Edgar IL (1832) -> Vigo IN (1835) | Eight-plus moves south and west; drummer and fireship sailor; 157 Virginia land ads. |
| 3 | Samuel Adams | 53786918 | Boston -> Concord MA -> Dublin NH (apprentice) -> Leicester, Addison VT (~1783) -> Cuyahoga OH (1835) -> Monroe MI (1843) | Boston-born, ends in Michigan; reasons for both late moves; the ad names Dublin township. |
| 4 | Charles Wooden | 111770363 | Woodbridge/Oxford CT -> Catharine, Tioga NY (1807) -> Scipio, Geneva, Ovid NY -> Portage OH (1839) | The 1799 Philadelphia ad sells the Tioga tract he moved to eight years later. |
| 5 | Gideon Deming | 54410312 | Hartford CT -> Granville MA (~1783) -> Washington MA (~1794) -> Dalton MA (~1816) -> Albany NY (1838) | Short hops in Berkshire hill towns; the ad names Washington itself (confiscated loyalist lots). Already a featured veteran. |

Also read, not cropped: Eli Skinner (196639959; CT -> Shelburne MA 1773 -> Waitsfield VT -> Gouverneur NY, reason "children ... had come to reside in Gouverneur", p7; the file is in the OCR bucket, a reserve), Mark Andrews (53824872; Berkley MA 1760 -> Turner ME 1780 -> Buckfield 1789 -> Portland 1803 -> Augusta; reason Maine -> NY "several children settled" p7; file not in the OCR bucket), Kanard Younger (111648480; Frederick MD -> Ft Pitt 1783 -> Louisville -> Bullitt KY -> Henry KY -> Indiana; reason p11, step-son-in-law; only 2 Bullitt ads), Job Johnson (144067112; RI -> Sheffield MA -> Watervliet NY -> Danbury CT 1840s), John Collyer (54272555; 10 stops, partly read; Indiana -> Missouri "unsettled in indiana and owned no land", p8, p24), and the three bad files above.

---

## 1. Simeon Porter (S, NAID 196421356)
- **Stops (A05):** Litchfield CT (born) > Berkshire MA > Addison VT > Erie NY (now_resides 1832). A05 years: none. Years from the text: 1778, 1794, 1826.
- **Service:** Salisbury CT militia, alarm of 1774; enlisted July 1775 (p4-5); Stonington alarm (p5). Service years not in `households` (null); read ~1775-1779, confirm on p5-6.
- **Birth + moves (p4)**, crop `196421356_p4_birth_moves.jpg`: "Born in The town of Bethlehem formerly called Woodbury in the County of Litchfield and State of Connecticut ... until year 1778 then Moved to the town of Stockbridge in the County of Berkshire ... where I Liv'd until 1794 then moved to Newhaven in the County of Addison, and State of Vermont, where I Liv'd until 1826 then Came into the town of Hamburgh, 14 miles from this City".
- **Service crop (p4)** `196421356_p4_service.jpg`: "In the fall of the year of 1774 I Liv'd in the town of Salisbury and at the first alarm at Boston ... I Equip'd and turn'd out with the Militia".
- **Reason (p24, 6 Oct 1834; repeated p27)**, crop `196421356_p24_reason.jpg`: "his reasons for removing to the state of Vermont, are that his children reside there, and he wishes to reside with them, on account of his age and infirmity." (The words are handwritten into a printed form.)
- **Ad (1 crop):** `sn84023855_1783-10-14_ed1_p2_196421356_ad.jpg`, Connecticut Courant (Hartford), 14 Oct 1783: "A good Farm ... in the town of Pittsfield, Berkshire County ... on the main road to Albany, containing about 104 acres ... an excellent intervale where may be cut 30 tons of good hay ... an unfailing stream of water ... Said Farm will be sold for part pay in hand, either hard money or Morris's notes, Connecticut State bills ...". Names Berkshire County and Pittsfield (next to Stockbridge), not Stockbridge. A Connecticut paper selling Massachusetts land to people from his own county.
- **Why:** one first-person page with every stop and year; the best fit with A05's route; reason text is moving and short. No Addison VT ad exists in the table, so the second stop's ad carries the beat.
- **Caveats:** A05's last stop (Buffalo 1832) is not his last home: he went back to Addison VT in 1834 and died at Weybridge in 1838. The reason refers to that return, which A05 has only as his earlier VT stop. The ad is out-of-county for Stockbridge (Pittsfield). The page is handwriting by a hand that may not be his (clerk question open; R13); caption "from his declaration".

## 2. Gurdin Burnham (S, NAID 54114332)
- **Stops (A05):** East Hartford CT (born 1756) > Buckingham > Botetourt > Wythe VA > Wayne KY > Knox TN > Vigo IN ("1832") > Edgar IL.
- **A05 errors:** Edgar IL (May 1832) comes before Vigo IN (1835), not after. Missing: Charleston SC, NC, Powhatan, Campbell VA. The 1832 year on Vigo is the declaration year of Edgar.
- **Service:** 1775-1779 (households). Drummer, 8 months, 1775 (p6); fireship attack in New York 1776; the Alfred 1777, captured and held at Barbados; brig Nancy 1779, held on prison ship.
- **Birth (p6)**, crop `54114332_p6_birth.jpg`: "He states that he was born in East Hartford in the State of Connecticut on the 13th day of February 1756 ... he enlisted for 8 months as a Drummer under Captain George Pitkin".
- **Moves (p8)**, crop `54114332_p8_moves.jpg`: "went to Powhatan county in the state of Virginia ... moved to Buckingham county ... moved to Campbell county ... Fincastle in Botetourt county ... Wythe county ... moved to Wayne county in the state of Kentucky, in about 10 or 12 years moved to Knox county in the state of Tennessee ... moved to Vigo county in the state of Indiana & finally in May 1832, moved into Edgar county in the state of Illinois".
- **Reason (p4, 1 May 1835)**, crop `54114332_p4_reason.jpg`: reasons for removing from Illinois to Indiana: "Having three sons and one daughter living in Indiana, only five miles from his former residence in Illinois he moved with his wife (both being old and infirm) so as to have the comfort and assistance of their children".
- **Ad:** `sn84024742_1777-08-08_ed1_p6_54114332_ad.jpg`, Virginia Gazette (Williamsburg), 8 Aug 1777, Anthony Winston, Buckingham County: "for sale, on very reasonable terms, about 1200 acres of very rich TOBACCO LAND ... I really do not know any richer high ground than is on this tract ... I believe no place in Virginia is healthier than hereabouts." (Buckingham has 96 ads; Botetourt 59, e.g. "373 Acres of LAND in Botetourt County", 1777.)
- **Why:** longest, most dramatic route; one sentence lists the whole chain; Appalachian corridor south to Ohio valley; the reason matches stops 7 and 8.
- **Caveats:** Burnham left Virginia long after 1777; the ad is context for the place, not for him. The 1832 move and the 1835 transfer are close, easy to mislabel. The reason page is a transfer form (clerk's hand); p6 is the declaration. The page 8 block is a whole page, so the crop is a sub-block estimated by character position.

## 3. Samuel Adams (S, NAID 53786918)
- **Stops (A05):** Boston (born 1762) > Dublin NH > Addison VT > Cuyahoga OH ("1837", the pension agency transfer date) > Monroe MI > Leicester MA (now_resides).
- **A05 errors:** the final stop is wrong. "Leicester" is Leicester, Addison County VT (not Worcester Co. MA), so the VT stop appears twice and the end of the journey is Monroe MI. Concord MA (where he lived to the war's end) is missing. Year 1837 is a transfer date.
- **Service:** 1776 naval, frigate Boston; spring 1778 six months guarding Burgoyne's army at Winter Hill; autumn 1779 about two months to Albany (p6, p13).
- **Birth (p13)**, crop `53786918_p13_birth.jpg`: "I was born in Boston, Massachusetts, 24th June 1762, and a record of my birth was made in the town records". Moves (p13, not cropped): apprenticed to Joseph Howard, "removed from Concord to Dublin in New Hampshire, and this declarant removed with him ... removed to [Leicester] in the county of Addison, where he has ever since resided, which was forty nine years ago last March".
- **Service crop (p6)** `53786918_p6_service.jpg`.
- **Reasons:** 1835, VT to OH (p32): "he wished to live with his children in the country". 1843, OH to Monroe MI (p15), crop `53786918_p15_reason.jpg`: "His reasons for removal are as follows, he has become quite infirm so as to be unable to support himself, and has gone into the family of his son Lucas Adams to reside where he intends permanently to remain."
- **Ad:** `sn83025584_1780-01-29_ed1_p3_53786918_ad.jpg`, New Hampshire Gazette, 29 Jan 1780: "To be SOLD by said MOULTON, Six Lots of 100 Acres each in the Township of Dublin in the County of Cheshire ... will be Sold very reasonable for Goods or Continental Bills." Names Dublin, the stop. (Cheshire NH has 8-11 ads; a 1805 notice offers "fifteen thousand acres ... in the county of Cheshire".)
- **Why:** Boston to Michigan, with both reasons in his words; uses an urban birthplace, so a good contrast with country-born others; the ad names the stop's town.
- **Caveats:** the pension file is not in the OCR bucket, so crop positions use an estimated scale (1.55 x the OCR render; checked on two crops by eye, text correctly framed). A05 is wrong at the end, so the journey must be corrected or the map will show Worcester. "Samuel Adams" is a common name; the file is one man (Vermont roll, Monroe MI). Many names in the file's OCR are garbled ("Swamee", "Swift").

## 4. Charles Wooden (S, NAID 111770363)
- **Stops (A05):** New Haven CT (born; Woodbridge, New Haven Co.) > Tioga NY > Scipio, Cayuga NY > Seneca NY (1832).
- **A05 gaps:** Portage County OH (1839) is the reason's destination and is missing; so are Geneva and the back-and-forth; "Catharine, Tioga Co." is the Tioga stop.
- **Service:** 1779, Connecticut militia at Oxford: three months on the coast (Milford), six weeks at the taking of New Haven (July 1779), six weeks at the burning of Fairfield, a month in the Danbury / Crompond march (p12).
- **Birth (p13)**, crop `111770363_p13_birth.jpg`: "he was born, to the best of his information, in the town of Woodbridge in the County of New Haven - Connecticut, on the 17th day of November 1758."
- **Moves (p13)**, crop `111770363_p13_moves.jpg`: "he resided at Oxford New Haven Co. Conn. at the time he entered the service, when he remained until 1807 when he removed to Catharine, Tioga Co. N.Y. where he lived about seven years; thence he removed to Scipio, County of Cayuga ... thence to Ovid his present residence".
- **Service crop (p12)** `111770363_p12_service.jpg`.
- **Reason (p8, 16 May 1839)**, crop `111770363_p8_reason.jpg`: "the reason for his removal is that he has lately lost his wife, and proposes residing with a daughter whose residence is in Portage County Ohio".
- **Ad:** `sn83025881_1799-06-20_ed1_p3_111770363_ad.jpg`, Gazette of the United States (Philadelphia), 20 Jun 1799: "Valuable Lands FOR SALE AT PUBLIC AUCTION ... 48,000 acres, of very valuable Land, situate in the county of Tioga, state of New-York ... there are a number of settlers on the tract, and several good roads pass through it, and the surrounding country is in a rapid state of improvement ... One fourth of the purchase money to be paid on the execution of the Deed". (Watkins and Flint's great tract; apply to Col. Aaron Burr and others.) Ad runs in 8 printings.
- **Why:** crisp, large, legible scan; a clean CT -> NY frontier hop with the ad selling that very county eight years earlier; an Ohio ending to anchor the "west".
- **Caveats:** the ad is out-of-state and 8 years before. The reason points to a stop A05 lacks, so the Ohio stop has to be added by hand for this veteran. Catharine's county in 1807 (Tioga then; later Chemung / Schuyler) should be checked.

## 5. Gideon Deming (S, NAID 54410312)
- **Stops (A05):** Hartford CT (born 1756) > Granville (Hampden) MA > Washington MA > "Berkshire MA 1832" (duplicate county) > Dalton MA.
- **A05 gaps:** Albany NY (1838) is the reason's destination and is missing. Years from the text: Granville after the peace (~1783), Washington 11 years later (~1794), Dalton 22 years after (~1816).
- **Service:** Nov / Dec 1775 to 1780, Connecticut volunteer and new levy, Capt. Abraham Sedgwick (p4-5).
- **Birth + moves (p5)**, crop `54410312_p5_birth_moves.jpg`: "I was born at said Hartford 30th May 1756, and lived there until the ratification of the treaty of peace then removed to Granville Mass. lived there eleven years thence to Washington Mass. lived there twenty two years, thence I removed to Dalton where I have lived since & now reside."
- **Service crop (p4)** `54410312_p4_service.jpg`.
- **Reason (p13)**, crop `54410312_p13_reason.jpg`: "his reasons for removing from Dalton, Berkshire Co. Mass. to the City of Albany, as that he has a daughter & three grand children residing in said City, & he wishes to reside with them".
- **Ad:** `sn84023855_1781-10-23_ed1_p3_54410312_ad.jpg`, Connecticut Courant (Hartford), 23 Oct 1781: "Notice is hereby given, That there is to be Sold at Public Auction, by order of the General Court ... the following lots or tracts of Land, lying within the county of Berkshire, lately belonging to certain persons commonly called Absentees ... at the house of Capt. Ebenezer Merray, innholder in Washington ... settling lots ... contain 100 acres each ... 1500 acres of land ... lying in the town of Lee, formerly part of said Washington". Not marketing language; a state auction of loyalists' land.
- **Why:** the ad names Washington, his 22-year home, and appears in the Hartford paper from his birth town. A short, easy-to-read route.
- **Caveats:** weakest "selling language" of the five (an official notice); already used in V01 featured; the name is spelled Dearing / Dunning by the clerks in the OCR text, so match on NAID. The Dalton-Albany move is not in A05.

---

## Crop success
- Declaration crops: 16 made for 5 veterans. 10 viewed (2 each: Porter, Wooden, Deming, Burnham, Adams); all legible and framed on the right text. The other 6 (service crops, Burnham moves, Wooden birth) are not viewed.
- Ad crops: 5 of 5 made, all viewed, all legible.
- The OCR block scale is 0.375 x the pension JPEG for files in the OCR bucket (checked on 9 pages, all exact). Files not in the bucket (Adams, Andrews) had no page width / height; scale was estimated.
- Block bboxes are paragraph-sized. For long blocks (Burnham p4, p8; Deming p13; Wooden p8) the crop is a sub-block placed by character position, so it may start mid-line.

## Open for Lara
- Choose one. My order: Porter, Burnham, Adams, Wooden, Deming.
- Porter, Wooden, Deming have reason destinations A05 does not hold, so story step 3 needs a hand-checked stop list for the chosen veteran; Adams and Burnham need stop-order fixes.
