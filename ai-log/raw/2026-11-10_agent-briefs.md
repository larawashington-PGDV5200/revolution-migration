## 13:45:24 — scribe

```text
Project root: /Users/larawashington/Documents/Parsons/MajorStudio1/Projects/revolutionary-xroads (paths relative to it). For P-003, Lara's request was: "add to plan and fit into workflow at same stage as map overlay of native tribe terrories, also research into reservations with timings on when they were established and inhabited, and outlines of the reservation land borders- may need to be extrapolated based on findings." Note: the local news/NER-chronam deletion was approved by Lara but must be run by her (agents can't write to data/); record it as approved, pending her run.

Goal: record this session (2026-11-04/05) in the project logs.
Context: log/PROMPTS.md (briefs B-003…B-007 already logged), docs/PLAN.md, docs/DATA.md, research/R3*, R4*.
Do: add to log/DECISIONS.md: (1) HF data queried remotely with DuckDB, only filtered tables saved to interim/, local news/NER-chronam copies deleted; DuckDB = fetch/filter, pandas = logic; (2) A00 code given by Claude at Lara's request; A01+ coached; (3) reservations added to D/E at the territories stage, extrapolated outlines flagged by boundary_method; (4) historian may write data files (agent.md updated). Add P-003 sample prompt (the "add reservations to plan" request) to log/PROMPTS.md; tick nothing as reviewed.
Don't: edit any file other than log/DECISIONS.md and log/PROMPTS.md; change briefs already logged.
Output: those two files, same format as existing entries.
Report back: decision IDs added.
```

## 18:13:12 — historian

```text
Goal: Explain the non-standard file labels in NARA M804 titles so we can document which files to keep or leave out of a Revolutionary War migration study.
Context: HF pension titles (docs/DATA.md). Labels seen: "N.A. Acc. No. 874" (also "874050014 Not Half Pay"), "Ctf." / "Sur Ctf." / "Wid Ctf.", "Dis.", "Rej. B. L.", "Reg. B. L." / "B. L. Reg.", "Wt." (e.g. "Wt. 2673-300"), "Old War Ind. / Inv. / Rej. / Wid. Rej. File", "O. W. J. F.", "Old Act Navy Ind. Rej.", and titles with no number ("File for Samuel Stocker").
Do: 1) For each label, say what it means and which pension office series or Act it belongs to. 2) Say whether "Old War" files are Revolutionary War service, and whether M804 deliberately includes them. 3) Say what NARA's "selected / nonselected records" administrative sheets are (M804 vs. M805). 4) Flag anything that changes whether a file holds a veteran's or widow's own declaration.
Don't: write files; download data; cite anything you can't link; guess. Mark each answer verified (with source) or unverified.
Output: a reply in chat. A table: label | meaning | series/Act | Rev War? | keep for migration? | source (Chicago author-date).
Report back: the table, plus 2–3 lines on anything that should change our file-type rules.

Extra context from the orchestrator (data facts, not conclusions): full titles look like "Revolutionary War Pension and Bounty Land Warrant Application File S. 41738, for James Landon, New Jersey". Example odd titles: "File N.A.Acc. No. 874, John Bailey, Clark'S Ill. Regiment Va"; "File N.A. Acc. No 874050014 Not Half Pay, Benjamin Bishop, N.J."; "File See. N.A. Acc. No. 874 No. 050162, for Patrick Shea, South Carolina"; "File Sur Ctf. 1002, David Gardiner, Conn."; "File Wid. Ctf 6977, Jonathan Wallingford, N.H."; "File Ctf. No. 19516, for John Nesbett, North Carolina"; "File Dis., William Dunton, Navy. Pennsylvania Residence In 1794"; "File Rej. B. L., Pharaoh Hazzard, R.I."; "File Reg. B. L. 7248, Miles Barrett, [BLANK]"; "File Wt. 2673-300, Ephraim Anderson, New Jersey"; "File Wt. 22831-160-50, John Bayless, Not. Rev. War"; "File O.W.J.F. 24608, William Hail, Not Rev. War Northwest Indian War 1791"; "File Old War Inv. File 10215, John Harbeson, Not Rev. Indian War"; "File O. W. Inv. 23483 O. W. Wid. Rej. 15571, for Griffin Kelley, [Blank]"; "File Old Act Navy Ind. Rej. 170, Frederick Bis…"; "File for Samuel Stocker, New Hampshire". The NARA M804 microfilm introduction (reproduced on roll-header pages in the dataset) begins: "On the rolls of this microfilm publication are reproduced an estimated 80,000 pension and bounty-land-warrant application files based on the participation of American military, naval, and marine officers and enlisted men in the Revolutionary War." The M804 descriptive pamphlet and NARA's catalog are good starting points.
```

