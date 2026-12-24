# Spec: learner experience

Author: BA-2, 2026-12-24. Code read at backend `a2b05b1` and frontend `29d65d8`, with uncommitted work of other roles present.
Numbers: AC-400 to AC-499, D-150 to D-179. Migrations: `0014` to `0018`.
Items: `EXP-01` to `EXP-09` from `backlog.md`, plus two new ones found while walking the flow, `EXP-10` and `EXP-11`.

Paths: `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`, `WEB/` = `frontend/apps/web/src/`.

## Goal

A new person starts learning a suitable word within two minutes of signing in, knows when to come back, is reminded if they want, and can leave with their data.

## Scope

- Getting started, reminders, export and deletion, signed-in devices, upcoming reviews, legal pages, reporting errors, help, end of session, and return to the right page after sign-in.

## Out of scope

- The review schedule, ratings, daily limits, offline queue and undo: `spec-memory.md`, MEM-05.
- Leaderboard, badges, activity list: `spec-progress.md`.
- Layout, colours, phone menu: `ui-direction.md`.
- Admin screens other than the report list in EXP-07: `spec-admin.md`.
- Browser push, friends, a placement test, changing the account's email.

## The flow today

Walked through in code, not in a browser.

| Step | What happens | Problem | Item |
| --- | --- | --- | --- |
| 1. First visit | Any address redirects to `/welcome` to choose a language | The address asked for is lost. A reminder link opened on a new device would lead to the overview | EXP-11 |
| 2. Sign in | Email code or Google. The first sign-in creates the account | No terms or privacy text. The return address comes from the URL and is used without checking, so a crafted link can send a person elsewhere after signing in | EXP-06, EXP-11 |
| 3. After sign-in | The overview, full of zeros: streak 0, 0 due, empty charts | Nothing says what to do first. The main button leads to the word page | EXP-01 |
| 4. Choose words | `/vocabulary` silently selects the first folder in the list | The learner never chose it. The choice is kept in the browser: lost on another device, and shared by every account on this one | EXP-01 |
| 5. Choose a goal | Default 15 minutes a day | A word gives at most 1 minute a day, and the default limit is 10 new words. **On the first day a new learner can reach only 10 of 15 minutes** | EXP-01 |
| 6. First session | Introduction, choice, typing | Covered by MEM-05 | — |
| 7. End of session | A congratulation and one button that closes the screen | Always shows a streak of at least 1 and today as completed, even if the goal is not met. Does not say when the words return. "Today" is the UTC date, so a session before 07:00 in Vietnam counts as the day before | EXP-10 |
| 8. Come back | Nothing brings the learner back. The card "Enable notifications" only flips its own label to "Notifications enabled" | **The app claims to do something it does not** | EXP-11, EXP-02 |
| 9. After a break | MEM-02 spreads overdue words | The overview shows the full backlog, such as 300, though 100 are offered | EXP-05 |
| 10. All words started | "Learn new" has nothing to offer | No suggestion of another set | EXP-10 |
| 11. Something is wrong | No way to report a wrong meaning or ask for help | | EXP-07, EXP-08 |
| 12. Session in two tabs | Each tab refreshes the token by itself; the second one uses a token already replaced | The learner can be signed out while studying | EXP-04 |
| 13. Leave | No export, no deletion | Personal data cannot be taken or removed | EXP-03 |

## Priority

Value is for the learner. Cost is relative: S is one or two files' worth of logic, M one screen or API group, L several of both.

| Order | Item | Value | Cost | API | Migration | Why here |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | EXP-11 Right page after sign-in; remove the false switch | High | S | No | No | Fixes a security hole and an untrue message. Can start now |
| 2 | EXP-10 End of session | High | S | No new; uses EXP-05's | No | Seen after every session; decides whether people return |
| 3 | EXP-01 Getting started | High | L | Yes | `0014` | Every new learner passes here |
| 4 | EXP-05 Upcoming reviews | Medium | S | Yes | No | Its API gives EXP-10 the "comes back tomorrow" line, so its backend goes first |
| 5 | EXP-02 Reminders | High | L | Yes | `0017` | Brings people back; needs email working and the language from `0014` |
| 6 | EXP-03 Export and deletion | Medium | L | Yes | `0015` | Few use it, but **required before real users** |
| 7 | EXP-06 Terms and privacy | Low | S | No | No | **Required before real users**; describes what EXP-02 and EXP-03 really do |
| 8 | EXP-04 Devices | Medium | M | Yes | `0016` | Its session part also serves admin work, so the backend should go early |
| 9 | EXP-07 Report an error, contact | Medium | M | Yes | `0018` | Improves words for everyone |
| 10 | EXP-08 Help | Medium | S | No | No | Must describe the finished behaviour |
| 11 | EXP-09 Full check | — | M | No | No | Last |

Migration numbers are fixed so items can ship in any order. Each file depends only on files up to `0010`; a gap in the numbers is normal.

## EXP-11. Return to the right page, and no false switch

**Return address**

- `proxy.ts` passes the address, including its query, through `/welcome` and `/login`. An expired session does the same.
- One shared function checks it before use. Accepted: a path that starts with one `/`, has no `\` or control character, stays on the same origin after parsing with `URL`, and is not `/login` or `/welcome`. Anything else becomes the overview.
- Choosing another language on `/welcome` replaces the language part of the address.

**False switch:** delete `NotificationPromptCard` and its text keys now. EXP-02 brings a real invitation.

- AC-400: When opening `/vocabulary/due?x=1` on a device never used before, then after choosing a language and signing in the learner is on that address, in the chosen language.
- AC-401: When the return address is `https://evil.test`, `//evil.test`, `/\evil.test`, `/%5Cevil.test`, `javascript:alert(1)` or `/login`, then the learner lands on the overview, for both email and Google sign-in.
- AC-402: When a session expires on a folder page and the learner signs in again, then the same folder page opens.
- AC-403: When searching the web app, then no text offers or claims notifications until EXP-02 ships.

## EXP-10. End of session

The screen answers three questions in this order: what did I do, when do these words return, what now. The states drawn in `study-mockup/` stay; this item adds the content below.

| Part | Content |
| --- | --- |
| Done | New words and reviewed words of this session. A word counts once |
| Return | From the forecast: "12 words come back tomorrow", or the first later day that has words |
| Goal | Minutes today against the goal, and the streak, both as the server reports them |
| To practise | Words answered wrong in this session, as today |

One main button, chosen by the first matching row:

| Situation | Main button | Second |
| --- | --- | --- |
| More due words can be offered today | Review more | Done |
| New words can still be offered today | Learn more, up to 5 words | Done |
| Every word in the set has been started | Choose another folder | Done |
| Otherwise | Done | Study more, as in AC-189 |

After the **first session ever**, one line below invites the learner to set a reminder (when EXP-02 is in). It does not appear again once used or dismissed.

- AC-404: When a session ends, then the counts equal the reviews recorded for that session, with a word answered three times counted once and an undone word not counted.
- AC-405: When the goal is not reached, then the screen does not show today as completed, and a streak of 0 is shown as 0.
- AC-406: When finishing at 06:30 in Vietnam, then the screen uses that local day.
- AC-407: When words are due tomorrow, then the number equals the forecast for tomorrow; when none are due within 7 days, the line is absent.
- AC-408: When each row of the button table applies, then its button appears and leads to a session or screen that is not empty.
- AC-409: When results are still waiting to be sent, then the screen says so and shows neither the return line nor server totals that would be out of date.
- AC-410: When the forecast or progress request fails, then the counts and the Done button still work.

## EXP-01. Getting started

After the first sign-in the learner sees four short steps on one page, `/start`, with progress and Back. Language was already chosen on `/welcome`.

