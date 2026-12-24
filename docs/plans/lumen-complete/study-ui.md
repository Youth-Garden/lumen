# Study session: UI guide

Author: UI, 2026-12-24. For MEM-05. Covers AC-186 to AC-191 and AC-195 to AC-198 of `spec-memory.md`; the API is "Study and memory" in `api-contract.md`.
Code read at frontend `29d65d8`. `STUDY/` = `frontend/apps/web/src/features/study/`.

## 1. Mockup

Open `study-mockup/study.html` in a browser. It works with mouse and keyboard, and the list at the bottom switches states. Data is made up.
URL: `?state=<name>&theme=light|dark&lang=vi|en`; `clean=1` hides the list.

| Group | `state` |
| --- | --- |
| Cards | `front`, `back`, `intro`, `intro-back`, `typing`, `wrong` |
| Undo and network | `offline`, `undo-failed`, `finished`, `finished-more` |
| Limits | `backlog-info`, `new-limit`, `review-limit`, `backlog`, `both`, `none`, `new-off` |
| Other | `loading`, `error`, `settings`, `settings-error`, `levels` |

The mockup shows layout and behaviour. Build it with uikit components, not by copying its CSS. The level button stands in for the existing plant.

## 2. Screen from top to bottom

| Part | Content |
| --- | --- |
| Header, 56 px | Leave (X), progress bar, waiting results if any, study settings |
| Status line, at least 44 px | The last graded word and "Undo", or a notice. The space is always reserved, so the card never jumps |
| Title row | "Flashcards" or "New word", and the plant |
| Card | At most 500 px wide and 370 px high; shrinks on short screens |
| Answer area, 76 px | "Show answer", then the rating buttons in the same place |

- The save icon becomes an X. Each word is saved as soon as it is graded, so there is nothing to save when leaving.
- The four buttons stay in one row at 375 px. Do not wrap them into two rows.
- No shortcut labels below 768 px.

## 3. Rating buttons (AC-186)

| Key | Vietnamese | English | Sent | Button variant |
| --- | --- | --- | --- | --- |
| 1 | Quên | Again | `AGAIN` | `destructive-soft` |
| 2 | Khó | Hard | `HARD` | `warning-soft` |
| 3 | Nhớ | Good | `GOOD` | `success-soft` |
| 4 | Dễ | Easy | `EASY` | `info-soft` |

- Two lines: the name (16 px), then the interval (12 px). The key is a small `Kbd` before the name on desktop.
- The first three variants come from UI-02. Add `info-soft` in the same way. Text contrast is at least 4.5 on all four, in both themes, up to the pressed state.
- Buttons exist only after the answer is shown. Do not hide them with `opacity-0`; today they still receive focus.
- "Show answer" is a real button, so the card can be used without a mouse. Tapping the card also flips it.
- **Ignore ratings for 250 ms after the flip.** The buttons appear where "Show answer" was, so a double tap would grade the word by accident.
- Grading moves to the next word at once; sending happens in the background.

### Interval text

Use `Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' })`, which gives "3 ngày" and "3 days" with correct plurals. No translation keys are needed.

| Seconds | Shown as |
| --- | --- |
| Under 1 hour | Minutes, at least 1 |
| Under 1 day | Hours |
| Under 30 days | Days, rounded |
| Under 365 days | Months, at most one decimal (days ÷ 30.44) |
| 365 days or more | 1 year |

Two buttons may show the same text. Do not change the numbers to make them differ.

**A word seen again in the same session (AC-195).** Use the `nextIntervals` returned by the last grading or undo of that word. Until that answer arrives, for example when offline, show its buttons without the interval line. Never show the old numbers and never calculate them in the web app (AC-146). Keep the button height, so the row does not jump when the numbers arrive.

## 4. New words

The introduction has two buttons after the answer is shown:

| Key | Vietnamese | English | Sent |
| --- | --- | --- | --- |
| 1 | Đã biết từ này | Already known | `INTRO`, `KNOWN` |
| 2 or Enter | Học từ này | Learn this word | `INTRO`, `LEARN` |

"Nhớ tạm" is removed, with its handler, key `3` and the constants in `STUDY/constants/review.ts`. Exercises look the same as today.

## 5. Undo (AC-188, AC-196, AC-197)

