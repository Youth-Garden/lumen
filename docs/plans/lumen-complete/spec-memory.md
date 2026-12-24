# Spec: memory algorithm (FSRS)

Author: BA, 2026-12-24. Code read at backend `41218bf`, frontend `ed15d75`.
Numbers: AC-141 to AC-191, AC-194 to AC-198, AC-511, AC-512, AC-534 to AC-541, AC-543 and AC-544, D-74 to D-84, D-93. Migrations: `0005` (time zone) and `0010` (memory).
API contract: "Study and memory" in `api-contract.md`. Work items: `MEM-01` to `MEM-06` in `backlog.md`.

Paths: `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`, `WEB/` = `frontend/apps/web/src/`.

## Goal

Lumen shows each word again when the learner is about to forget it, using a published algorithm instead of our own rules. Learners keep the progress they already have.

## Scope

- Schedule reviews with FSRS through `ts-fsrs`, in the backend only.
- Keep a log of every review.
- Convert existing progress, with a way back.
- Days follow the learner's time zone. Daily limits for new words and reviews.
- Undo, repeated submissions, two devices, long breaks.

## Out of scope

- Training parameters per learner. The log collects what training needs.
- Changing the desired retention or parameters from the admin app.
- Showing the learner the raw FSRS numbers.

## Terms

| Term | Meaning |
| --- | --- |
| Review | One graded answer for one word. One row in the log |
| Rating | Again, Hard, Good, Easy (1 to 4 in the library) |
| Memory state | What FSRS keeps for a word: difficulty, stability, fast stability, due time |
| Due | The word should be shown now |
| Learner's day | From 00:00 to 24:00 in the learner's time zone |

## The algorithm today (backend `2bdd07e`)

Code: `CTX/vocabulary/domain/aggregates/user-progress.aggregate.ts` and `constants/user-progress.constants.ts`. State: one row per learner and flashcard in `vocab_user_progress`.

| Level | To reach the next level | Score after | Next review |
| --- | --- | --- | --- |
| 0 | 6 correct answers in total | 20 | 4 hours |
| 1 | 2 correct reviews when due | 40 | 1 day |
| 2 | 2 correct reviews when due | 60 | 3 days |
| 3 | 1 correct review when due | 80 | 7 days |
| 4 | 1 correct review when due | 100 | 30 days |
| 5 | Stays at 5 | 100 | Last interval × 2, at most 180 days |

- Correct but early: only `lastReviewedAt` changes. Correct when due but not enough times: the interval of the current level repeats.
- Wrong at any time: score −20, level = score ÷ 20 rounded down, next review in 4 hours.
- "Already known" goes to level 5, 30 days. "Temporary memory" goes to level 2, 1 day. Reset goes to 0.

Problems:

| Problem | Effect |
| --- | --- |
| Every word follows the same intervals | Hard words come too late, easy words too often |
| Lateness is ignored | Remembering a word 60 days late counts the same as on time |
| No log | Nothing to check, undo, or learn from; "often missed" is guessed |
| State belongs to a flashcard | The same word in two folders is learned twice |
| The web app sends one final result per word when the session ends | Closing the tab loses the session; a repeated request counts again |
| No learner time zone, no daily limit | After a break, everything is due at once |

## Decision: FSRS-7 through `ts-fsrs` 6.0.1

Facts checked on 2026-12-24 from the npm packages and by running them on Node 24.16:

| Item | Result |
| --- | --- |
| Library | `ts-fsrs` 6.0.1, MIT. One dependency: `@open-spaced-repetition/srs-kit` 1.0.1, BSD-3-Clause |
| Node | `ts-fsrs` requires Node 24 or later. The Dockerfile uses Node 20, so it must change (BASE-03) |
| Algorithm versions included | FSRS-3 to FSRS-7. `DefaultScheduler` uses FSRS-7, with 34 parameters |
| CommonJS | `require` works, and types resolve with `module: nodenext` and the backend's TypeScript |
| Undo and replay | Included: `rollback`, `forward`, and `Reschedule` in `ts-fsrs/reschedule`. Replaying 8 reviews gave the same card as reviewing step by step |
| Better rating, longer interval | 36,000 random situations, with and without fuzz: no better rating gave a shorter interval |
| Speed | 1,000 previews in about 15 ms |

