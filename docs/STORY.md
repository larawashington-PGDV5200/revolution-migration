# Story outline (draft, 2026-12-02)

Scroll-driven narrative before the explore map (T-024). Counts are from A05 v2 / A08 (2026-12-02).
**Verify** = needs the historian before it goes on the page.

## Beats

| # | Text (draft) | Map | Data |
|---|---|---|---|
| 0 | **Where did the soldiers of the Revolution go?** | empty map, 1840 state outlines | — |
| 1 | Roughly 175,000–250,000 Americans served as Continental soldiers or militia between 1775 and 1783. No one knows exactly: men re-enlisted and were counted twice. **Verify.** | text / large number | estimates (American Battlefield Trust; others) |
| 2 | About 80,000 pension and bounty-land files survive at the National Archives. This collection holds 78,745: 36,105 veterans' claims, 25,599 widows', 11,145 rejected, 3,227 bounty land only. | text; optional unit bar by type | `files` |
| 3 | Most applications recorded where the applicant lived. | dots at each applied-from place (town or county) | 62,576 claims with a place; **42,263** drawable at town/county. Widow files = widow's home |
| 4 | Some also recorded where he was born. | dots with no birthplace fade; lines grow from the application point back to the birthplace | 16,147 with a birthplace; **6,526** located at both ends |
| 5 | Some recorded every move in between. Counter 2 → 3 → 4 → 5+ places. | lines redraw stop by stop; fewer each step | 5,605 → 1,644 → 443 → 153 veterans |
| 5a | **Land ads interlude.** While they moved, newspapers advertised land, mostly local, but also in Kentucky, New York and Maine. | out-of-state ad rings (1783–1810) over the lines; in-state ads as a fainter layer | ~5,300 in-state, ~1,660 out-of-state ads; peak 1790s–1800s; of 5,890 dated removals, 4,199 dated ≤ 1810 (rough) |
| 6 | Why did they move? Quotes, one theme at a time: family · age and health · poverty · land and work. | journeys of veterans giving that reason light up | 1,638 files with a reason statement (family 1,537); only **279** have a located journey |
| 7 | **The more they moved, the harder it was to prove.** Among veterans who described their lives, 1 in 8 who stayed in one place was rejected; 1 in 4 who recorded five or more places. | journeys coloured successful vs rejected | rejection 13% (1 place) → 19 → 22 → 23 → 25% (5+) |
| 8 | What a pension was worth. Typical awards + what bounty land was. | examples (cards), no map layer | 1,730 S files state a yearly rate: median $80; most common $96 ($8 a month); middle half $36–105. 3,068 files give bounty acres |
| 9 | Explore: featured veterans + view all. | T-024 map | — |

### Beat 8 content
- **Tag:** S and W = *successful*, R = *rejected*, BLWT = bounty land only (untagged).
- **Average award:** median about $80 a year in veterans' own successful files; $96 ($8 a month) is the most common rate. Show 3–4 real examples with the quote and page (a private, a sergeant, an officer, a widow). **Verify** which Act set which rate (1818 Act $8/month for privates; 1832 Act up to full pay by length of service).
- **Bounty land:** warrants for acres, not money: 100 acres for a private, more for officers (200–450 in this data), 160 acres under the 1855 Act. Federal warrants were located in reserved military districts (e.g., the US Military District in Ohio); some states had their own bounty lands. Many warrants were sold or assigned rather than settled. Files almost never say where the land was (about 300 mention a state or district). **Verify** all of this.

## Watchouts
1. **Not the population.** Pension applicants were veterans (or widows) alive and willing to apply in 1818–1850s. Never say "Americans moved"; say "veterans in these files".
2. **"Most", not "every".** 14% of claims have no place; 20k more are state-only and can't be drawn as dots.
3. **Widow files** give the widow's home, sometimes after the veteran died. Label or separate.
4. **Order, not dates.** Most moves have no year; stop order is the order told in the declaration.
5. **Extraction error.** Regex on declarations: ~90–95% right for born/enlisted, ~85% for moves (spot check; A07 re-label pending). Army marches sometimes read as moves.
6. **Reasons explain late moves**, mostly to live near children; they come from pension transfers, not first moves. Only 279 located journeys carry one.
7. **Rejection comparison:** compare within files with a readable declaration (13% → 25%). The overall S+R rate is 24% because files with no readable declaration are 39% rejected. The "harder to prove" explanation is a hypothesis: **verify**.
8. **"Successful"** = the file sits under an allowed claim; some files also hold earlier rejected attempts.
9. **Ads:** surviving papers skew to VA, PA, DC; most ads are local land. Ads and moves line up in place and roughly in time; that is co-location, not cause. Dated-move years are rough (the year nearest "removed").
10. **Award amounts** come from a regex over all pages (v0, unchecked): officers, arrears and monthly rates can inflate the max per file. Use as examples, checked by reading the page.
11. **Soldier totals** are estimates with a wide range; cite and give the range.

## Sources to cite (to confirm)
- American Battlefield Trust, "Militia, Minutemen, and Continentals."
- National Archives, M804 description (about 80,000 files).
