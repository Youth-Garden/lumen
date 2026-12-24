# Learner dashboard: three directions (UI-11)

Author: UI, 2026-12-24. BA chooses one. Acceptance criteria: AC-513 to AC-521 in `backlog.md`. Data and wording follow `spec-memory.md`, `spec-experience.md` (EXP-05) and `study-ui.md`.

Open `dashboard-mockup/dashboard.html` in a browser. Parameters: `dir=a|b|c`, `state=normal|backlog|done|new|empty|loading|error|partial`, `theme=light|dark`, `lang=vi|en`, `stress=1` (1,000-day streak, 180-minute goal). All data is made up; it only uses fields that exist or are in the contract. Boards with every state: `direction-a.webp`, `direction-b.webp`, `direction-c.webp`.

## Recommendation: B

| | A. Tidy grid | **B. Today's path** | C. Timeline |
| --- | --- | --- | --- |
| Idea | The current grid with fewer, clearer cards | Today is a short list of steps: review, learn, reach the goal. Everything else sits beside it without cards | One chart joins the days studied, today, and the reviews to come |
| Restructuring | Light | Strong | Strong |
| Main task | Largest card | Step 1, the only large card on the page | Heading and button above the chart |
| Best at | Familiar, least work | Says what to do now and what comes next | Shows how studying leads to reviews |
| Weak at | Still looks like a statistics page | The steps need their own component | Two units, minutes and words, in one chart; empty for the first week |

B answers "what do I do now?" without reading any number, and it is the only one that also shows the second step. It has one card instead of five to six, so it is the cleanest. If less work matters more, choose A.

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
| Goal met | "Done for today", when the words return, and "Learn more words" as the next step |
| Large backlog | Today's share as the large number and one line about the rest (AC-426) |
| Loading | Placeholders in the final layout |
| One API fails | A message and "Try again" inside that block only |
| All APIs fail | One message for the whole page; the streak shows "–", never 0 |

## Rules for building

- Text sizes: 48, 20, 14 and 12 px. One gap between blocks: 20 px, 16 px on phones. In B the side column uses 36 px because its blocks have no background.
- One `default` button per page. Everything else is `secondary` or `ghost`.
- The bar for today has no visible number, because the main task already shows it (AC-514). Screen readers still get it.
- Level names are the ones in `study-ui.md` section 8.
- On phones the order is: main task, next step, goal, activity, week, coming up, memory.
- The sidebar item and the page title read "Hôm nay" / "Today" instead of "Tổng quan" / "Overview". This is a proposal; the layout works with either.

## What was checked

400 views in headless Edge: three directions, eight states each (nine for B), at 375, 768, 1024 and 1440 px, in both languages and both themes. No sideways overflow, no cut text, no text under 12 px, at most four text sizes and exactly one primary button. The main task is fully visible without scrolling at 1440×900 and 375×812. Tap targets on phones are at least 40 px.

Not checked: a real phone, screen readers, keyboard order in the real app, and real data.

The "before" images for UI-11 are in `ui-before/`; see `ui-direction.md` section 7.