We use `DefaultScheduler`, the current API. The old exports (`fsrs()`, `createEmptyCard`, `Card`...) are deprecated and only support FSRS-6, so do not use them.

### Configuration

Pin `ts-fsrs` to exactly `6.0.1`. One constant in the domain layer:

| Setting | Value | Why |
| --- | --- | --- |
| `version` | `FSRS-7` | Library default. It models several reviews in one day, which is how a Lumen session works |
| `desiredRetention` | 0.9 | FSRS and Anki default |
| `learningSteps`, `relearningSteps` | `['10m']` | Short steps within a day; the session itself already repeats the word |
| `enableShortTerm` | `true` | Turns the steps on |
| `allowModelOverride` | `false` | A wrong answer always returns after 10 minutes, not after a few seconds |
| `maximumInterval` | 365 | A learned word is seen at least once a year |
| `enableFuzz` | `true` | Words learned together do not all return on the same day. The result is repeatable because the seed is the card id plus the review count |
| `weights` | FSRS-7 default | There is no log to train on yet |

`cardId` is `<userId>:<wordId>`. The configuration has an id, `fsrs7-v1`. Every state and log row stores that id, and table `vocab_scheduler_configs` stores the library version and all values behind it. Changing any value needs a new id.

### What it looks like

A new word that the learner always answers correctly on time, without fuzz, returns after 1, 2, 5, 14, 39 and 99 days. A wrong answer brings it back in the same session, then after 1 day.

## Rules

### One memory state per word

The state belongs to the learner and the **word**, not the flashcard. A word in three folders has one schedule, and learning it in one folder shows it as learned in the others. Removing a word from a folder or deleting the folder keeps the memory state. The word is only offered for review while it is in a folder the learner can see.

### From exercises to ratings

The web app sends what happened. The backend chooses the rating.

| Situation | What the web app sends | Rating |
| --- | --- | --- |
| New word, learner taps "Already known" on the introduction | `INTRO`, `KNOWN` | Easy |
| New word, learner taps "Learn this word" | `INTRO`, `LEARN` | Again: the learner did not know it before seeing it |
| All exercises of a word correct, no hint | `EXERCISE`, `PASSED`, `hintsUsed: 0` | Good |
| All correct, with a hint, and the word is in the review stage | `EXERCISE`, `PASSED`, `hintsUsed > 0` | Hard |
| All correct, with a hint, and the word is still being learned or relearned | Same | Good. Hard would repeat the 15-minute step forever |
| Any exercise wrong | `EXERCISE`, `FAILED`, sent at once | Again |
| Flipping a flashcard | `SELF_RATING` with the button pressed | The rating chosen: Again, Hard, Good, Easy |

- The exercises of one word are multiple choice, then typing. Together they are **one** review, sent when the last one is correct. Multiple choice alone can be guessed, so it never counts as a pass.
- After a wrong answer the word returns later in the session. Passing that round is a second review.
- If the learner leaves between multiple choice and typing, nothing is sent for that word.
- Easy never comes from an exercise, because speed and confidence are not measured.
- "Temporary memory" is removed. It asked the learner to choose a schedule instead of saying what they remember.
- `INTRO` for a word that has already been started (for example on another device) is skipped and changes nothing.

### Stages and levels

The interface keeps levels 0 to 5 and the plants. The level comes only from the stage and the last scheduled interval:

| Level | Condition |
| --- | --- |
| 0 | New, or being learned and not yet passed |
| 1 | Relearning after a wrong answer, or interval under 1 day |
| 2 | 1 day to under 3 days |
| 3 | 3 days to under 7 days |
| 4 | 7 days to under 30 days |
| 5 | 30 days or more |

These are the intervals of the old levels, so converted words keep their level. A word counts as **learned** from level 1. One domain function calculates the level and it is stored with the state; no query or web code calculates it again.

`masteryScore`, `learningStep` and `reviewCountAtCurrentLevel` are gone. Where the interface showed a percentage, it shows `recallPercent`: the chance that the learner remembers the word now, calculated by the library. It is `null` for words at level 0.

### When a word is due