| Step | Question | Default | Stored as |
| --- | --- | --- | --- |
| 1 | "How much English do you know?" A1 to C2 with one plain sentence each, or "Not sure" | Not sure | `level` |
| 2 | "What do you want to learn?" Up to 3 suggested sets, and "See all folders" | First suggestion | `currentFolderId` |
| 3 | "How much a day?" Four choices below | Normal | `newPerDay` and daily goal |
| 4 | Summary and the button "Learn your first 5 words" | — | `onboardedAt` |

| Choice | New words a day | Goal in minutes |
| --- | ---: | ---: |
| Light | 5 | 5 |
| Normal | 10 | 10 |
| Serious | 20 | 20 |
| Intense | 30 | 30 |

- The review limit is set together with the choice: 10 times the new words, at least 100, so 100, 100, 200 and 300. With a fixed 100, the two larger choices would hold back new words most days (`D-94`).
- The goal is never larger than the number of new words, so it can be reached on the first day.
- Reviews grow over the first weeks, so the step says so before the learner chooses (`D-94`). One line under the choices changes with the selected one. `{count}` is 10 times the new words: 50, 100, 200 or 300. All texts of this page are in "Interface texts".
- "Skip" on any step keeps the answers given, uses defaults for the rest, and opens the overview. It is not asked again.
- Answers are saved together at the end, or on Skip. Closing the page halfway saves nothing, and `/start` appears at the next visit.
- The first session has 5 new words whatever the choice, so it ends in a few minutes.
- Afterwards each answer can be changed in Settings or on the word page.
- People who had any study activity before this ships are treated as finished and never see `/start`.

**Suggesting a set.** System folders are ordered by the share of their words at the chosen level or one level above, then by name. With "Not sure", the order is by average frequency rank, most common first. Folders without words are left out.

**Order of new words.** With a level set, new words below it come after the others, so a B1 learner does not start with "the". They are moved back, not hidden. Words with no level count as suitable. This applies when studying a whole folder; inside a topic the topic's order is kept. It extends the order in `spec-memory.md`, "Daily limits".

**Set in use.** `currentFolderId` replaces `lumen_selected_folder_id` in the browser. On the first load after release, a valid browser value is sent once if the server has none, then the key is removed. If the folder is deleted, the first suggestion is used.

- AC-411: When a new account signs in, then `/start` opens; after finishing or skipping it never opens by itself again, on any device.
- AC-412: When finishing the steps, then a session with 5 new words from the chosen set starts at once.
- AC-413: When skipping at step 1, 2 or 3, then the given answers are kept, defaults fill the rest, and the overview opens.
- AC-414: When a learner chooses any row of the goal table and learns all new words offered on the first day, then the daily goal is reached.
- AC-545: When finishing or skipping getting started, then `reviewsPerDay` is the larger of 100 and 10 × `newPerDay`, at most 1,000. The backend calculates it; the request does not carry it. Changing the limits later in Settings does not calculate it again.
- AC-550: When selecting each of the four choices, then the line under them shows 50, 100, 200 or 300 reviews, in both languages. It is visible before continuing, uses no warning colour or icon, and a screen reader reads it when the choice changes.
- AC-551: When reading the four choices, then the minutes are labelled as the daily goal. No text says or implies that they are the time needed each day.
- AC-415: When an existing learner with activity signs in after release, then `/start` does not open and their goal, limits and set do not change.
- AC-416: When choosing B1, then the suggested sets follow the ordering rule, checked against counts in the database.
- AC-417: When a B1 learner studies a set, then no A1 or A2 word is introduced while a new word at B1 or above, or without a level, remains.
- AC-418: When choosing a set on one device, then another device uses it on the next load; two accounts on one browser keep separate choices.
- AC-419: When saving fails, then the answers stay on screen and can be sent again; nothing is half saved.
- AC-420: When opening `/start` after finishing, then the overview opens.
- AC-421: When using only the keyboard, or a 375 px screen, then every step can be completed without sideways scrolling, and focus moves to the new step's title.
- AC-422: When no system set exists, then step 2 explains it and lets the learner continue, and the button of step 4 opens the Today page instead of a session.

## EXP-05. Upcoming reviews

- The overview shows a small chart of the next 7 days, today first. Today includes overdue words. Each day has its number as text, not only a bar; today's number is read by screen readers only (`D-92`).
- The chart counts words by their current due date. Reviews done meanwhile will add more; a line under the chart says "Based on what you have learned so far".
- The main review card (UI-11) shows **how many reviews are offered today**: due words limited by what is left of the daily review limit. With a larger backlog, one line says "300 words are waiting. We spread them over the next days." This keeps the rule of one large number.
- A learner with no started words sees the button to learn instead of an empty chart.

- AC-423: When comparing with the study queue, then today's number equals `dueCount`, and each word is counted once even if it is in several folders.
- AC-424: When a word is due at 23:30 or 00:30 local time with an interval of a day or more, then it counts on its local day.
- AC-425: When a word is only in a folder the learner can no longer see, then it is not counted.
- AC-426: When 300 words are due with a limit of 100 and 20 already reviewed today, then the card shows 80 and the backlog line shows 300.
- AC-427: When a session ends, then the chart and the card are up to date without a reload.
- AC-428: When a learner has 5,000 words, then the API answers in under 300 ms on the local machine.

## EXP-02. Reminders

Follows `D-86`. Settings has a "Reminders" section: in the app on or off, by email on or off, time, and weekdays. Both channels are off at first; the invitation after the first session turns on the app channel and offers email as a separate choice.

**When a reminder is sent.** All must be true:

1. The channel is on, and today is a chosen weekday in the learner's time zone.
2. The local time has reached the chosen time, by at most 2 hours, on the same local day. After a longer server stop, that day is skipped.
3. At least one word is due and the daily review limit is not used up.
4. The learner has not studied today.
5. The account is not locked.
6. For email: the learner studied within the last 14 days. After that, email pauses until they study again; the settings screen says so.

**In the app:** one notification that opens the review page. A new reminder replaces the previous one, read or unread, so they do not pile up.

**By email:** in the learner's language: how many words are due, one button to the review page, and the unsubscribe link. No words, name or progress details. Headers `List-Unsubscribe` and `List-Unsubscribe-Post` let the mail program unsubscribe with one click. The link in the text opens a page with one button, because link scanners open links by themselves. Neither needs a sign-in.

**Sending.** A job runs every 5 minutes with `@nestjs/schedule` (also needed by `spec-admin.md`). Before sending it inserts a delivery row; the unique key allows one per person, day and channel, however many servers run. A failed email is tried up to 3 times within the 2 hours. If the server stops between sending and recording, the email is not sent again: a missed reminder is better than two.

- AC-429: When all conditions hold, then exactly one reminder per chosen channel is created that local day, also with two servers running the job at once.
- AC-430: When any single condition fails, then nothing is sent. Test each condition by itself.
- AC-431: When two learners in `Asia/Ho_Chi_Minh` and `America/New_York` both choose 20:00, then each is reminded at 20:00 local time, including on days when the clock changes.
- AC-432: When the time zone or the chosen time changes after today's reminder, then no second one is sent that day.
- AC-433: When the server was down at the chosen time and returns within 2 hours, then the reminder is sent; later than that, it is not.
- AC-434: When three days pass without opening the app, then there is one reminder in the notification list, with the current number.
- AC-435: When a mail program sends the one-click request, or the learner presses the button on the page, then email reminders are off at once without signing in. Opening the link alone changes nothing.
- AC-436: When the unsubscribe token is wrong, then the answer is the same as for a valid one and nothing changes.
- AC-437: When the last study day was more than 14 days ago, then no email is sent; after the next session it starts again.
- AC-438: When the email service fails, then other learners still get theirs, and no address appears in the log.
- AC-439: When saving a time that is not on the half hour, or no weekday with a channel on, then the error appears under the field.
- AC-440: When pressing a reminder, then the review page opens with those words, also after signing in on a new device.

