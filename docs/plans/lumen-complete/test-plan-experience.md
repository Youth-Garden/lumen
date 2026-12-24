# Learner experience test plan (EXP-01 to EXP-11)

Part of `test-plan.md`; the same rules and environment apply. Source: `spec-experience.md`, AC-400 to AC-481. Written before the code exists. Sections follow the order in which the items ship.

Every screen is also opened in both themes, both languages, 1440 px and 375 px, with console and network checked, and its loading, empty and error states are forced.

## Test tools

| Need | How |
| --- | --- |
| Email | A local mail catcher that stores messages, set in the clone's `.env`. A second setting that refuses connections tests failures. Real delivery is reported as not verified |
| Google sign-in | The provider's answer is replaced in a backend test. The real one is reported as not verified |
| Time | `reviewedAt` and prepared rows. The reminder job is tested with a fake clock in backend tests, then run once for real |
| Two servers | Two API processes on one database |

## EXP-11, with BUG-12 and BUG-18

| Case | Pass when |
| --- | --- |
| New device opens a deep link with a query, both languages, and changes language on `/welcome` (AC-400) | Lands on the same address in the chosen language |
| Return address: the list in AC-401, plus `///evil.test`, `/ /evil.test`, a tab or line break after the first slash, `/en//evil.test`, `/%2F%2Fevil.test`, `/en/login`, 5,000 characters | Overview, or a page of this app. The browser never sends a request to `evil.test` |
| The same list through email and Google sign-in, and after an expired session | Same |
| Session expires on a folder page, in Settings with unsaved text, and in the middle of a session (AC-402) | Same page after sign-in; results in the session are kept |
| Search both dictionaries for notification text (AC-403) | None |

## EXP-10 and EXP-05

- Counts at the end of a session are compared with the review log: one word three times, one undone, one skipped (AC-404).
- Goal missed, reached exactly, passed; streak 0; finish at 06:30 and 00:01 local time (AC-405, AC-406).
- A database is prepared for each row of the button table. The button is pressed every time and must lead to something that is not empty (AC-408).
- Forecast API fails, is slow, or the device is offline with results waiting (AC-409, AC-410).
- Forecast is compared with a direct query and with the queue: word in two folders, hidden folder, due at 23:30 and 00:30, days of 23 and 25 hours (AC-423 to AC-425).
- 300 due, limit 100, 20 done: 80 on the card and 300 in the line (AC-426). 5,000 words: under 300 ms (AC-428).

## EXP-01

| Case | Pass when |
| --- | --- |
| Finish; skip at each step; close halfway; press Back in the browser; reload on step 3 | Answers as in AC-411 to AC-413 |
| Each goal row, then learn every new word offered (AC-414) | Goal reached. Limits, goal and minutes read from the database |
| Select each of the four choices with mouse, keyboard and screen reader, in Vietnamese and English, at 375 and 1440 px, both themes (AC-550) | The line below shows 50, 100, 200 and 300 and changes with the choice. It is visible before Continue, has no warning colour or icon, and is announced |
| Read all text of the four choices in both languages (AC-551) | Minutes are labelled as the daily goal; nothing says or implies they are the time needed |
| Existing learner with activity; one with an account but no activity (AC-415) | The first never sees `/start` and nothing changes; the second sees it |
| B1, C2 and "Not sure" against SQL counts; a set with no words; no set at all (AC-416, AC-422) | Same order as the query |
| B1 learner studies until every new word is used (AC-417) | Order checked over the whole set; words are not hidden |
| Two devices, two accounts in one browser, set in use deleted (AC-418) | Separate choices; first suggestion used |
| API fails on finish; finish pressed twice; finish on two devices at once (AC-419) | One result, nothing half saved |
| Keyboard only, 375 px (AC-421) | Every step completed, focus on the new title |

## EXP-02

- One prepared learner meets all six conditions. Each condition is then broken alone, and nothing may be sent (AC-429, AC-430).
- Fake clock: 5 minutes before, at the time, 1:59 and 2:01 after; 23:00 with a server stop across midnight; both time zones on days when the clock changes (AC-431, AC-433).
- Two servers run the job at the same moment, 20 runs: one delivery row and one message per channel.
- The server stops between sending and recording: no second email.
- Unsubscribe: open the link only, press the button, one-click request, wrong token, token used twice, token of a deleted account. Wrong and valid tokens give the same answer in similar time (AC-435, AC-436).
- The message is read as text and HTML in both languages: no word, name or progress; both headers are present.
- Three days without opening: one notification with the current number (AC-434).