- Interval under 1 day: due when the exact time arrives.
- Interval of 1 day or more: due from the start of the learner's day that contains the due time. A word due at 21:00 can be reviewed that morning.
- Reviewing early or late is allowed. FSRS receives the real elapsed time, so both are scored correctly.

### Time zone and day

- The learner's time zone is an IANA name such as `Asia/Ho_Chi_Minh`, stored on the account. Existing accounts get `Asia/Ho_Chi_Minh`.
- In automatic mode, the default, the web app sends the device's time zone when it differs from the stored one, once each time the app opens. If sending fails, the app works as usual and tries again at the next opening. In manual mode only the learner changes it.
- The same day is used for due words, daily limits, streak, daily goal and heatmap. The leaderboard week keeps the rule in `D-62`, because everyone shares one ranking.
- All new time columns are `timestamptz`. Each log row stores the learner's local date at the time of the review, so changing the time zone never moves past reviews to another day.
- The last active day of a streak is stored as a day, not a moment (`D-182`).
- Due times do not change when the time zone changes. Only the day they fall in does.

### Daily limits

| Setting | Default | Range |
| --- | --- | --- |
| New words per day | 10 | 0 to 100 |
| Reviews per day | 100 | 10 to 1,000 |

- A new word counts on the day of its first review. A review counts once per word per day, when the word was in the review stage. Words being learned or relearned always appear and do not count.
- Limits control what the app **offers**. A review that arrives is always recorded. The learner can choose "Study more" to go past the limit that day.
- "Study more" starts one session: up to 20 due words if any are left, otherwise up to 10 new words. It can be chosen again and does not change the setting. "Study new words anyway", shown during a backlog, starts up to 10 new words without due words in front of them.
- Order offered: learning and relearning by due time, then reviews with the highest chance of recall first, then new words in folder and topic order. EXP-01 adds one rule when a whole folder is studied: new words below the learner's level come after the others (AC-417 in `spec-experience.md`).

### Long breaks

- Overdue words are spread by the daily review limit. Highest recall first saves the words the learner still remembers before they are lost too.
- While overdue reviews exceed the daily limit, no new words are offered, and the app says why. With the default limits this is ordinary, about one day in five for a learner who is right 85% of the time (`D-94`), so it is worded as today's order of work, not as a stop. "Study more" still allows them.
- The state is never reset because of a break.

### Recording reviews

- The web app creates a UUID for each review and sends it right after the word is graded. Unsent reviews are kept on the device per account and sent again when the connection returns or the app opens.
- The same review id counts once, however many times it arrives, even at the same moment. The answer says `DUPLICATE` and returns the current state.
- A review that no longer applies (the word was deleted or is no longer visible) returns `SKIPPED`. It does not block the other reviews in the request.
- Each request carries the device clock (`sentAt`). The server corrects `reviewedAt` by the difference, so a wrong device clock does not break the schedule. Times after the server clock are set to the server clock.
- For the schedule there is no age limit: a review that waited a month on a device still updates the memory state. Only a time before the account was created is set to the account's creation time, because it can only come from a wrong clock.
- For streak, daily goal, heatmap, minutes, XP and the leaderboard there is a limit, see "XP and activity".
- Reviews of one learner are applied one request at a time, with the existing advisory lock.

### Two devices

Reviews are applied in the order they **happened**: by corrected `reviewedAt`, to the millisecond, then by review id in lower case, compared as text. The same order decides which review is "the latest". Arrival time never decides, so any order of arrival gives the same state. When a review arrives late, the backend takes the state saved before the first later review, applies the late one, then replays the later ones with the library. The final state is the same as if everything had arrived in order.

A late review from the time of a reset or before (`reviewedAt` ≤ `resetAt`) is logged but does not change the state. The same holds for a review at or before the last review time of a state converted from the old progress, because no earlier state exists to replay from.

### Undo and reset