## EXP-03. Export and deletion

### Export

Settings → "Your data" → "Download my data". One JSON file, `lumen-data-<date>.json`, with readable field names and a `readme` field explaining each part.

| Part | Contents |
| --- | --- |
| `account` | Email, name, phone, avatar address, sign-in method, Google account id, language, time zone, created date, role names |
| `settings` | Goal and its history, limits, level, set in use, reminders |
| `sessions` | Device, IP, signed in, last used |
| `folders` | Private folders with topics and words |
| `memory`, `reviews` | State per word; the full review log. Words by term as well as id |
| `progress` | Streak, XP, badges, freezes, activities |
| `dictation` | Attempts |
| `notifications`, `reports` | Own notifications and error reports |

Never included: tokens, unsubscribe token, sign-in codes, other people's data, internal audit entries, the storage key of the picture. Lock time and reason are listed as left out, because unlocking clears them and a locked person cannot export (`D-99`).

### Deletion

1. Settings → "Your data" → "Delete account". The dialog lists what will be lost, offers the export, and says it cannot be undone.
2. "Send code" emails a 6-digit code used only for this. A sign-in code does not work here, nor the reverse.
3. Neither dialog has a Cancel button: X, `Escape` and a click outside close it and change nothing (`D-98`). While the deletion runs, the dialog cannot be closed.
4. With the correct code, everything in the table below happens in one transaction.
5. The device clears its Lumen data except language and theme, and the sign-in page confirms the deletion.

| Data | On deletion |
| --- | --- |
| `iam_users`, sessions, roles | Deleted. Roles go first, under the lock and last-admin rule in `spec-rbac.md` |
| Learning profile, goal history, activities, dictation attempts, notifications, reminders, reminder deliveries | Deleted |
| Memory states, review log, study settings, **and the old `vocab_user_progress`** | Deleted. The old table is unused by the app but still holds personal data |
| Private folders, their topics and cards | Deleted |
| System folders the person created as staff | Kept; `authorId` becomes `null` |
| Error reports | Kept without the person: `userId` and `note` become `null` |
| Admin audit entries, `created_by`, `updated_by` | Kept. They hold only an id that no longer leads to anyone |
| Codes in Redis | Deleted |
| The stored copy of the profile picture | Deleted right after the transaction, by the key saved on the account (`D-99`) |

**No leftovers.** Most tables hold `userId` without a foreign key, so a review arriving during deletion could write rows for a person who no longer exists. Migration `0015` adds foreign keys to `iam_users` with `ON DELETE CASCADE`. They are created `NOT VALID`, so old orphan rows do not block the migration; new ones become impossible. The migration prints how many orphans exist and deletes none. A write that breaks the key answers 401, like any request from a deleted account. `iam_user_roles` keeps `RESTRICT` on purpose.

A test lists every column named `userId` or `authorId` in the database. Each must have such a key, or be in a short list of exceptions with a reason, and must be covered by the export or listed as left out. A new table therefore cannot be forgotten.

- AC-441: When exporting, then each part equals the database for that person, and marked values of another person in the same tables do not appear.
- AC-442: When searching the file, then no token, code or unsubscribe token is found.
- AC-443: When a person has 5,000 words and 100,000 reviews, then the file downloads fully and server memory grows by less than 100 MB.
- AC-444: When exporting a fourth time within an hour, then the answer is 429 and the screen says when to try again.
- AC-445: When deletion succeeds, then a search of every table and Redis for the person's id, email, name and phone finds only the ids allowed in the table above.
- AC-446: When deleting, then other learners' data, system words and system folders are unchanged. Compare row hashes before and after.
- AC-447: When the code is wrong, expired, a sign-in code, or was tried 5 times, then nothing is deleted.
- AC-573: When the picture is replaced or removed, by the person or by staff, or the account is deleted, then the file with the key saved on that account is deleted after the change is saved, and no other file. An address typed by hand never leads to a deletion, even if it points to another person's stored picture. When storage fails three times, then the account change stays and the log has the key only.
- AC-566: When closing either dialog with X, `Escape` or a click outside, then nothing is deleted and focus returns to "Delete account". X has a name for screen readers. "Delete for good" is not focused when the second dialog opens; the code field is.
- AC-448: When the last active admin deletes the account, or the last two do so at once, then one active admin remains and the refused one gets 409 `IAM_LAST_ADMIN`.
- AC-449: When reviews from another device arrive during or after deletion, then no row is left behind and that device returns to the sign-in page.
- AC-450: When deletion fails halfway, then the account is exactly as before.
- AC-451: When the person signs in again with the same email, then a new empty account starts with getting started.
- AC-452: When another person signs in on that device, then nothing of the deleted account is shown or sent, including waiting reviews.
- AC-453: When a table with `userId` is added without a key and an export decision, then the test fails.
- AC-454: When the email cannot be sent, then the dialog says so and the account stays.

## EXP-04. Signed-in devices

- Settings → "Devices" lists browser and system ("Chrome on Windows"), when signed in, and last used. This device is marked and comes first. IP addresses are not shown.
- Each other device has "Sign out". One button signs out all other devices.

**One row per sign-in.** Today a refresh deletes the session row and makes a new one, so the sign-in time and id are lost. From now on refresh updates the same row. The access token carries the row's id as `sid`, and each request checks that the row exists, in the same query that reads the user (`spec-rbac.md`, AC-218). Signing out a device therefore works at once. This replaces the `sessionsRevokedAt` column in `spec-admin.md`.

**Stored tokens.** The refresh token is stored as plain text today. Migration `0016` replaces it with its SHA-256 hash, computed in SQL, so nobody is signed out.

**Several tabs.** The web app refreshes inside a browser lock (`navigator.locks`) and reads the stored token again once it has the lock, so only one tab refreshes.

- AC-455: When refreshing ten times, then the list still has one row for this device, with the first sign-in time and a new last-used time.
- AC-456: When signing out another device, then its next request answers 401 and its refresh fails.
- AC-457: When sending the id of another person's session, then the answer is 404 and nothing changes.
- AC-458: When signing out all others, then only this device stays signed in, and a device signing in at the same moment is either listed or refused, never signed in but unlisted.
- AC-459: When two tabs meet an expired token together, then one refresh is sent and both stay signed in.
- AC-460: When migration `0016` runs, then signed-in people can still refresh, and the table has no usable token.
- AC-461: When an access token from before the release is used, then the answer is 401, the web app refreshes once, and the person notices nothing.
- AC-462: When sessions have expired, then they are not listed.
- AC-574: When a session has expired, then its row, with IP address and device, is gone within a day, also when nobody uses it again. The job uses `@nestjs/schedule`, may run on two servers at once, and never deletes a session that is still valid.
- AC-463: When the browser cannot be recognised, then the row says "Unknown device" and can still be signed out.

## EXP-07. Report an error, and contact

### Report a word

- "Report an error" in the word details, and on the answer panel after an answer. Reporting does not end the session or change the answer.
- Choose what is wrong: meaning, example, pronunciation or audio, picture, level, other. A note of up to 500 characters is optional, and required for "other". The form asks not to include personal information.
- One open report per person, word and reason. At most 20 a day.

**In the admin app** (Content, permission `vocabulary.review`): `/vocabulary/reports` lists reports grouped by word, most reported first, using the shared table in `spec-admin.md`. A person opens the word editor from there, then marks the reports "Fixed" or "Not an error". Content does not see who reported. The person who reported gets one notification with the result.

