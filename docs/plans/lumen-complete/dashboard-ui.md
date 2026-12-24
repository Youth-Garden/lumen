# Learner dashboard (UI-11)

Author: UI, 2026-12-24. **BA chose direction B** (`D-92`), and the mockup has BA's corrections. FE builds B; A and C are kept for reference. Acceptance criteria: AC-513 to AC-521 and AC-546 to AC-549 in `backlog.md`. Data and wording follow `spec-memory.md`, `spec-experience.md` (EXP-05) and `study-ui.md`.

Open `dashboard-mockup/dashboard.html` in a browser. Parameters: `dir=a|b|c`, `state=normal|goal|backlog|done|new|empty|loading|error|partial|early`, `year=2026`, `theme=light|dark`, `lang=vi|en`, `stress=1` (1,000-day streak, 180-minute goal). All data is made up; it only uses fields that exist or are in the contract. Boards with every state: `direction-a.webp`, `direction-b.webp`, `direction-c.webp`.

## Why B

| | A. Tidy grid | **B. Today's path** | C. Timeline |
| --- | --- | --- | --- |
| Idea | The current grid with fewer, clearer cards | Today is a short list of steps: review, learn, reach the goal. Everything else sits beside it without cards | One chart joins the days studied, today, and the reviews to come |
| Restructuring | Light | Strong | Strong |
| Main task | Largest card | Step 1, the only large card on the page | Heading and button above the chart |
| Best at | Familiar, least work | Says what to do now and what comes next | Shows how studying leads to reviews |
| Weak at | Still looks like a statistics page | The steps need their own component | Two units, minutes and words, in one chart; empty for the first week |

B answers "what do I do now?" without reading any number, and it is the only one that also shows the second step. It has one card instead of five to six, so it is the cleanest.

## Blocks and the question each answers

| Block | Question | A | B | C | Data |
| --- | --- | :-: | :-: | :-: | --- |
| Main task | What do I do now? | x | x | x | Study queue `summary`, limited by the daily limit (AC-426) |
| Next step | What comes after that? | | x | | Queue `newCount`, current folder and topic |
| Goal for today | Have I done enough today? | x | x | x | `todayStudyMinutes`, `dailyGoalMinutes`. The pencil changes the goal |
| This week | Which days did I meet my goal? | x | x | | Heatmap, `goalHistories`, `frozenDates` |
| Coming up | How much is waiting in the next days? | x | x | In the timeline | `GET /vocabulary/study/forecast` |
| Timeline | How do my days lead to reviews? | | | x | Heatmap and forecast |
| Memory | How well do I remember what I learned? | x | x | x | Overview `memoryLevels`, `totalLearnedWords` |
| Folder | Where am I in my word set? | | | x | Topics `learnedCount`, `count` |
| Activity | How regular have I been? | x | x | | Heatmap |

The streak stays only in the header, where it already is on every page. Pressing it shows the freezes left and how they work.

## Removed blocks

| Today | Why it goes | Where its information is now |
| --- | --- | --- |
| Orange streak card | Same number as the header | Header |
| Word count, badge and number on the review button | The due count appears three times today | Main task, once |
| Two small cards inside the goal card | Repeat the minutes | Goal for today |
| Weekly goal tracker | Red marks for missed days blame the learner | This week, with neutral circles |
| Streak milestone card | A third streak number | Freezes in the header dialog; badges on the page of `spec-progress.md` |
| Study trend with 7 and 30 days | The same minutes as the activity calendar | Activity; each day's minutes in its tooltip |
| Ring chart of memory | Hard to compare slices | One bar and five rows with numbers |
| Notes beside the calendar | Repeat the streak and minutes | None |

C also drops the activity calendar, so it needs another way to reach older history (AC-515).

## States

| State | What shows |
| --- | --- |
| New | "Learn your first 5 words" and two short explanations. No chart, no zero, no streak |
| Nothing due | "Nothing to review", with learning new words as the main task. A chart without data becomes one sentence |
| Goal met, reviews left | Reviewing stays the main task; only the goal step is ticked (AC-547) |
| Done | "Done for today", when the words return, and "Study more". Only when no review and no new word is offered |
| Large backlog | Today's share as the large number and one line about the rest (AC-426). Step 2 shows "Reviews come first today. New words will be back by themselves.", with no number and no button (AC-546) |
| Queue and forecast APIs not built yet (`early`) | No "Coming up", and step 2 has no number (AC-548) |
| Loading | Placeholders in the final layout |
| One API fails | A message and "Try again" inside that block only |
| All APIs fail | One message for the whole page; the streak shows "–", never 0 |

## Rules for building

- Text sizes: 48, 20, 14 and 12 px. Gaps between blocks: 20 px in the main column, 36 px in the side column, 28 px everywhere on phones.
- One `default` button per page. Everything else is `secondary` or `ghost`.
- The bar for today has no visible number, because the main task already shows it (AC-514). Screen readers still get it.
- In "Coming up", the bar for today is at most 15% taller than the highest other day, so a backlog does not flatten the week.
- Level names are the ones in `study-ui.md` section 8.
- On phones the order is: main task, next step, goal, this week, coming up, memory, activity. Activity comes last in the HTML too, so the reading order is the same at every width.
- Activity shows the last 5 months. The list beside it offers each year with history. A full year scrolls sideways inside its own area on narrow screens and starts at the newest days. It also shows when nothing is due, if the learner has any history.
- The page is called "Hôm nay" / "Today" in the menu, page title, tab title and search palette (AC-549). Admin pages keep "Overview".

## What was checked

Direction B after the corrections: 192 views in headless Edge, twelve cases at 375, 768, 1024 and 1440 px, in both languages and both themes. Before that, all three directions in 400 views. No sideways overflow of the page, no cut text, no text under 12 px, at most four text sizes and exactly one primary button. The main task is fully visible without scrolling at 1440×900 and 375×812. Tap targets on phones are at least 40 px.

Not checked: a real phone, screen readers, keyboard order in the real app, and real data.

## Before images

`ui-before/dashboard-<state>--<theme>--<language>--<width>.jpg`, 24 files. They show the real code at frontend `27abf77`; the API answers are sample data given in the browser, the same as in the mockup. States: normal in both languages; new, nothing due, loading and error in Vietnamese. Use the same names in `ui-after/`.

Problems they show, besides the repeated numbers:

- When every API fails, most cards stay as loading placeholders, and the activity map says "0 activities". There is no message and no retry (AC-517).
- A new account sees "You have finished all reviews" and rows of zeros (BUG-07).
- The goal card labels the minutes that are left as "Completed today": 4 of 10 minutes shows "Completed today 6m".
- On a phone, the streak card comes first and pushes the review button down.