- The learner can undo the latest review of a word within 24 hours after the server first received it (`receivedAt`). Sending it again does not start the 24 hours again. The state returns to what it was before. The log row stays and is marked `UNDONE`.
- In a session, undo returns the learner to the step just answered: a flashcard or an introduction with the answer already shown, or the last exercise, empty. Earlier correct exercises of the word are kept. Hints already used still count, because the learner has seen them.
- The next answer after an undo is a new review with a new id.
- A review the app has never tried to send can be undone by dropping it from the waiting list. Once a send was tried, even if it seemed to fail, the server may have it. The app then keeps the review, and sends the review, the undo, and any later review of that word in that order.
- Resetting a word returns it to new. Earlier log rows stay and are marked `RESET`.
- `UNDONE` rows are left out of every count. `RESET` rows are left out of "often missed".

### XP and activity

A word gives 1 XP and 1 minute, at most once per learner's day. Undoing keeps the XP, and grading the word again that day gives no more. Reset gives none.

**Late reviews (`D-93`).** A review counts as activity only if the server receives it at most 72 hours after its corrected `reviewedAt`. It then belongs to the learner's day and the leaderboard week in which it happened, not to the day it arrived. An older one updates the schedule, the log and "often missed", but creates no activity: no XP, minutes, streak or heatmap.

**Streak with a late day.** The streak is the number of active days in the unbroken run of active or frozen days that ends with the last active day. When a counted review adds an active day before the last one:

- The run is calculated again from the days. The new streak is never lower than the one stored.
- If that day had used a streak freeze, the freeze is returned, up to the maximum of 5, and the day is no longer frozen. A late day earns no other freeze.
- The last active day never moves back.

`LearningProfile.recordActivity` cannot do this today: it takes the distance between days without its sign, so yesterday's activity after today's would add 1 to the streak and move the last active day back, again and again.

### Often missed (BUG-05)

Errors ÷ reviews, from active log rows. An `INTRO` row is not counted as an error or as a review. The three words, order and rounding follow AC-122 and AC-123.

## Data

Migration `0010`:

**`vocab_memory_states`**: one row per learner and word. Primary key (`userId`, `wordId`).

| Column | Type | Notes |
| --- | --- | --- |
| `wordId` | uuid | Foreign key to `vocab_words`, `ON DELETE CASCADE` |
| `stage` | varchar(12) | `NEW`, `LEARNING`, `REVIEW`, `RELEARNING` |
| `stability`, `stabilityFast`, `difficulty` | double precision | Exactly what the library returns; never rounded |
| `intervalDays` | double precision | Fractions allowed |
| `dueAt`, `lastReviewedAt` | timestamptz, nullable | |
| `learningStep`, `reps`, `lapses` | integer | Library counters. `learningStep` is unrelated to the old column of that name |
| `level` | smallint | 0 to 5, see "Stages and levels" |
| `resetAt` | timestamptz, nullable | |
| `origin` | varchar(10) | `REVIEW` or `LEGACY` |
| `configId` | varchar(30) | Foreign key to `vocab_scheduler_configs` |

Index (`userId`, `dueAt`).

**`vocab_review_logs`**: primary key (`userId`, `id`), where `id` comes from the client.

| Column | Type | Notes |
| --- | --- | --- |
| `wordId` | uuid | Foreign key, `ON DELETE CASCADE` |
| `kind`, `evidence` | varchar, jsonb | What the client sent: exercise types, hints, answer time |
| `rating` | smallint | 1 to 4 |
| `reviewedAt`, `receivedAt` | timestamptz | Corrected time of the review; time the server received it |
| `localDate`, `timeZone` | date, varchar(64) | The learner's day at that time |
| `stateBefore`, `stateAfter` | jsonb | Full memory state; `stateBefore` is `null` for a new word |
| `status` | varchar(10) | `ACTIVE`, `UNDONE`, `RESET` |
| `configId` | varchar(30) | |

Indexes: (`userId`, `wordId`, `reviewedAt`) and (`userId`, `localDate`). When a late review causes a replay, `stateBefore` and `stateAfter` of the later rows are updated.

**`vocab_study_settings`**: `userId` primary key, `newPerDay`, `reviewsPerDay`. No row means defaults.

**`vocab_scheduler_configs`**: `id`, library version, all settings and weights as jsonb. The migration inserts `fsrs7-v1`.

**`vocab_memory_conversions`**: when the conversion ran, `configId`, and its counts.