- The status line shows what was recorded, for example "agreement: Good, 8 days", and "Undo" with key `Z`. It stays until the next word is graded, not for a few seconds.
- The interval in the status line is first the one on the button, then `memory.intervalDays` once the answer arrives. The two can differ a little. With neither, show only the rating.
- It also stays on the "Session finished" screen, so the last word can be corrected.
- After a wrong typed answer, the feedback drawer has "Undo and retype", because most of these are typing slips.
- `Z` does nothing while typing in a field. The button is always reachable with Tab.

| What was undone | Where the learner returns |
| --- | --- |
| A flashcard rating | The same card, answer already shown, so the right button can be pressed |
| Introduction | The same card, answer already shown |
| An exercise | The exercise just answered, empty. Earlier correct exercises of that word are kept |

- After undoing a typing exercise, the hint button continues from the hints already used: "Hint (1)", not "Hint (3)". They still count.
- Undo also removes the copy of the word that was queued to come back, and restores progress and the missed-word count.
- The next answer is a new review with a new id.

**What is sent**

| State of the review | On undo |
| --- | --- |
| Never tried to send | Drop it from the waiting list. Send nothing |
| Being sent | Wait for the answer, then send the undo |
| Recorded | Send the undo |
| Send was tried and failed on the network | The server may have it. Keep the review and queue, in this order: the review, the undo, any later review of that word |

**What the learner sees**

| Result | Shown |
| --- | --- |
| Undone, or queued while offline | The word returns at once; "Undone: agreement" is announced. A queued undo is part of the waiting count in the header |
| 5xx while online | "Could not undo. Try again." The button stays and the session does not move |
| 409 `VOCAB_REVIEW_NOT_UNDOABLE` or 404, online | "This can no longer be undone." The button goes away |
| The same errors for a queued undo, sent later | "One undo could not be recorded: agreement." Shown once in the status line; the session goes on |

## 6. Connection lost (AC-187)

- Learning continues without a dialog. The status line says once: "You are offline. Keep going, results are kept on this device."
- The header shows an icon with the number of waiting results until they are sent. On desktop it also says "waiting". It has a full accessible label.
- When all are sent, the number disappears. No success message.
- "Session finished" says how many results are waiting. Leaving is allowed.
- 400 `VALIDATION_ERROR`: "Some results could not be recorded." Do not retry by itself.
- `SKIPPED` shows nothing.
- When the next words cannot be loaded, show the error state with "Try again". Graded words stay in the waiting list.

## 7. Daily limits (AC-189, AC-198)

Shown when the queue is empty, and at the end of a session. Read everything from `summary`; the web app does not count.

| Case | Condition | Heading | Main button | Second button |
| --- | --- | --- | --- | --- |
| New words off | `newPerDay = 0`, no reviews offered | New words are turned off | Change the limit | Study more |
| New words done | `newPausedReason = DAILY_LIMIT` | You have learned your 10 new words today | Done | Study more |
| Reviews done | `isReviewLimitReached` | You have reviewed 100 words today | Done | Study more |
| Both done | Both of the above | You are done for today | Done | Study more |
| Reviews first | `REVIEW_BACKLOG` and reviews are still offered | Reviews come first today | Review due words | Study new words anyway |
| Nothing due | No limit reached, `dueCount = 0` | Nothing to review | Learn new words, if `newCount > 0` | Review early (`AHEAD`) |

- Check the cases from top to bottom, except that "Both done" goes before the two single ones.
- If `REVIEW_BACKLOG` and the review limit are both true, show "Reviews done". Its text says how many due words are left and that progress is kept.
- "Done" comes first. The limit is there to protect the learner, so "Study more" is clear but not pushed.
- When a session starts without new words because of a backlog, the status line says once: "Reviews come first today. New words will be back by themselves." All texts for this case are in AC-543 of `spec-memory.md`; never write "paused", "too many" or "behind".
- Never blame the learner for a break or a backlog, and do not use warning colours here.

| Button | Request |
| --- | --- |
| Study more, `dueCount > 0` | `mode=REVIEW&limit=20&ignoreDailyLimits=true` |
| Study more, `dueCount = 0` and `newCount > 0` | `mode=NEW&limit=10&ignoreDailyLimits=true` |
| Study new words anyway | `mode=NEW&limit=10&ignoreDailyLimits=true` |

- Do not send `newLimit` with these. They start one session and do not change the setting. When it ends, the same screen returns and they can be chosen again.
- Say what comes next in small text under the button: "20 due words" or "10 new words", or fewer when fewer are left. After "You have learned your 10 new words today", the learner may otherwise expect new words and get reviews.
- When `dueCount` and `newCount` are both 0, hide "Study more".