### Contact

Settings, Help and the locked-account message show the address in the `supportEmail` setting (`spec-admin.md`) as an email link. When the setting is empty, nothing is shown.

- AC-464: When reporting during a session, then the session continues at the same word with the same result.
- AC-465: When the same person reports the same word and reason again while the first is open, then there is still one report and the answer is still success.
- AC-466: When sending the 21st report of the day, then the answer is 429 with a clear message.
- AC-467: When reporting a word the person cannot see, then the answer is 404.
- AC-468: When Content opens the list, then the API returns no name, email or id of the person who reported.
- AC-469: When 5 people report one word, then it is one row with 5 reports; closing it closes all 5, writes one audit entry and notifies each person once.
- AC-470: When a new report arrives while Content is closing the group, then that new report stays open.
- AC-471: When a note contains HTML, then it is shown as plain text.
- AC-472: When `supportEmail` is empty, then no contact link or empty space is shown anywhere.

## EXP-06. Terms and privacy

- Pages `/terms` and `/privacy` in both languages, open without signing in and without choosing a language first. They work with the menu closed and can be printed.
- Under the sign-in button: "By continuing, you agree to the Terms and the Privacy Policy", with links. Settings links to both.
- The text is in `content/terms.*.md` and `content/privacy.*.md`; `content/README.md` explains the format. The page shows "Draft" until the owner approves (`D-88`). The operator's name and contact are left as marked blanks for the owner.

The privacy page must state: what is stored (the parts in the export table); why; that name, avatar and XP appear on the leaderboard; that Google receives a request when signing in with Google; that the email provider receives the address and message; where uploaded images are kept; that staff can see limited data, and that viewing contact details is logged; how long data is kept; how to export and delete; what remains after deletion; cookies and browser storage used; that part of the Vietnamese text is written by AI.

- AC-473: When opening either page signed out on a new device, then it opens at once in the browser's language.
- AC-474: When comparing the privacy page with the database, the outside services in code and browser storage, then nothing stored or sent is missing from the page, and nothing on the page is untrue. QA keeps the comparison in the report.
- AC-475: When the owner has not approved, then "Draft" is visible on both pages in both languages.
- AC-476: When switching language, then the same page opens in the other language with the same sections.
- AC-575: When EXP-02, EXP-03, EXP-04, EXP-07 or any other item marked Spec or Mixed in `content/privacy-evidence.md` is not finished, then `/privacy` answers 404, and no link or text in the app leads to it. The same holds for `/terms` until EXP-03 and FEAT-03 are finished. The line under the sign-in button appears only when both pages do.
- AC-576: When the pages are about to appear, then BA has checked every statement again at that commit, replaced the wording of the gaps closed by `D-99`, and removed what was not built. A page that still has a blank in capitals keeps "Draft", and real users are not invited before the owner has filled the blanks.

## EXP-08. Help

- `/help` for learners, open without signing in, linked from the menu and Settings. Sections: starting; how a session works; the four ratings; why words come back and what the plants mean; daily limits and returning after a break; goal, streak and freezes; studying offline; reminders; your data; reporting an error and contact.
- Each section has its own address, such as `/help#ratings`. The plant dialog and the study settings link to the right section instead of repeating it.
- The text describes only what the app does. Numbers such as limits come from the same constants as the app where possible.
- The guides for the four admin roles are `ADM-DOC-01` in `spec-admin.md` and are not repeated here.

- AC-477: When following each section step by step on the finished app, then every button, name and number matches, in both languages.
- AC-478: When opening `/help#ratings` directly, then that section is visible and focused.
- AC-479: When searching both dictionaries, then no old rule remains (fixed intervals, 6 correct answers, "temporary memory").

## EXP-09. Checking the whole loop

QA runs this with new accounts, at 375 px and 1440 px, in Vietnamese and English, light and dark. Time is moved with `reviewedAt` and prepared data, not by waiting.

| # | Scenario | Must see |
| ---: | --- | --- |
| 1 | New person, email sign-in, all steps, first session, end screen | First word shown within 2 minutes and 12 presses after signing in, without the time to receive the code |
| 2 | New person who skips everything | A clear next action on the overview |
| 3 | Next day, from the reminder email on another device | Review page with the due words after sign-in |
| 4 | Connection lost in mid-session, app closed, opened again | Nothing lost, nothing counted twice |
| 5 | Back after 60 days with 300 due | 100 offered, the reason explained, no email during the pause |
| 6 | Every word of a small set started | Another set suggested |
| 7 | Report a word, Content fixes it, the learner is told | The corrected word appears in the next session |
| 8 | Export, delete, sign in again | Empty new account |
| 9 | Two accounts, one browser, one after the other | No trace of the first account |

- AC-480: When running the nine scenarios in all combinations of width and language, with dark theme at least once each, then all pass with no new console or server error.
- AC-481: When running scenarios 1, 3 and 8 with only the keyboard, then all steps can be completed.

## Data

New columns and tables. Entities extend `BaseEntity` unless noted.

| File | Item | Change |
| --- | --- | --- |
| `0014` | EXP-01 | `iam_users.language` varchar(2) not null default `vi`. `vocab_study_settings`: `level` varchar(2) null, `currentFolderId` uuid null with foreign key `ON DELETE SET NULL`, `onboardedAt` timestamptz null. For everyone with an activity: create the settings row if missing, with the default limits, and set `onboardedAt` to now. `learning_profiles.dailyGoalMinutes` default becomes 10; existing rows do not change |
| `0015` | EXP-03 | Foreign keys to `iam_users` as described; `vocab_folders.authorId` becomes nullable with `ON DELETE SET NULL` |
| `0016` | EXP-04 | `iam_sessions`: `refreshTokenHash` varchar(64) unique, filled from `refreshToken`, which is then dropped; `lastUsedAt` timestamptz, filled from `created_at`; the key to `iam_users` becomes `CASCADE` |
| `0017` | EXP-02 | `reminder_settings`, `reminder_deliveries`; `notifications.path` varchar(255) null and `notifications.kind` varchar(20) null |
| `0018` | EXP-07 | `content_reports` |

- Private folders must be deleted **before** the user row; otherwise `SET NULL` would leave them without an owner. A check constraint allows a null `authorId` only on shared folders, so a mistake stops the deletion instead of leaving data behind.
- `0015` cannot cover tables created by later files; those add their own keys.
- `notifications.path` is also in `0012` of `spec-admin.md`. Whichever file is written second leaves it out.

**`reminder_settings`**: `userId` primary key, `inAppEnabled`, `emailEnabled` boolean default false, `localTime` time default `20:00`, `weekdays` smallint[] default all seven (1 is Monday), `unsubscribeToken` uuid unique.

**`reminder_deliveries`**: primary key (`userId`, `localDate`, `channel`), `status` (`PENDING`, `SENT`, `FAILED`), `attempts`, `created_at`. Rows older than 90 days are deleted by the same job.

**`content_reports`**: `userId` null, foreign key `ON DELETE SET NULL`; `wordId` with `ON DELETE CASCADE`; `reason`; `note` varchar(500) null; `status` (`OPEN`, `FIXED`, `REJECTED`); `closedAt`, `closedBy`. Unique (`userId`, `wordId`, `reason`) where `status = 'OPEN'`. Deletion of an account clears `note` before the user row goes.

## Interface texts

BA wrote these on 2026-12-24. FE and BE copy them as they are; a text not listed here or in an approved part of `ui-texts.md`, or one that does not fit, goes back to BA.