Migration `0005` (MEM-04): `iam_users.timeZone` varchar(64) not null default `Asia/Ho_Chi_Minh`; `iam_users.timeZoneMode` varchar(6) default `AUTO`; `activities.localDate` date, filled from the date shown today; `learning_profiles.lastActivityDate` changes from timestamp to `date`. Stop the old version before running it. The SQL to go back is at the top of the file.

`vocab_user_progress` stays in the database, read-only, as the backup for going back. No application code reads it.

## Converting existing progress (MEM-03)

`pnpm memory:convert`, with `--dry-run`. Run it with the app stopped, after `pnpm db:migrate`.

There is no review history, so the exact FSRS state cannot be known. The library's guide warns against making up `stabilityFast` with a formula. Instead, we take states the library itself produces: a new word rated Again, then Good on each due date without fuzz. The number of Good ratings is chosen so the interval is close to the old one:

| Old progress | Good ratings | Stage | Level after |
| --- | ---: | --- | ---: |
| Level 1 (4 hours) | 1 | Review | 1 |
| Level 2 (1 day) | 1 | Review | 2 |
| Level 3 (3 days) | 3 | Review | 3 |
| Level 4 (7 days) | 3 | Review | 4 |
| Level 5, interval under 90 days | 5 | Review | 5 |
| Level 5, interval of 90 days or more | 6 | Review | 5 |
| Level 0 with at least one correct answer or a scheduled time | 0 (Again only) | Learning, due now | 0 |
| Level 0 with neither | No state | New | 0 |

- The due time and interval stay exactly as they were. `lastReviewedAt` becomes the due time minus the interval, because the old rules also changed that column on early reviews.
- When a learner has the word in several folders, the row with the highest level wins, then the latest due time.
- `origin` is `LEGACY`. No log rows are created, because no such reviews were recorded.
- One transaction per learner, written in batches, so the number of words has no limit from Postgres parameters (BUG-25). Running again skips words that already have a state.
- From MEM-02 on, the app refuses to start when `vocab_user_progress` has rows and no conversion is recorded, and says which command to run (`D-180`).
- Run one conversion at a time. If two run together, one may stop with a duplicate key error; the data stays correct, and running it again is safe. This is accepted (`D-181`).

**Going back:** stop the app, run `pnpm memory:restore-legacy` (also with `--dry-run`), then start the old version. For each word reviewed or reset since the conversion, it writes the new result into every matching `vocab_user_progress` row: level, score = level × 20, interval up to 180 days, due time. Words not touched since keep their old row. The new tables are not deleted.

## Acceptance criteria

### Algorithm (MEM-01)

- AC-141: When comparing with `ts-fsrs` called directly, for at least 500 generated histories of 1 to 30 reviews with all ratings, early, late and same-day reviews, then after every step due time, interval, stage, counters and all three memory values are equal, with no tolerance.
- AC-142: When previewing the four ratings from any state in AC-141, then a better rating never gives a shorter interval.
- AC-143: When a state is saved to Postgres and read back, then the next review gives the same result as without saving.
- AC-144: When a new word is rated Again, then Good on each due date with fuzz off, then the intervals are 10 minutes, then 1, 2, 4.8318, 14.3248, 38.7926 and 99.2129 days (rounded to 4 decimals).
- AC-145: When a configuration value changes but its id does not, then a test fails.
- AC-146: When searching the backend outside the scheduler class, then nothing imports `ts-fsrs`, and no code contains its own interval formula. The web app has no level or interval calculation.
- AC-147: When checking `package.json`, then `ts-fsrs` is pinned to `6.0.1`. When running the built image, then the app starts on Node 24.

### Ratings (MEM-02)

- AC-148: When each row of "From exercises to ratings" is sent, then the log has the rating in that row.
- AC-149: When `EXERCISE` with `PASSED` has no typing exercise, then the answer is 400 and nothing is written.
- AC-150: When the learner taps "Learn this word" and passes the exercises, then there are two reviews, Again and Good, and the word returns after 1 day.
- AC-151: When the learner taps "Learn this word" and leaves, then the word is offered again after 10 minutes, on any device.
- AC-152: When `INTRO` arrives for a word already started, then it is `SKIPPED` and the state does not change.
- AC-153: When a word is in two folders and is reviewed in one, then both folders show the same level and the word appears once in the review queue.

