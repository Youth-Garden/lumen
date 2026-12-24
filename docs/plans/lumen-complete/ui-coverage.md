# Which screens have a design

Author: UI, 2026-12-24. Every screen FE still has to build in `backlog.md`, and where its design is. Order follows "Work for the second FE".

**Draw** = new layout or interaction, gets a mockup. **Reuse** = no mockup; the note says which pattern to follow.

## Already drawn

Study session (`study-ui.md`), dashboard (`dashboard-ui.md`), step 3 of `/start` (`start-ui.md`), icons (`icon-audit.md`), and in the admin app: words, word editor, review, roles, folders, media, staff (`admin-ui.md`).

## Drawn from this list

All done on 2026-12-24. Guides: `learner-ui.md` and `admin-ui.md`, section 11a.

| Group | Item | Screen | File |
| ---: | --- | --- | --- |
| 1 | EXP-10, EXP-02-FE | End of session with the four parts, all button cases, the reminder invitation | `learner-mockup/session-end.html` |
| 2 | FEAT-05 | Achievements: leaderboard, badges, activity | `learner-mockup/achievements.html` |
| 2 | FEAT-03 | Dictation: lesson list, exercise, result | `learner-mockup/dictation.html` |
| 3 | EXP-01-FE | `/start` steps 1, 2 and 4 | `start-mockup/start.html` |
| 4 | EXP-02, 03, 04, 06-FE | Settings: reminders, devices, your data, delete account | `learner-mockup/settings.html` |
| 4 | EXP-07-FE | Report a word | `learner-mockup/report.html` |
| 4 | EXP-06, EXP-08, SEED-09, EXP-02-FE | One reading page for help, terms, privacy and data sources; unsubscribe page | `learner-mockup/reading.html` |
| 5 | ADM-FE-10 | Dictation lesson editor | `admin-mockup/lesson.html` |
| 5 | ADM-FE-09 | One learner: account, contact, learning, actions | `admin-mockup/user.html` |
| 5 | ADM-FE-12 | Banner editor with preview; notification editor and send dialog | `admin-mockup/marketing.html` |
| 5 | ADM-FE-13 | Overview with numbers; settings | `admin-mockup/overview.html`, `admin-mockup/settings.html` |
| 5 | ADM-FE-11 | Import: file, preview, confirm | `admin-mockup/import.html` |

## Reuse, no mockup

| Item | Screen | Follow |
| --- | --- | --- |
| FEAT-01 | Edit a folder, remove a word | The existing create-folder dialog with the same fields. Remove a word: item in the row's action menu, then a message with "Undo" if BE keeps the card order, otherwise a confirm dialog |
| FEAT-06 | Buy streak freezes | Already in the code |
| FEAT-07 | Forms use `useZodForm` | No new screen. This item is about forms, not achievements |
| SEED-12-FE | Pronunciation beside a meaning | The IPA and speaker button of the word, one size smaller, on the line of the part of speech |
| EXP-05-FE | Upcoming reviews | `dashboard-ui.md` |
| EXP-11, RBAC-FE-01 | Return address; locked account and closed registration messages | The existing error line on the sign-in form, with the contact link below it |
| ADM-FE-02 | Admin sign-in | The learner sign-in form without the picture panel |
| ADM-FE-08 | Audit log | `admin-ui.md`, section 11, with the table of `vocabulary.html` |
| ADM-FE-09, 10, 12 | Lists of learners, lessons, campaigns, banners, notifications | The table of `vocabulary.html` with the columns and filters of `spec-admin.md`; learners without checkboxes |
| ADM-FE-12 | Campaign editor | The form of the banner editor without the preview |
| EXP-07-FE | List of reports in the admin app | The table of `vocabulary.html`; a row opens to show the notes, with "Fixed" and "Not an error" |