## 8. Settings and plant dialog

**Settings (AC-190).** Add "Daily limits" to the study settings dialog and link to it from the Settings page.
- Two number fields, 0 to 100 and 10 to 1,000, with the range under each. An error replaces that line, is linked with `aria-describedby`, and focus moves to the field.
- "Use the time zone of this device" is a `Switch`. When it is off, a searchable list of time zones appears. The zone in use and "A new study day starts at 00:00" are always shown.
- "Save" sends the limits and the time zone. If one of them fails, keep the dialog open with what was typed and say which part failed.
- After saving, the new limits apply to the next queue request, not to the open session.

**Plant dialog (AC-191).** Replace the long text with one table and two sentences, as in `state=levels`. Remove `intervalNote`, `masteryNote` and the `level*Time` texts that give fixed intervals.

| Level | Vietnamese | English | Next review |
| ---: | --- | --- | --- |
| 1 | Mới học | Learning | Under 1 day |
| 2 | Bắt đầu nhớ | Familiar | 1 to 2 days |
| 3 | Nhớ lâu | Remembered | 3 to 6 days |
| 4 | Thuộc lòng | Proficient | 7 to 29 days |
| 5 | Thông thạo | Mastered | 30 days or more |

"Nhớ tạm", "Tạm nhớ" and "Temporary" are still used as level 2 names in several places: line 275 and line 645 of both message files, and `level2Title` and `stageLevel2` in `vi.json`. All become the names above.

## 9. Keyboard and screen readers

| Key | Action |
| --- | --- |
| Space | Show the answer; flip back |
| 1 to 4 | Rate; on a new word 1 and 2 |
| Z | Undo |
| U, K, Ctrl | Audio, as today |
| Escape | Leave, with the existing confirmation |

- When focus is on a button, Space and Enter activate that button only. Holding a key down acts once.
- After the flip, focus moves to the first rating button; after grading, to "Show answer"; on a limit or finish screen, to the heading.
- The rating group is labelled "How well did you remember?". The status line is a polite live region.
- `confirmExitDescription` changes to: "Words you have graded are saved. A word you are in the middle of will start again."

## 10. Work for FE

| File | Change |
| --- | --- |
| `STUDY/components/study-view.tsx` (350 lines) | Split; the project limit is 300 lines. Move the answer area and the status line out |
| `STUDY/components/study-rating-bar.tsx` (new) | Four buttons and intervals |
| `STUDY/components/study-status-line.tsx` (new) | Last review, undo, notices |
| `STUDY/components/study-limit-view.tsx` (new) | Section 7 |
| `STUDY/components/study-rating-button.tsx` | Variants instead of colour classes; second line; `Kbd` |
| `STUDY/components/study-flashcard.tsx` | Drop the flip hint; one example sentence on the back; hidden face `inert` |
| `STUDY/components/study-header.tsx` | X, waiting count |
| `STUDY/components/study-completed.tsx` | Undo, waiting results, limit text and "Study more" |
| `STUDY/components/study-feedback-drawer.tsx` | "Undo and retype" |
| `STUDY/components/study-settings-dialog.tsx`, `features/settings` | Section 8 |
| `STUDY/constants/shortcuts.ts`, `STUDY/hooks/use-study-shortcuts.ts` | Keys in section 9 |
| `mastery-flower-dialog.tsx`, `en.json`, `vi.json` | Section 8 |
| uikit | `info-soft`; `Kbd` (also needed by the admin app); icon for "offline" |

`info-soft`, the other soft variants and the token values depend on UI-02. If MEM-05 is ready first, ask the Lead for the order rather than writing raw colours.

## 11. What was checked

The mockup ran in headless Edge: all 22 states at 375×812, 375×667, 768×1024 and 1440×900, Vietnamese in light and English in dark, 176 views. No sideways overflow, no cut button text, no text under 12 px, no button under 44 px on phones, and no need to scroll. Flip, the 250 ms guard, keys 1 to 4, undo on a card and from the finish screen, typing `z` in a field, the time zone field and Escape worked. Contrast of the rating colours was calculated from the tokens.

Not checked: screen readers, a real phone, long words and long definitions, and the 409, 404 and 400 messages, which are described but not drawn.