### Queue, days and limits (MEM-02)

- AC-154: When a word with an interval of 1 day or more is due at 21:00 local time, then it is offered from 00:00 that day and not at 23:59 the day before.
- AC-155: When a learning word is due in 10 minutes, then it is offered after 10 minutes, not before.
- AC-156: When the learner has started 10 new words today with a limit of 10, then no new word is offered until 00:00 local time, unless they choose "Study more".
- AC-157: When two devices each load new words at the same time and both study them, then every review is recorded; the limit may be passed, but no review is lost.
- AC-158: When 300 words are overdue with a limit of 100, then 100 are offered today, highest recall first, no new word is offered, and the answer says why.
- AC-159: When a learner returns after 60 days, then no word has been reset, and a word remembered 60 days late never gets a shorter interval than the same word remembered on time. For a word rated Again, Good, Good, Good and then Good 60 days late, the interval is longer (32.21 days instead of 14.32, fuzz off).
- AC-160: When the limit is changed, then it applies to the next queue request.
- AC-161: When a learner has 5,000 states, then the queue answers in under 500 ms on the local machine and the number of database queries does not grow with the number of words.

### Repeats, two devices, undo (MEM-02)

- AC-162: When the same review is sent 5 times, one after another or at the same moment, then there is one log row, one state change and at most 1 XP. This closes BUG-16.
- AC-194: When one request holds the same review id twice, once in upper case and once in lower case, then the answer is 400 and nothing is written. When an id is sent again in another case, then it is a `DUPLICATE`.
- AC-163: When 5 different reviews of one word arrive at the same moment, then there are 5 log rows and the state equals applying them in `reviewedAt` order.
- AC-534: When two different reviews of one word have the same `reviewedAt` to the millisecond, then the one with the smaller id is applied first, whichever arrives first. Undo accepts only the other one.
- AC-164: When reviews from two devices arrive in any order, then the final state equals the state when they arrive in order. Test with at least 100 random orders.
- AC-165: When one of 20 reviews is for a deleted word, then that one is `SKIPPED` and the other 19 are recorded.
- AC-166: When the device clock is 3 hours fast or slow, then `reviewedAt` differs from the real time by less than 5 seconds plus network time.
- AC-167: When the latest review is undone, then state, level, daily counts and "often missed" equal those before it. Undoing it again changes nothing and still answers 200.
- AC-168: When undoing a review that is not the latest for that word, or was first received more than 24 hours ago, then the answer is 409 and nothing changes.
- AC-535: When a review waited offline for 3 days and is undone 1 hour after it arrived, then the undo works. When it was first received 25 hours ago and is sent again, then undoing it answers 409.
- AC-536: When a review arrives with a `reviewedAt` of 40 days ago, then the state equals the library's result for that time, the log has it, and there is no activity, XP, minute, streak or heatmap change.
- AC-537: When a review is received exactly 72 hours after `reviewedAt`, then it counts as activity on the day it happened; 1 millisecond later it does not. A wrong device clock does not change this, because the corrected time is used.
- AC-538: When `reviewedAt` is before the account was created, then the time of creation is used. When it is at or before a reset, or at or before the last review of a converted state, then it is logged and the state does not change.
- AC-169: When undoing or sending with another person's review id, then nothing of theirs changes or is revealed.
- AC-170: When a word is reset, then it is new again, its log rows remain, and it can be learned like a new word.
- AC-171: When a word is reviewed three times in one day, then it gives 1 XP and 1 minute.
- AC-512: When a word is reviewed three times and another once in one day, then the activity list shows one row for that day with `count` 2, 2 XP and 2 minutes.
- AC-172: When writing fails halfway, then state, log and XP eligibility all stay as before.

### Time zone (MEM-04)

