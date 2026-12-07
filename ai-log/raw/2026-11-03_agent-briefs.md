## 20:15:22 — historian

```text
Project root: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (all paths below are relative to it).

Goal: a source list of Native-authored perspectives on land cession and settler arrival, 1763–1840, east of the Mississippi, plus Gwynne's bibliography mapped to eastern equivalents.
Context: docs/PLAN.md §3 D (candidate list); research/R1-treaties.md + treaties_R1.csv (treaties to anchor to). Gwynne's book covers the Comanche and Texas, 1836–75.
Do: for each source give its type (speech, memorial, diary, oral history, pension file), the nation(s), the years, which R1 treaty or cession it speaks to, its access (digitised? URL, licence) and a Chicago author-date citation. Flag which ones were reprinted in 1770–1810 newspapers (they could link to our news corpus). For Gwynne, take his source *types* and name the eastern equivalent for each.
Don't: download anything; write outside research/; invent citations or URLs (mark "unverified" instead); speak for nations: quote and cite, don't paraphrase as their view.
Output: research/R3-native-voices.md (a short table + caveats) and research/sources_R3.csv.
Report back: count by nation and type, the top 10 sources for the Nov 10 side panel, and gaps.
```

## 20:15:25 — data-analyst

```text
Project root: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (all paths below are relative to it). Throwaway venv location: /private/tmp/claude-501/-Users-larawashington-Documents-Parsons-MajorStudio1-Projects-revolutionary-xroads/03cf744f-66ac-44d0-85d1-bb41e0732eb0/scratchpad/s2-venv

Goal: two read-only profiling notebooks so Lara can see what the news and NER-chronam data look like before B starts.
Context: tasks/T-001-s2-profile-news.md; docs/DATA.md; data/raw/MANIFEST.md.
Do: per tasks/T-001.
Don't: edit data/raw; write to data/; touch any A* notebook, config.py or rx/; use any ML/LLM model; commit.
Output: rx-pipeline/notebooks/S2_profile_news.ipynb, S2_profile_ner_chronam.ipynb (executed, with outputs).
Report back: 5–8 headline findings and anything that contradicts docs/DATA.md.
```

## 20:31:19 — historian
## 20:31:19 — historian

```text

```text
Project root: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (paths relative to it).

Goal: table of reservations/reserves east of the Mississippi, 1763–1840, with nation, date established, dates inhabited/ended, and the boundary description as written.
Project root: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (paths relative to it).
Context: research/R1-treaties.md, treaties_R1.csv; PLAN §3 D.

Do: cover colonial/state reservations (e.g. VA, NY, New England), treaty reserves, individual reserves/allotments; link each to its R1 treaty if any; quote boundary language with a cite.
Goal: write research/sources_R3.csv from Table 1 of research/R3-native-voices.md.
Don't: download; write outside research/; invent dates ("unverified" instead).
Context: B-003 brief in log/PROMPTS.md (column intent); the .md is the source of truth.
Output: research/R4-reservations.md + research/reservations_R4.csv (Chicago author-date).
Do: one row per source, same columns as Table 1; keep "unverified" flags and blanks as they are.
Report back: count, how many have usable boundary text, gaps.
Don't: add, drop or re-research sources; edit the .md; write anything else.
```

Output: research/sources_R3.csv (UTF-8, header row).
Report back: row count and any row that didn't map cleanly.
```