- **Folder:** "set" in this document is a folder in the app, so every text says "thư mục" / "folder".
- **Numbers:** `{count}` and similar are ICU arguments. The tables show the English plural; 1 uses the singular ("1 word comes back tomorrow"). Vietnamese has one form.
- **Dates and times** follow the chosen language and the learner's time zone.
- A `·` separates several texts of one row; it is not shown.
- Texts that already exist in the dictionaries, such as "Thử lại", reuse their key.

- AC-561: When comparing both dictionaries, the emails and the notifications with these tables, then every text exists in both languages and matches. In English, the numbers 0, 1 and 2 give correct sentences.
- AC-567: When searching `vi.json`, then a streak freeze is called "lượt giữ chuỗi" everywhere, and neither "đóng băng" nor "khiên" remains for it.

### EXP-01, `/start`: every step

| Place | Vietnamese | English |
| --- | --- | --- |
| Tab title | Bắt đầu | Getting started |
| Back button, screen reader | Quay lại | Back |
| Progress, screen reader | Bước {step} trong 4 | Step {step} of 4 |
| Leave the questions | Bỏ qua | Skip |
| Main button, steps 1 to 3 | Tiếp tục | Continue |
| While saving | Đang lưu… | Saving… |
| Saving failed, heading | Chưa lưu được lựa chọn của bạn | Could not save your choices |
| Saving failed, text | Các lựa chọn vẫn còn đây. Kiểm tra mạng rồi thử lại. | Your choices are still here. Check your connection and try again. |
| Button after an error | Thử lại | Try again |

### EXP-01, step 1: level

The row shows the code (A1 to C2) as its name and the sentence below it. "Not sure" comes first.

| Place | Vietnamese | English |
| --- | --- | --- |
| Question | Bạn biết tiếng Anh đến đâu? | How much English do you know? |
| Not sure, chosen first | Chưa rõ | Not sure |
| Under "Not sure" | Bắt đầu với những từ thông dụng nhất. | Start with the most common words. |
| A1 | Tôi biết vài từ và câu chào đơn giản. | I know a few words and simple greetings. |
| A2 | Tôi nói được về những việc quen thuộc hằng ngày. | I can talk about familiar, everyday things. |
| B1 | Tôi xoay xở được khi đi du lịch và kể được chuyện của mình. | I can get by when travelling and talk about my experiences. |
| B2 | Tôi trò chuyện thoải mái và hiểu ý chính của bài viết khó. | I can talk comfortably and follow the main ideas of difficult texts. |
| C1 | Tôi dùng tiếng Anh linh hoạt trong công việc và học tập. | I use English flexibly at work and in my studies. |
| C2 | Tôi hiểu gần như mọi thứ tôi đọc và nghe. | I understand almost everything I read and hear. |

### EXP-01, step 2: folder

"See all folders" opens the full list inside the step, so no answer is lost.

| Place | Vietnamese | English |
| --- | --- | --- |
| Question | Bạn muốn học gì? | What do you want to learn? |
| Under a folder name | {count} từ | {count} words |
| Added when a level was chosen | {count} từ hợp trình độ của bạn | {count} words that suit your level |
| Show the rest | Xem tất cả thư mục | See all folders |
| No folders, heading | Chưa có thư mục nào | No folders yet |
| No folders, text | Bạn cứ tiếp tục và chọn thư mục sau ở trang Từ vựng. | You can continue and choose a folder later on the Vocabulary page. |
| Loading failed | Không tải được danh sách thư mục. | Could not load the folders. |
| The chosen folder was deleted meanwhile | Thư mục này không còn nữa. Hãy chọn thư mục khác. | This folder no longer exists. Choose another one. |

### EXP-01, step 3: daily amount

| Place | Vietnamese | English |
| --- | --- | --- |
| Question | Mỗi ngày học bao nhiêu? | How much a day? |
| 5 new words | Nhẹ | Light |
| 10 new words, chosen first | Vừa | Normal |
| 20 new words | Nghiêm túc | Serious |
| 30 new words | Dồn sức | Intense |
| New words, in each row | {count} từ mới | {count} new words |
| Goal, in each row | Mục tiêu ngày: {minutes} phút | Daily goal: {minutes} minutes |
| Line under the choices (AC-550) | Sau vài tuần, mỗi ngày bạn có thể ôn khoảng {count} lượt, nên sẽ lâu hơn những ngày đầu. Bạn đổi mức lúc nào cũng được. | After a few weeks you may have about {count} reviews a day, so it will take longer than the first days. You can change this at any time. |

### EXP-01, step 4: summary

| Place | Vietnamese | English |
| --- | --- | --- |
| Heading | Bạn đã sẵn sàng | You are ready |
| Level | Trình độ | Level |
| Folder | Thư mục | Folder |
| No folder chosen | Chọn sau | Choose later |
| Amount | Mỗi ngày | Each day |
| Value of the amount | {count} từ mới, mục tiêu {minutes} phút | {count} new words, goal of {minutes} minutes |
| Text above the button | Phiên đầu chỉ có 5 từ và mất vài phút. Bạn có thể đổi các lựa chọn này sau. | The first session has only 5 words and takes a few minutes. You can change these choices later. |
| Main button | Học 5 từ đầu tiên | Learn your first 5 words |
| Main button when no folder exists | Về trang Hôm nay | Go to Today |

### EXP-10, end of session

A count of 0 is left out, not shown as "0 new words". The streak may show 0 (AC-405).

| Place | Vietnamese | English |
| --- | --- | --- |
| Heading | Đã hoàn thành phiên học | Session finished |
| New words | {count} từ mới | {count} new words |
| Reviewed words | {count} từ đã ôn | {count} words reviewed |
| Return, tomorrow | {count} từ quay lại vào ngày mai. | {count} words come back tomorrow. |
| Return, later day | {count} từ quay lại vào {date}. | {count} words come back on {date}. |
| Goal | Hôm nay: {minutes}/{goal} phút | Today: {minutes}/{goal} minutes |
| Goal reached | Đã đạt mục tiêu hôm nay | Goal reached today |
| Streak | Chuỗi {days} ngày | {days}-day streak |
| Words answered wrong | Từ cần luyện thêm | Words to practise |
| Every word started | Bạn đã bắt đầu học mọi từ trong thư mục này. | You have started every word in this folder. |
| Button: more due words | Ôn tiếp | Review more |
| Button: more new words | Học thêm {count} từ mới | Learn {count} more new words |
| Button: all words started | Chọn thư mục khác | Choose another folder |
| Button: finish | Xong | Done |
| Button: beyond the limit | Học thêm | Study more |
| Results waiting | {count} kết quả đang giữ trên máy này và sẽ được gửi khi có mạng. | {count} results are kept on this device and will be sent when you are back online. |
| Forecast failed | Không tải được lịch ôn. | Could not load the schedule. |
| Invitation after the first session | Bạn có muốn Lumen nhắc ôn bài không? | Would you like Lumen to remind you to review? |
| Invitation, buttons | Đặt lời nhắc · Để sau | Set a reminder · Not now |

### EXP-05, upcoming reviews

As in the dashboard mockup.

| Place | Vietnamese | English |
| --- | --- | --- |
| Heading | Sắp tới | Coming up |
| Chart, screen reader | Số từ cần ôn trong 7 ngày tới | Words to review in the next 7 days |
| First column | Nay | Today |
| Under the chart | Tính theo những từ bạn đã học. | Based on what you have learned so far. |
| Nothing due | 7 ngày tới chưa có từ nào cần ôn. Học thêm từ mới để có lịch ôn. | Nothing to review in the next 7 days. Learn new words to fill your schedule. |
| Large backlog, on the main task | Còn {count} từ đang chờ. Lumen chia ra các ngày tới. | {count} words are waiting. We spread them over the next days. |
| Loading failed | Không tải được lịch ôn. | Could not load the schedule. |

### EXP-02, reminder settings