- AC-173: When a learner in `Asia/Ho_Chi_Minh` studies at 23:59 and 00:01, then the two belong to different days in streak, goal, heatmap and daily limits, whatever the server's time zone is. Run the test with the server in UTC and in another zone.
- AC-539: When a learner with a streak of 10 has no freeze, misses yesterday, studies today, and yesterday's reviews then arrive from another device, then the streak is 12, today stays the last active day, and more reviews today do not raise it.
- AC-540: When the missed day had used a freeze and its reviews arrive late, then the day is active, the freeze is returned (at most 5) and the streak rises by 1. Sending more reviews of that day changes nothing.
- AC-541: When late activity arrives for a day that is already active, then streak and freezes do not change.
- AC-511: When a learner in another time zone studies at a moment that is Monday for them and Sunday on the server, then their activity and heatmap show Monday, and the XP counts in the server's last week on the leaderboard.
- AC-174: When the time zone changes, then past activity stays on its day, due times do not change, and today's count of new words is kept if the local date is the same.
- AC-175: When the day has 23 or 25 hours (`America/New_York`, 2026-03-08 and 2026-11-01) or starts at 01:00 (`Africa/Cairo`, 2026-04-24), then the day's limits are right, with no missing or double day.
- AC-176: When the time zone name is unknown or is an offset such as `+07:00`, then the answer is 400.
- AC-177 (web app, built in MEM-05): When the device zone differs in automatic mode, then the stored zone is updated once when the app opens. In manual mode it is not.
- AC-178: When migration `0005` runs on existing data, then the heatmap and streak show the same days as before.

### Conversion and going back (MEM-03)

- AC-179: When converting, then every row of the conversion table gives the stage, level and interval shown, and the due time is unchanged to the millisecond.
- AC-180: When counting before and after, then learned words per learner are equal, counting a word once across folders. No learner loses a word with progress.
- AC-181: When a word is in several folders with different progress, then the highest level is kept.
- AC-182: When running the conversion twice, or again after an interruption, then no state is duplicated or overwritten.
- AC-183: When running with `--dry-run`, then nothing is written and the counts by level and merged words are printed.
- AC-184: When going back after some reviews, then the old version starts, untouched words are identical to before the conversion, and reviewed words have the new level and due time.
- AC-185 (built in MEM-02): When starting the app on a database where `vocab_user_progress` has rows and no conversion is recorded, then it stops with a message naming `pnpm memory:convert`. With an empty `vocab_user_progress`, or after a finished conversion, it starts, even if some words have no state because they were never started.
- AC-577: When a learner has 10,000 words with progress, then the conversion creates all 10,000 states, and the learners after that one are converted too.
- AC-578: When the conversion fails in a later batch of a learner, then that learner has no new state and no conversion is recorded; running it again finishes.
- AC-579: When going back with 10,000 reviewed words for one learner, then the command finishes and AC-184 still holds.

### Web app (MEM-05)

- AC-186: When flipping a flashcard, then four buttons appear after the answer is shown, each with its next interval from the backend ("10 minutes", "3 days"), and keys 1 to 4 work.
- AC-195: When a word is graded or an undo succeeds, then the answer carries the next four intervals for the new state, and the buttons show them if the word comes back in the session. Until that answer arrives, for example when offline, the buttons of that word show no interval: never an old one, and never one calculated in the web app.
- AC-187: When the connection drops during a session, then the learner can continue; the app shows that results are waiting; when it returns, or after closing and reopening the app, they are sent once. Signing in with another account on the device never sends or shows them.
- AC-188: When a review was just graded, then "Undo" is available until the next word is graded and returns the word to the session.
- AC-196: When undoing an exercise, then the learner is back at the exercise just answered, empty, with earlier correct exercises of the word kept. Hints already used in that round are still counted in the next review.
- AC-197: When the server recorded a review but its answer was lost, and the learner then undoes it, then after the connection returns the review is undone on the server too, and a later grade of the word is applied after the undo.
- AC-189: When the daily limit is reached or new words are paused because of overdue reviews, then the app says which, and offers "Study more".
- AC-198: When choosing "Study more", then up to 20 due words are offered, or up to 10 new words when none is due. When choosing "Study new words anyway" with 300 words due, then up to 10 new words are offered and no due word. The saved limits do not change.
- AC-543: When new words are paused because of overdue reviews, then the app uses the texts below, in both languages. No text says "paused", "stopped", "limit exceeded", "too many" or "behind", nothing uses a warning colour or icon, and "Study new words anyway" stays available.

  | Place | Vietnamese | English |
  | --- | --- | --- |
  | Line at the start of a session | Hôm nay ôn từ cũ trước. Từ mới sẽ tự quay lại. | Reviews come first today. New words will be back by themselves. |
  | Heading | Hôm nay ôn từ cũ trước | Reviews come first today |
  | Text | {due} từ đã đến lúc ôn. Ôn trước thì bạn giữ được những từ đã học. Khi còn {limit} từ trở xuống, từ mới sẽ tự quay lại. | {due} words are ready to review. Reviewing them first keeps what you have learned. New words come back by themselves at {limit} or fewer. |
  | Main button | Ôn từ đến hạn | Review due words |
  | Second button | Vẫn học từ mới | Study new words anyway |