## EXP-04

- Ten refreshes keep one row (AC-455). Two and five tabs with an expired token: one refresh (AC-459, AC-504).
- Another person's session id, an unknown id, the current one: 404, 404, 409, nothing changed (AC-457).
- Sign out all others while a new device signs in, 50 runs: never signed in but unlisted (AC-458).
- Expired sessions disappear within a day; ones that end in 1 second or later stay. The job runs on two servers at once and during a refresh of the same session, 50 runs (AC-574).
- Migration `0016` on a copy with live sessions: they refresh, and no old token is left in any column, dump or log (AC-460).

## EXP-03

This item removes data for good, so it runs only on databases made for the test.

| Case | Pass when |
| --- | --- |
| Marked values for persons A and B in every table; export A | Equal to A's rows, none of B's, and no token, code or IP of B (AC-441, AC-442) |
| 5,000 words and 100,000 reviews | File is complete JSON; memory grows by less than 100 MB; other requests are still answered (AC-443) |
| Delete A | Search every column of every table and every Redis key for id, email, name and phone. Hashes of all other rows are equal (AC-445, AC-446) |
| Codes: wrong, expired, sign-in code, sixth try, code of another account, an older code | Nothing deleted (AC-447) |
| Last two admins delete at once, 50 runs | One admin left (AC-448) |
| Reviews, a new folder, a refresh and an export arrive during deletion, 50 runs | No row left; 401 on the other device (AC-449) |
| A database error at each step of the deletion | Dump equal to before (AC-450) |
| Same email signs in again; another person signs in on the device | Empty account; no trace, including waiting reviews and local storage (AC-451, AC-452) |
| Add a table with `userId` in the clone | The coverage test fails (AC-453) |

| Close each dialog with X, `Escape` and a click outside, also with a code typed in and while a request is running (AC-566) | Nothing deleted, focus back on "Delete account"; X has a name; the code field has focus when the second dialog opens; there is no Cancel button (`D-98`) |
| Replace, remove and delete with a stored picture; an address typed by hand that points to another person's stored picture; storage failing three times; the save itself failing (AC-573) | Only the file of the saved key is deleted, after the change is saved. The account change stays when storage fails, and the log has only the key |

## EXP-07

- Report from word details and in a session: same word, same result, focus returns (AC-464).
- Same report twice at once; 20 and 21 reports at once; hidden word; "Other" without a note; 500 and 501 characters; HTML in the note (AC-465 to AC-467, AC-471).
- The admin answer is searched for the reporter's id, name and email (AC-468).
- Close while a new report arrives, 20 runs: the new one stays open (AC-470).

## EXP-06 and EXP-08

- The privacy page is compared line by line with the database columns, outside hosts found in code and in the network log, cookies, and local and session storage. The table goes into `qa-report.md` (AC-474).
- Both legal pages and `/help` open signed out, on a new device, with printing and with a link to a section (AC-473, AC-478).
- Each help section is followed step by step in both languages (AC-477).

- Before the listed items are finished, `/privacy` and `/terms` answer 404 in both languages and no link, menu, email or sign-in text leads to them. The line under the sign-in button appears only when both exist (AC-575).
- When the pages are about to appear, QA repeats the comparison at that commit, searches for blanks in capitals and checks that "Draft" shows (AC-576).

## Interface texts (AC-561, AC-567)

- `vi.json`, emails and notifications are searched for "đóng băng" and "khiên": none is left for a streak freeze, which is always "lượt giữ chuỗi" (AC-567).

- A script reads the tables under "Interface texts" in `spec-experience.md` and compares each text with both dictionaries, the email templates and the notifications. Missing, extra and different texts are listed.
- Every text with a number is rendered in both languages with 0, 1, 2 and 1,000, and read.
- Dates and times follow the chosen language and the learner's time zone, not the browser's.
- Long texts at 375 px in both languages: nothing is cut or overlaps.

## EXP-09

The nine scenarios run at both widths and in both languages, each at least once in dark (AC-480). Scenarios 1, 3 and 8 run again with only the keyboard (AC-481). For scenario 1, time and number of presses are measured.

## Free-form pass

Emoji and right-to-left text in the note; two tabs in `/start`; change the time zone between two reminders; delete the account while a session is open in another tab; press "Download my data" several times quickly; change language on every new page.
