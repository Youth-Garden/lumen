# Memory test plan (MEM-06)

Part of `test-plan.md`; the same rules and environment apply. Source: `spec-memory.md` (AC-141 to AC-191, AC-194 to AC-198, AC-511, AC-512, AC-534 to AC-541) and "Study and memory" in `api-contract.md`. Written before the code exists.

## Independence

- The expected values come from a QA script that calls `ts-fsrs` 6.0.1 directly, with the configuration copied by hand from the spec. It imports nothing from Lumen.
- The library is checked first against the numbers in AC-144 and AC-159. If they differ, the spec or the script is wrong and comparison stops there.
- Every comparison goes through the real API and reads the stored state from Postgres. `memory` in the answer is not enough, because it is rounded and has no stability or difficulty.

## 1. Algorithm

| Case | Data | Pass when |
| --- | --- | --- |
| Step by step (AC-141, AC-143) | 500 histories from a fixed seed, 1 to 30 reviews. Mix: on time, early, late, same day, 60 days late; all four ratings through `SELF_RATING` | After each step due time, interval, stage, counters and the three memory values are equal, with no tolerance. Sending one review per request also proves save and read back |
| Same histories in one request | 50 of them, sent as one batch | Same final state as step by step |
| Fuzz | Reference uses `<userId>:<wordId>` as `cardId` | Equal with fuzz on; 100 words learned together do not all return on one day |
| Order of ratings (AC-142) | `nextIntervals` for every state above | again ≤ hard ≤ good ≤ easy, and equal to the library |
| Known sequence (AC-144) | Again, then Good on each due date | The seven intervals in the criterion, fuzz off, in the reference and in the backend's own test |
| Configuration (AC-145, AC-146) | Change one value in the QA clone; search for imports and formulas | A test turns red; `ts-fsrs` is imported in one class only |

Reviews are sent with a past `reviewedAt` and the real `sentAt`, so months are simulated without waiting or changing clocks. The account's creation date is moved back in the test database first, because a review cannot be older than the account (AC-538).

## 2. From exercise to rating

One request per row of the table in the spec, then the log is read (AC-148). Also:

- `PASSED` without `TYPING`, `rating` inside an `EXERCISE`, no `kind`, 0 and 201 reviews, `hintsUsed` −1 and 51, `answerMs` over the limit: 400 and no row written (AC-149).
- Hint while learning gives Good; the same hint in the review stage gives Hard.
- Learn this word, pass, and return after one day (AC-150); leave after the introduction and return after 10 minutes on a second sign-in (AC-151); `INTRO` on a started word is `SKIPPED` (AC-152).

## 3. Repeats and order

| Case | Runs | Pass when |
| --- | ---: | --- |
| Same review 5 times: in a row, at once, across two sessions (AC-162) | 20 | One log row, one change, 1 XP. Closes BUG-16 |
| 5 different reviews of one word at once (AC-163) | 20 | 5 rows; state equals the reference in `reviewedAt` order |
| 12 reviews from two devices in random order (AC-164) | 100 | Final state and every `stateBefore`/`stateAfter` equal the ordered run |
| Two reviews with the same `reviewedAt`, in both arrival orders and at once (AC-534) | 20 | The smaller id is applied first; undo accepts only the other |
| Late review at or before a reset, or at or before the last review of a converted state (AC-538) | 10 | Logged, state unchanged |
| Review dated before the account existed (AC-538) | 1 | The creation time is used |
| Review from 40 days ago (AC-536) | 1 | State equals the reference; no XP, minute, streak or heatmap change |
| Received 72 hours after `reviewedAt`, and 1 ms later, also with a wrong device clock (AC-537) | 1 each | Counts on the day it happened; does not count |
| Same id in two letter cases: one request, two requests (AC-194) | 1 each | 400 and nothing written; `DUPLICATE` |
| One deleted word among 20 (AC-165) | 1 | 1 `SKIPPED`, 19 recorded |
| Device clock 3 hours fast or slow, and a `reviewedAt` in the future (AC-166) | 1 each | Within 5 seconds plus network time; never after the server clock |
| Database error while writing the log, the state and the activity (AC-172) | 3 | Nothing changed. Uses a trigger, as for AC-82 |

## 4. Undo and reset

- Undo restores state, level, daily counts, "often missed" and `dueAt` exactly; the second undo answers 200 and changes nothing (AC-167).
- Undo, then grade again on the same day: no second XP (AC-171).
- Undo a review that is not the latest, one first received 25 hours ago and sent again since, one from another account, an unknown id: 409, 409, 404, 404; the two 404 answers are identical (AC-168, AC-169, AC-535).
- A review that waited 3 days offline can be undone 1 hour after it arrived (AC-535).
- Undo and a new review of the same word at the same moment, 20 runs: the result equals one of the two orders, never a mix.
- Reset a new word, a learned word and a word of another person's folder (AC-170).