Weekday buttons read the full day name to a screen reader.

| Place | Vietnamese | English |
| --- | --- | --- |
| Section | Lời nhắc | Reminders |
| Rule, under the heading | Lumen chỉ nhắc khi có từ cần ôn và hôm đó bạn chưa học. | Lumen reminds you only when words are due and you have not studied that day. |
| App switch | Trong ứng dụng | In the app |
| Under the app switch | Hiện trong mục Thông báo. | Shown in Notifications. |
| Email switch | Qua email | By email |
| Under the email switch | Gửi đến {email}. | Sent to {email}. |
| Email on pause | Bạn đã nghỉ hơn 14 ngày nên email đang tạm ngừng. Email sẽ gửi lại sau phiên học tới. | You have been away for more than 14 days, so emails are on hold. They start again after your next session. |
| Time | Giờ nhắc | Time |
| Under the time | Theo múi giờ {timeZone}. | In the time zone {timeZone}. |
| Weekdays | Ngày nhắc | Days |
| Weekday buttons | T2, T3, T4, T5, T6, T7, CN | Mon, Tue, Wed, Thu, Fri, Sat, Sun |
| Wrong time | Chọn giờ chẵn hoặc giờ rưỡi, từ 05:00 đến 23:00. | Choose a full or half hour from 05:00 to 23:00. |
| No weekday | Chọn ít nhất một ngày. | Choose at least one day. |
| Saved | Đã lưu lời nhắc. | Reminders saved. |
| Saving failed | Chưa lưu được lời nhắc. Hãy thử lại. | Could not save the reminders. Try again. |
| Invitation dialog, heading | Đặt lời nhắc ôn bài | Set a review reminder |
| Invitation dialog, email choice | Gửi cả email | Send an email too |
| Invitation dialog, button | Bật lời nhắc | Turn on reminders |

### EXP-02, the reminder and unsubscribing

The notification and email texts belong to the backend; the page belongs to the web app.

| Place | Vietnamese | English |
| --- | --- | --- |
| Notification, title | Đến giờ ôn từ | Time to review |
| Notification, text | {count} từ đang chờ bạn ôn. | {count} words are ready to review. |
| Email, subject and heading | {count} từ đang chờ bạn ôn | {count} words are ready to review |
| Email, button | Ôn ngay | Review now |
| Email, why it was sent | Bạn nhận email này vì đã bật lời nhắc trong Lumen. | You get this email because you turned on reminders in Lumen. |
| Email, link | Ngừng nhận email nhắc | Stop reminder emails |
| Page, heading | Ngừng nhận email nhắc? | Stop reminder emails? |
| Page, text | Lời nhắc trong ứng dụng không thay đổi. | Reminders in the app do not change. |
| Page, button | Ngừng nhận email | Stop emails |
| Page, done | Lumen sẽ không gửi email nhắc nữa. Bạn có thể bật lại trong Cài đặt. | Lumen will not send reminder emails any more. You can turn them on again in Settings. |
| Page, failed | Chưa ngừng được. Hãy thử lại. | That did not work. Try again. |

### EXP-03, your data

| Place | Vietnamese | English |
| --- | --- | --- |
| Section | Dữ liệu của bạn | Your data |
| Export button | Tải dữ liệu của tôi | Download my data |
| Under the export button | Một tệp JSON gồm tài khoản, tiến độ, thư mục riêng và lịch sử ôn. | One JSON file with your account, progress, private folders and review history. |
| While preparing | Đang chuẩn bị tệp… | Preparing the file… |
| Export failed | Chưa tải được dữ liệu. Hãy thử lại. | Could not download your data. Try again. |
| Too many exports | Bạn đã tải 3 lần trong một giờ. Thử lại lúc {time}. | You have downloaded 3 times within an hour. Try again at {time}. |
| Delete button | Xóa tài khoản | Delete account |
| Dialog, heading | Xóa tài khoản của bạn? | Delete your account? |
| Dialog, before the list | Bạn sẽ mất vĩnh viễn: | You will lose for good: |
| List, 1 | Tiến độ và lịch ôn của mọi từ | Your progress and review schedule for every word |
| List, 2 | Thư mục riêng và các từ đã lưu trong đó | Your private folders and the words saved in them |
| List, 3 | Chuỗi ngày, lượt giữ chuỗi, XP và huy hiệu | Your streak, streak freezes, XP and badges |
| List, 4 | Kết quả nghe chép, thông báo và cài đặt | Your dictation results, notifications and settings |
| Dialog, warning | Không thể hoàn tác việc này. | This cannot be undone. |
| Dialog, export offer | Tải dữ liệu trước khi xóa | Download your data first |
| Send the code | Gửi mã | Send code |
| Code sent | Đã gửi mã đến {email}. Mã dùng được trong 10 phút. | We sent a code to {email}. It works for 10 minutes. |
| Code field | Mã 6 chữ số | 6-digit code |
| Final button | Xóa vĩnh viễn | Delete for good |
| Wrong or expired code | Mã không đúng hoặc đã hết hạn. Kiểm tra lại hoặc gửi mã mới. | The code is wrong or has expired. Check it or send a new one. |
| Too many codes | Bạn đã yêu cầu quá nhiều mã. Hãy thử lại sau 10 phút. | You have asked for too many codes. Try again in 10 minutes. |
| Email failed | Chưa gửi được mã. Tài khoản của bạn vẫn còn nguyên. | Could not send the code. Your account is unchanged. |
| Last admin | Bạn là quản trị viên duy nhất đang hoạt động. Hãy thêm một quản trị viên khác trước. | You are the only active admin. Add another admin first. |
| Deletion failed | Chưa xóa được. Tài khoản của bạn vẫn còn nguyên. | Could not delete the account. It is unchanged. |
| Sign-in page, afterwards | Đã xóa tài khoản của bạn. | Your account has been deleted. |
| Email, subject | Mã xóa tài khoản Lumen | Code to delete your Lumen account |
| Email, text | Nhập mã {code} để xóa tài khoản. Mã dùng được trong 10 phút. | Enter {code} to delete your account. It works for 10 minutes. |
| Email, not requested | Nếu bạn không yêu cầu, hãy bỏ qua email này. Tài khoản của bạn không thay đổi. | If you did not ask for this, ignore this email. Your account stays as it is. |

### EXP-04, devices

| Place | Vietnamese | English |
| --- | --- | --- |
| Section | Thiết bị | Devices |
| Name | {browser} trên {system} | {browser} on {system} |
| Unknown browser | Thiết bị không rõ | Unknown device |
| Mark | Thiết bị này | This device |
| Signed in | Đăng nhập {date} | Signed in {date} |
| Last used | Dùng gần nhất {time} | Last used {time} |
| Button | Đăng xuất | Sign out |
| Button, screen reader | Đăng xuất {device} | Sign out {device} |
| All others | Đăng xuất mọi thiết bị khác | Sign out all other devices |
| Done, one | Đã đăng xuất {device}. | Signed out {device}. |
| Done, all others | Đã đăng xuất các thiết bị khác. | Signed out all other devices. |
| Failed | Chưa đăng xuất được. Hãy thử lại. | Could not sign out the device. Try again. |
| Loading failed | Không tải được danh sách thiết bị. | Could not load the devices. |

### EXP-07, reporting and contact