- AC-544: When the pause ends, then new words are offered at the next queue request, without the learner doing anything. The line at the start of a session appears once per session and needs no press to close.
- AC-190: When opening study settings, then the learner can change both limits and the time zone mode; errors appear under the field.
- AC-191: When looking at the app in both languages, then no text mentions "temporary memory", 6 correct answers, or fixed intervals. The plant dialog (`intervalNote` in `vi.json` and `en.json` says 2 hours to 5 days) explains the new levels.

## How QA checks the algorithm (MEM-06)

1. Write a separate script that calls `ts-fsrs` directly with the configuration above. Do not import Lumen's scheduler class.
2. Send the same histories through the API and compare every step (AC-141). For state and schedule, an old `reviewedAt` lets a test simulate months without waiting; first set the test account's creation date far enough back in the test database. Streak, XP and heatmap over many days or on past dates (AC-173, AC-175) need a fake clock inside the backend's own tests. The real API has no switch for this.
3. Simulate 180 days for three learners: always correct, 85% correct, and one who stops for 60 days. Report reviews per day, the largest day, and the share of words remembered.
4. Run AC-173 to AC-175 with the server in at least two time zones.
5. Convert a copy of a database with every row of the conversion table, go back, and compare.

## Effect on existing work

| Part | Effect |
| --- | --- |
| `/due`, `/flashcards/review`, `/flashcards/review-batch` | Replaced and removed. See the contract |
| Overview, folder, topic and word APIs | Read `vocab_memory_states`; fields change as in the contract |
| `D-04`, `D-14`, `D-15` | Replaced by `D-74` |
| `D-12` | Replaced by `D-82`: one bad item no longer rejects the request |
| `D-16` | Replaced by `D-77` |
| AC-08 to AC-13, AC-117 to AC-124 | The behaviour stays; the fields and endpoints follow the new contract. AC-10 no longer has "temporary memory" |
| ENG-FE-01 | Covered by AC-187 |
| FEAT-02 | Dictation XP uses the learner's day from MEM-04 |
| UI-06 | Four rating buttons, intervals and recall percentage |
| `documents/srs-specification.md` | BA rewrites it with MEM-02 |
| Account deletion and data export (EXP) | Must include the three learner tables here |

### Seed data (SEED-05)

- Seed identifies a word by `lower(term)`, a definition by its word and `sourceRef`, and a flashcard by folder and word. It never matches by position or by generated id.
- Seed never reads or writes `vocab_user_progress`, `vocab_memory_states`, `vocab_review_logs`, `vocab_study_settings` or `vocab_memory_conversions`.
- **A word's `id` must not change, and seed must not delete words**: memory now hangs on the word and is deleted with it. This matters more than keeping flashcards.
- The local reset command (`BE/seed/reset/reset-database.ts`) must also empty the four learner tables above. It keeps `vocab_scheduler_configs`.
- Demo progress, if any, must be created by sending reviews through the application code, not by inserting rows.

## Not verified

- The spec was tried only against the library. No Lumen code, database or image was run with it.
- The Docker image has not been built on Node 24.
- That FSRS-7 predicts better than FSRS-6 or the old rules for Lumen learners. There is no data yet; the log will answer it.
- Which FSRS version Anki ships today.
- Whether a public set of expected FSRS-7 results exists. The npm package has none, so the library itself is the reference.
- Converted states are an estimate. The due time is kept, so the first review after conversion is the first real measurement.
- The daily limits, and "highest recall first" after a break, are BA choices, not measured on learners.