## 5. Queue and limits

- Two folders share a word: one state, one queue entry, same level in both (AC-153). Remove it from one folder, then from both, then add it again: the state is kept.
- 21:00 rule at 23:59 and 00:00 local time; the 10-minute step at 9:59 and 10:01 (AC-154, AC-155). Due times are set in the test database.
- Limits 0, 10, 100, changed during the day, and passed with two devices (AC-156, AC-157, AC-160).
- 300 overdue words: 100 offered, order by recall compared with the reference, `REVIEW_BACKLOG`; then "Study more" and "Study new words anyway" (AC-158, AC-198).
- 5,000 states: under 500 ms after a warm-up; statements counted in the Postgres log for 50 and 5,000 states (AC-161).
- `topic` without `folderId`, another person's folder, unknown mode: 400, 404, 400.

## 6. Days and time zones

The server runs three times, with `TZ` set to `UTC`, `Asia/Ho_Chi_Minh` and `America/New_York`. Results must be identical.

Streak and XP on past dates (including AC-173, AC-175 and AC-539 to AC-541) need a fake clock, so they are checked by the backend's tests. QA reads those tests, runs them in the three zones, and breaks the code once to see them fail. The API covers what falls within 72 hours.

| Case | Checked |
| --- | --- |
| 23:59 and 00:01 in Ho Chi Minh City (AC-173) | Streak, goal, heatmap, activity list, limits |
| Monday for the learner, Sunday on the server (AC-511) | Heatmap shows Monday; leaderboard counts last week |
| New York 2026-03-08 and 2026-11-01, Cairo 2026-04-24 (AC-175) | No missing or double day |
| Late activity on a missed day, on a day saved by a freeze, on a day already active (AC-539 to AC-541) | Streak, freezes, last active day; more reviews change nothing |
| Zone changed during the day, both directions (AC-174) | Past days, due times, count of new words |
| `+07:00`, unknown name, 65 characters, empty (AC-176) | 400 and nothing saved |
| Three reviews of one word and one of another in a day (AC-512) | One row: `count` 2, 2 XP, 2 minutes |
| Migration `0005` on a copy with history (AC-178) | Heatmap and streak before and after are equal |

## 7. Conversion and going back

A database with every row of the conversion table, a word in three folders with different levels, a level 5 word on each side of 90 days, and a learner with no progress.

1. Start the app before converting: it stops and names the command (AC-185, checked with MEM-02).
2. `--dry-run`: database dump unchanged, counts printed (AC-183).
3. Convert: stage, level and interval per row, due time equal to the millisecond, learned words per learner equal (AC-179 to AC-181).
4. Stop it halfway with a kill, run it again, then once more (AC-182).
5. Review, reset and undo some words, go back, start the old build, compare every row (AC-184).
6. One learner with 10,000 words, and others after that learner: all 10,000 states exist and equal the table, and the later learners are converted too (AC-577). Also 4,300, 4,400 and an exact multiple of the batch size, and one more.
7. A trigger makes a later batch of one learner fail: that learner has no new state and no conversion is recorded, earlier learners stay converted, and running it again finishes (AC-578).
8. Review all 10,000 words of one learner, then go back: the command finishes and every row is compared as in step 5 (AC-579).

## 8. Simulation

180 days for three learners: always correct, 85% correct, and one who stops for 60 days. 10 new words a day, default limits, fixed seed. Run on the reference and compared with the API for 20 days of each learner.

Reported: reviews per day, largest day, share of words remembered at the end, days with paused new words. This is information for BA, not pass or fail, except: no reset, no more than the daily limit offered, and no word lost.

## 9. Web

- Flashcard buttons with intervals from the backend, keys 1 to 4 (AC-186); after grading and undo the intervals change; offline no interval is shown (AC-195).
- Connection lost in the session, tab closed, browser reopened, another account signed in on the same device (AC-187). Each review is counted once in the log.
- Answer lost after the server recorded it, then undo, then grade again (AC-197).
- Undo in choice and typing with a hint used (AC-188, AC-196).
- Both limit messages, "Study more", settings with bad values (AC-189, AC-190).
- Search both languages for old wording, then read the plant dialog (AC-191).
- Second card of the same kind plays its own audio (AC-501).
- Both themes, both languages, 1440 px and 375 px, console and network.

## Free-form pass

Close the tab in the middle of a word; two tabs in one session; press keys 1 to 4 quickly several times; change folder while results wait; delete the folder being studied on another device; change the device clock during a session.

## Questions for BA, answered

1. Same `reviewedAt`: the smaller review id comes first (AC-534).
2. The 24 hours for undo start when the server first received the review (AC-535).
3. The schedule accepts a review of any age. XP, minutes, streak, heatmap and ranking count it only within 72 hours, on the day it happened (AC-536 to AC-538).