| Place | Vietnamese | English |
| --- | --- | --- |
| Open the form | Báo lỗi | Report an error |
| Form, heading | “{term}” sai ở đâu? | What is wrong with “{term}”? |
| Reasons | Nghĩa · Ví dụ · Phát âm hoặc âm thanh · Hình ảnh · Trình độ · Khác | Meaning · Example · Pronunciation or audio · Picture · Level · Other |
| Note | Ghi chú (không bắt buộc) | Note (optional) |
| Note for "other" | Mô tả lỗi | Describe the error |
| Under the note | Tối đa 500 ký tự. Đừng ghi thông tin cá nhân. | Up to 500 characters. Do not include personal information. |
| No reason chosen | Chọn chỗ bị sai. | Choose what is wrong. |
| Note missing for "other" | Hãy mô tả lỗi. | Describe the error. |
| Button | Gửi | Send |
| Sent | Đã gửi báo lỗi. Cảm ơn bạn. | Report sent. Thank you. |
| Daily limit | Hôm nay bạn đã gửi 20 báo lỗi. Hãy gửi tiếp vào ngày mai. | You have sent 20 reports today. You can send more tomorrow. |
| Word gone | Không tìm thấy từ này. | This word was not found. |
| Sending failed | Chưa gửi được. Hãy thử lại. | Could not send the report. Try again. |
| Notification, fixed | Đã sửa từ “{term}”. Cảm ơn bạn đã báo lỗi. | “{term}” has been corrected. Thank you for reporting it. |
| Notification, not an error | Lumen đã xem lại từ “{term}” và giữ nguyên nội dung. | We checked “{term}” and kept it as it is. |
| Contact link | Liên hệ hỗ trợ | Contact support |
| Admin, page | Báo lỗi từ vựng | Word reports |
| Admin, columns | Từ · Lý do · Số báo lỗi · Mới nhất | Word · Reasons · Reports · Latest |
| Admin, status | Đang mở · Đã sửa · Không phải lỗi | Open · Fixed · Not an error |
| Admin, closing | Đánh dấu đã sửa · Không phải lỗi | Mark as fixed · Not an error |
| Admin, empty | Không có báo lỗi nào đang mở | No open reports |

### EXP-06 and EXP-08, legal pages and help

The body of these pages is written in EXP-06 and EXP-08, when the behaviour they describe is finished.

| Place | Vietnamese | English |
| --- | --- | --- |
| Under the sign-in button | Khi tiếp tục, bạn đồng ý với <terms>Điều khoản</terms> và <privacy>Chính sách quyền riêng tư</privacy>. | By continuing, you agree to the <terms>Terms</terms> and the <privacy>Privacy Policy</privacy>. |
| Page titles | Điều khoản · Chính sách quyền riêng tư | Terms · Privacy Policy |
| Not approved yet | Bản nháp | Draft |
| Help, menu and title | Trợ giúp | Help |
| Section 1 | Bắt đầu | Getting started |
| Section 2 | Một phiên học diễn ra thế nào | How a session works |
| Section 3 | Bốn mức đánh giá | The four ratings |
| Section 4 | Vì sao từ quay lại và cây có nghĩa gì | Why words come back and what the plants mean |
| Section 5 | Giới hạn mỗi ngày và học lại sau khi nghỉ | Daily limits and coming back after a break |
| Section 6 | Mục tiêu, chuỗi ngày và lượt giữ chuỗi | Goal, streak and freezes |
| Section 7 | Học khi không có mạng | Studying offline |
| Section 8 | Lời nhắc | Reminders |
| Section 9 | Dữ liệu của bạn | Your data |
| Section 10 | Báo lỗi và liên hệ | Reporting an error and contact |

## API contract

Conventions and common errors: `api-contract.md`. Paths start with `/api`. `SignedIn` and `Public` are the declarations of `spec-rbac.md`. `POST` answers 201 unless noted.

