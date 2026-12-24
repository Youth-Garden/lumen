# Content of the reading pages

Role BA, 2026-12-24. Texts for EXP-06, EXP-08 and SEED-09, in Vietnamese and English. FE puts them in the app; wording changes go back to BA.

| File | Page | State |
| --- | --- | --- |
| `terms.*.md` | `/terms` | Draft (`D-88`). Has blanks. Publish after EXP-03 and FEAT-03 |
| `privacy.*.md` | `/privacy` | Draft (`D-88`). Has blanks. Publish after every item marked Spec in `privacy-evidence.md` |
| `help.*.md` | `/help` | Partly written, see below |
| `data-sources.*.md` | `/data-sources` | Complete for `data-sources.md` of 2026-12-24. The address is a proposal; no spec names it. Its audio and picture lines must be checked again when the audio and the pictures are in the app: every old picture of unclear origin must be gone (`D-34`) |
| `privacy-evidence.md` | Not a page | Where each privacy statement comes from, and gaps found |
| `open-points.md` | Not a page | Blanks, decisions for the owner, questions for a lawyer |

## Format

- The block at the top holds the address, language, title and, for drafts, the label shown under the title.
- `## Title {#id}` is a section; `id` is its address and is the same in both languages. Help uses the ids of `learner-mockup/reading.html`.
- `[TEXT IN CAPITALS]` is a blank for the owner, not a link. Show it as it is while the page is a draft.
- Comments are not shown. `waiting: X` means the section has no text until item X is done: leave the whole section out. `with: X` to `/with` means show that part only when X is done.
- On the data sources page, a line that starts with `>` is the credit asked for by the source. Keep it in English in both languages (`lang="en"`).

## Help: what is written

| Section | State |
| --- | --- |
| `session`, `ratings`, `memory`, `limits`, `offline` | Written from `spec-memory.md` and `study-ui.md`. Show with MEM-05, because the buttons they name come with it |
| `streak` | Written. Dictation shows with FEAT-03, buying a freeze with FEAT-06 |
| `start` | Waits for EXP-01 |
| `reminders` | Waits for EXP-02 |
| `data` | Waits for EXP-03 and EXP-04 |
| `contact` | Waits for EXP-07 |

Numbers that must match the app: 10 (0 to 100) new words, 100 (10 to 1,000) reviews, 20 and 10 for "Study more", 5 freezes, 500 XP, goal 5 to 180 minutes, 72 hours, and the days of the five levels. Read them from the app's constants where possible.

The app still says "Khiên đóng băng" and "lượt đóng băng" for a streak freeze. Help uses "lượt giữ chuỗi", the name in `spec-experience.md` and `ui-texts.md`. FEAT-06 should change the old names.
