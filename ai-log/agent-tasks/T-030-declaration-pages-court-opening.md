# T-030 Find more declaration pages; read the residence in the court opening

Written 2026-12-03 from R14 §5 (23,927 claim files with no stated residence). Lara: "yes add extraction phrase", and she allowed edits to A01.

## Goal
Recover residences for files whose declaration was skipped or whose residence wording wasn't matched.

## Changes
1. **A01 cell 5 (declaration pages).** The declaration test ran on raw text, where line breaks split the phrase ("his oath make\nthe following declaration"), so 6,206 files got only a "fallback" page, which A05 doesn't read. Now the text is whitespace-collapsed before the test (`TXTN`), and a few more oath wordings are accepted. "Depose and say" is not accepted, because witnesses use it too. `reason_pages` has the same whitespace issue and is left as is (follow-up), so reasons don't shift in this change.
2. **A05 5.3 / 5.5 (court opening).** New `now_resides` source: "personally appeared … NAME of PLACE … aged / who being sworn", skipping the court's own description, spans that already say "resident", and witness oaths ("acquainted"). No header-state fallback for this trigger.
   Prototype on the old pages: 3,098 pairs with an existing current residence on the same page agree 95% on state and 94% on county; 1,443 no-residence files gain one; ~470 state-only files gain a town or county. In a sample of 16 new rows, about 13 were right. The misses were a witness and a court's sitting place, both now excluded, plus one garbled page.

## Files
A01, A05 (edited); rerun A01 → A03 → A05 → A06 → A08 → V01. Backups of the notebooks and interim/processed data are in the session scratchpad.

## Done when
All six run with their assertions passing; counts before/after in the Result.

## Why an agent
Lara asked for it; the changes are mechanical and measured.

## Result (2026-12-03, Claude in the main session)
Ran A01 → A03 → A05 → A06 → A08 → V01 (`revx`); all assertions pass. Then the witness filter was tightened (heirs, "known to me", "man of truth", administrators, attorneys) after reading 5 changed files, and A05 → A08 → V01 reran.

**T-030 alone** (first run, before B-052's A05 edits landed):
| | before | after |
|---|---|---|
| files with a declaration page (A01) | 56,748 | 58,233 |
| files left on a fallback page | 6,282 | 4,914 |
| claim files with a stated residence | 52,149 | 55,063 |
| … at town or county | 44,910 | 47,596 |
| no stated residence | 23,927 | 21,013 |
| journeys on the map | 11,712 | 12,400 |
| reason statements (A06) | 1,638 | 1,638 (unchanged) |
Of the 45,005 files that already had a located applied-from place, 248 changed state; 3 of 5 read were right (a later declaration now found), and 2 were a witness and an heir (now excluded).

**Overlap with B-052 (another session's coder, running at the same time).** B-052 edited A05 while this ran: current residence = latest declaration, transfer pages take the header county, new service-year rule. The second run includes both, so its counts mix the two changes: stated 55,028 · located 46,981 · journeys 12,214 (2: 8,648 · 3: 2,578 · 4: 695 · 5+: 293) · 1,884 files with a different applied-from state than before, mostly transfer pages, which is B-052's intended rule. B-052 will rerun A05 → A08 → V01 again; final numbers come from that run.

**Task number clash:** resolved. B-052's task was renumbered to `T-031-service-years-last-residence.md`; `T-029-journey-rule-relax.md` keeps its number.

**Reasons fix (Lara: "fix now", same day).** Two line-break bugs, both fixed by collapsing whitespace before matching:
- A01 cell 9: the `reason_pages` test now runs on `TXTN`; the text it writes stays raw. Pages 2,493 → 2,561; files 2,079 → 2,130.
- A06 cell 5: snippets were cut from raw text, so the phrase failed across a line break, and `.{0,300}` stopped at the line end, which left many statements empty. Now collapsed first.
Reran A01 → A06 → A08 → V01; all assertions pass. Reason statements: 1,638 → **1,966 files** (+328: 45 from the new pages, ~283 whose statement was on the next line; 43 existing files gained a code; none lost). story_stats `reasons`: files 1,630 → 1,948; family 1,554 → 1,855 · age/health 381 → 483 · poverty 205 → 247 · land/work 215 (was 169); with a located journey 440 → 530. Journeys (12,226), applied and last_residence are unchanged. Backups: session scratchpad `before_reasons/`.

**Follow-ups:** 4,914 files still have only a fallback page; ~13,000 files have only a card or cover scanned.