| Method and path | Access | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /vocabulary/study/preferences` | SignedIn | | `{ level, currentFolderId, isOnboarded }` | |
| `PUT /vocabulary/study/preferences` | SignedIn | `{ level, currentFolderId }`, both required, may be `null` | The saved values | 400; 404 `VOCAB_FOLDER_NOT_FOUND` |
| `GET /vocabulary/study/suggestions` | SignedIn | `level?` | Up to 3 of `{ folderId, name, description, imageUrl, wordCount, wordsAtLevel }` | 400 |
| `POST /vocabulary/study/onboarding` | SignedIn | `{ level, folderId, newPerDay, dailyGoalMinutes }`; `level` and `folderId` may be `null` | none | 400; 404 `VOCAB_FOLDER_NOT_FOUND` |
| `GET /vocabulary/study/forecast` | SignedIn | | 7 of `{ date, dueCount }`, from today; `date` is `YYYY-MM-DD` | |
| `PUT /iam/language` | SignedIn | `{ language }`: `vi`, `en` | none | 400 |
| `GET /reminders/settings` | SignedIn | | `{ inAppEnabled, emailEnabled, localTime, weekdays, isEmailPaused }` | |
| `PUT /reminders/settings` | SignedIn | The first four, all required | As above | 400 |
| `POST /reminders/unsubscribe` | Public | `token` in the query, so mail programs can use it; the body is ignored | none, always 200 | |
| `GET /iam/me/export` | SignedIn | | JSON file, not wrapped, `Cache-Control: no-store` | 429 |
| `POST /iam/me/deletion-code` | SignedIn | | none | 429; 503 `AUTH_EMAIL_SEND_FAILED` |
| `POST /iam/me/deletion` | SignedIn | `{ code }` | none, 200 | 400; 400 `IAM_DELETION_CODE_INVALID`; 409 `IAM_LAST_ADMIN` |
| `GET /iam/sessions` | SignedIn | | `{ id, userAgent, signedInAt, lastUsedAt, isCurrent }[]` | |
| `DELETE /iam/sessions/:id` | SignedIn | | none | 404 `IAM_SESSION_NOT_FOUND`; 409 `IAM_SESSION_CURRENT` |
| `DELETE /iam/sessions` | SignedIn | | none; all except the current one | |
| `POST /vocabulary/reports` | SignedIn | `{ wordId, reason, note? }` | none | 400; 404 `VOCAB_WORD_NOT_FOUND`; 429 |
| `GET /admin/vocabulary/reports` | `vocabulary.review` | `status`, `reason[]`, `search`, `sort` = `count`, `latestAt`, `page`, `limit` | List of `{ wordId, term, reasons: { reason, count }[], notes[], count, latestAt }` | 400 |
| `POST /admin/vocabulary/reports/close` | `vocabulary.review` | `{ wordId, status, seenLatestAt }` | `{ changed }` | 400; 404 |

Details:

- `newPerDay` 0 to 100, `dailyGoalMinutes` 5 to 180. `PUT /progress/settings` gets the same 5 to 180 limit; today it accepts any number from 1.
- Finishing onboarding writes study settings and the goal. Vocabulary owns the command and changes the goal through a port of the progress context, in one transaction. A second call changes nothing and answers 201.
- `PUT /iam/language` is called when the learner changes language and once after sign-in if it differs. `GET /iam/me` also returns `language`.
- `localTime` is `HH:00` or `HH:30`, from 05:00 to 23:00.
- `isEmailPaused` is `true` when condition 6 above stops emails.
- Deletion codes: 10 minutes, 5 attempts, a new code cancels the old one, at most 3 codes in 10 minutes.
- An IP address and user agent stay in the session table and in the export. The session list no longer returns the IP address.
- `reason`: `MEANING`, `EXAMPLE`, `PRONUNCIATION`, `IMAGE`, `LEVEL`, `OTHER`.
- `notes` holds at most 20 of the latest notes. `seenLatestAt` closes only reports created up to that time; its precision is the one the list returned.

## Interface states

| Place | Loading | Empty | Error |
| --- | --- | --- | --- |
| `/start` | Skeleton of the step | No sets: AC-422 | Answers kept, "Try again" |
| End of session | Counts at once; the return line appears when loaded | See the button table | AC-410 |
| Upcoming reviews | Skeleton with 7 columns | Button to start learning | Message inside the card only; the rest of the overview works |
| Reminders, devices | Skeleton rows | Devices always has one row | "Try again"; a switch goes back if saving fails |
| Your data | Button shows progress; can leave the page | — | The reason, account unchanged |
| Reports in the admin app | As the shared table | "No open reports" | As the shared table |

All pages except `/terms`, `/privacy`, `/help` and the unsubscribe page need a sign-in and otherwise lead to it with the return address.

## Effect on existing work

| Part | Effect |
| --- | --- |
| `spec-memory.md`, "Daily limits" | New words below the learner's level come last (AC-417). BE 1 adds it to the queue with EXP-01 |
| `api-contract.md`, study queue | No change in shape |
| MEM-05 | Its settings dialog keeps the limits. EXP-10 replaces the content of the finished screen, not the session |
| UI-11 | The large number becomes "offered today" (AC-426); the due and total numbers rule stays |
| `D-86`, `D-87`, `D-88` | Followed. `D-87` is made precise by the deletion table |
| Backlog outline of EXP-07 | "Contact support, received in the admin app" becomes an email link: see `D-162` |
| `spec-admin.md` | `D-141` now uses the session id instead of `sessionsRevokedAt`; new screen `/vocabulary/reports` |
| `spec-rbac.md` | New endpoints declare access as in the table. No new permission |
| `D-68` | Deletion codes follow the same rule for local use without an email service |

## Decisions

| Id | Choice | Why | To reverse |
| --- | --- | --- | --- |
| D-150 | Two new items: EXP-10 and EXP-11 | Found in the flow and in no other item | Merge into MEM-05 and BUG |
| D-151 | Remove the false notification switch now | It tells learners something untrue | Not planned |
| D-152 | Level is chosen by the learner, no test | A test is out of scope (`D-01`); the order of words corrects a wrong guess at low cost | Add a test later; the field stays |
| D-153 | One "how much a day" question sets both words and minutes | Two linked numbers confuse, and could make the goal unreachable | Ask separately |
| D-154 | Default goal for new accounts is 10 minutes | 15 cannot be reached on the first day with 10 new words at 1 minute each | Change the default |
| D-155 | Words below the level come last, not hidden | A wrong level never hides a word | Remove the order rule |
| D-156 | The set in use is stored on the account | Browser storage mixes accounts and loses the choice on other devices | Not planned |
| D-157 | The overview's large number is what is offered today | 300 discourages, and is not what the button starts | Show all due words |
| D-158 | No reminder after studying that day; email pauses after 14 days away | Useful reminders are kept; ignored ones become spam and harm delivery of sign-in codes | Change the constants |
| D-159 | At most one reminder a day; when unsure, do not send | Two emails are worse than none | — |
| D-160 | Foreign keys with cascade across contexts for `userId` | The only sure way to leave nothing behind when requests overlap | Explicit deletes only |
| D-161 | Session id in the access token; refresh keeps the row; tokens stored as hashes | One mechanism for "sign out this device", "sign out everywhere" and lock. Costs no extra query | Return to `sessionsRevokedAt` |
| D-162 | Contact is an email link, not a ticket system | Tickets need replies, states and staffing. The address is a setting | A later spec for tickets |
| D-163 | Content does not see who reported a word | Not needed to fix a word | Show it to `user.read` |
| D-164 | Export is one JSON file made on request | Complete and simple; no stored copy to protect | Add CSV |
| D-165 | Reports survive account deletion without id or note | The error in the word is still real; a note may hold personal data | Delete them |
| D-166 | Unsubscribe page has a button; one click only through the mail header | Security scanners open links and would unsubscribe people | Unsubscribe on opening |

## Work items

| Id | Work | Role | Depends on | Files |
| --- | --- | --- | --- | --- |
| EXP-11 | Return address, remove the false card | FE 2 | None | `WEB/proxy.ts`, `WEB/features/auth`, `WEB/shared/utils`, `use-session-expired-listener.ts`, `folder-list-page.tsx` |
| EXP-05-BE | Forecast | BE 1 | MEM-02 | `CTX/vocabulary` |
| EXP-10 | End of session | UI, FE 2 | MEM-05, EXP-05-BE | `WEB/features/study` |
| EXP-01-BE | `0014`, preferences, suggestions, onboarding, word order, language | BE 1; BE 2 for `CTX/iam` and `CTX/progress` | MEM-02, SEED-05 | `CTX/vocabulary`, `CTX/iam`, `CTX/progress` |
| EXP-01-FE | `/start`, set in use from the server | UI, FE 2 | EXP-01-BE, MEM-05, UI-08 | `WEB/features/onboarding` (new), `WEB/features/vocabulary` |
| EXP-05-FE | Chart and main card | FE 1 | EXP-05-BE, UI-11 | `WEB/features/dashboard` |
| EXP-04-BE | `0016`, session id, device APIs | BE 2 | RBAC-BE-02 | `CTX/iam`, `BE/shared/infrastructure/strategies` |
| EXP-04-FE | Device list, one refresh across tabs | FE 2 | EXP-04-BE | `WEB/features/settings`, `core.service.ts` |
| EXP-02-BE | `0017`, settings, job, email, unsubscribe | BE 2 | MEM-02, MEM-04, BUG-06, `0014` | `CTX/notification`, `BE/shared/infrastructure/mail` |
| EXP-02-FE | Settings, invitation, unsubscribe page, notification link | FE 2 | EXP-02-BE, EXP-10, EXP-11 | `WEB/features/settings`, `WEB/features/notification` |
| EXP-03-BE | `0015`, export, deletion, coverage test | BE 2 | MEM-02, RBAC-BE-04, BUG-06 | Every context: one export and erase provider each |
| EXP-03-FE | "Your data", clearing the device | FE 2 | EXP-03-BE, MEM-05 | `WEB/features/settings`, `WEB/store` |
| EXP-07-BE | `0018`, reports | BE 1 | MEM-02, RBAC-BE-03, ADM-BE-01 for the admin list | `CTX/vocabulary` |
| EXP-07-FE | Report form; admin list; contact link | FE 2 | EXP-07-BE, ADM-FE-04, ADM-BE-09 for the address | `WEB/features/vocabulary`, `ADM/features/report` |
| EXP-06 | Legal pages | BA text, FE 2 | EXP-02-BE, EXP-03-BE | `WEB/features/legal` (new), `proxy.ts` |
| EXP-08 | Help | BA text, FE 2 | MEM-05 and the items it describes | `WEB/features/help` (new) |
| EXP-09 | Full check | QA | All above | Report |

- **Can start now:** EXP-11.
- **Can run side by side:** once MEM-02 is in, BE 1 takes EXP-05-BE, EXP-01-BE, EXP-07-BE in order; BE 2 takes EXP-04-BE, EXP-02-BE, EXP-03-BE in order. They share only the language part of `0014`.
- EXP-04-BE should go before ADM-BE-06, which relies on the session id.
- The settings page is touched by EXP-02, 03, 04 and 06. One FE does them in order, each as its own section file.
- AC-429, 443, 445, 446, 448 to 450, 458 and 470 need a real Postgres; use `test/integration`.

## Not verified

- The flow was read in code; no app, test, seed or query was run for this spec. The first-day limit of 10 minutes follows from the rules in `spec-memory.md`, not from a measurement.
- The two-tab sign-out was found by reading the refresh code, not reproduced.
- The service worker stores `/` and `/login` when it installs. Whether a stored redirect can show the wrong page after sign-in was not tried; QA should include it in scenario 9.
- Real email delivery, and the unsubscribe header in real mail programs, need a verified sending domain.
- Whether the legal text is sufficient needs the owner, or a lawyer.
- How many orphan rows a real database holds is unknown.
