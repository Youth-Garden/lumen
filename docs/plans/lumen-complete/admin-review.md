# Check of the admin mockups against the specs

Role BA-2, 2026-12-24. All 13 pages in `admin-mockup/` at `c0bebec`, read against `spec-admin.md`, `spec-rbac.md` and `D-89`, `D-95`, `D-143`, AC-573. Read from the source; the pages were not opened in a browser.

**Fix** = the behaviour is wrong or missing. UI changes the mockup or, where that is not worth it, writes the rule in `admin-ui.md`. **FE** = the mockup may stay; FE follows the spec. Wording is not listed here: `ui-texts.md` wins.

## The four points asked about

| Rule | Result |
| --- | --- |
| `D-143` | Followed on the role page. Everything else can be edited at 375 px, but the import button is hidden (row 17). One dead end with unsaved changes (row 18). The spec now also covers creating, renaming and deleting a role, as the mockup already does |
| `D-89` | Not shown. The person is not told that the seed stops adding to the word (row 12) |
| `D-95` | Missing in the word editor and in review (rows 11 and 15) |
| AC-573 | The option exists; the effect is not stated, and it shows for a person without a picture (row 1) |

## New pages

| # | Page | Difference | What to do | Who |
| --- | --- | --- | --- | --- |
| 1 | `user.html` | "Remove the picture" shows without a picture, and does not say that it is final. An empty name keeps the old one silently | Show it only with a picture, with the line from `ui-texts.md`. An empty name is an error under the field | Fix |
| 2 | `user.html` | A person without a name is not handled; the name is used in dialog titles | "No name" and the masked email | Fix |
| 3 | `user.html` | A staff account seen by an administrator is not drawn; the locked page still offers "Sign out everywhere", which has nothing left to do. Each action needs its own permission | Actions show for an administrator, without "Lock" on their own account. Hide signing out while locked. Check `user.update`, `user.lock`, `user.revoke-sessions`, `user.read-contact` one by one | FE |
| 4 | `marketing.html` | No save bar, although text can be edited and section 8 of `admin-ui.md` asks for one. "Publish" and "Send" work on unsaved text | Add the save bar. With unsaved changes, publishing and sending are hidden and one line says why, as on the lesson page | Fix |
| 5 | `marketing.html` | Audience can be chosen although a campaign is chosen. The notification form has no campaign | In a campaign, show its audience as text (AC-362). Add the campaign to notifications | Fix |
| 6 | `marketing.html` | After publishing it says "Running" two days before the start. "Upcoming", "Ended" and "Sending" are missing | Work it out from the dates (AC-363) | Fix |
| 7 | `marketing.html` | Missing: deleting a draft, views and clicks after publishing, errors for the dates and the sending time, the read-only page, the page a sent notification opens. "Page it opens" is optional for a notification | Add; texts are in `ui-texts.md`. Publishing and sending need `.publish` and `.send` (AC-337) | Fix |
| 8 | `import.html` | "Written or checked by a person" and the folder choice always show | Each needs its permission (AC-364) | FE |
| 9 | `import.html` | No state for a file with only existing words. After an import marked as written by a person, "Waiting for review" and "Go to review" are wrong | Add both states | Fix |
| 10 | `import.html` | When the file changed after the preview, the old numbers, choices and a disabled button stay | Show only the message and the file choice, as with errors | Fix |

`lesson.html`: the waiting badge uses a clock; section 5 of `admin-ui.md` says sparkles. Otherwise it follows the spec: one status per lesson, no reject, English read only.

`overview.html`: follows the spec. The six numbers must open the list with their filter (AC-340); that needs row 13. FE also handles a total of 1 to 4 people, which the API now hides.

`settings.html`: follows the spec. One state is missing: a notice in only one language is an error (Fix, small).

## Earlier pages

| # | Page | Difference | What to do | Who |
| --- | --- | --- | --- | --- |
| 11 | `word.html` | No own pronunciation of a definition (`D-95`) | A switch on every definition after the first, then IPA and audio, US and UK. State for a definition that moves to first place (AC-358) | Fix |
| 12 | `word.html` | Nothing says that the seed stops adding to the word (`D-89`) | One line above the save bar (AC-359) | Fix |
| 13 | `vocabulary.html` | No filter for missing parts, folder or topic; level lacks C1, C2 and "none"; no sort by frequency; no export button; a word without a known origin has no badge | Add the filters, at least "Missing", because the overview links to it. Export needs `vocabulary.export` | Fix |
| 14 | `word.html` | Examples have no remove or order buttons, and no status of their own. Rejected and sourced states are not drawn. Audio can be changed but not removed | Add | Fix |
| 15 | `review.html` | Shows the IPA of the word also for a meaning that sounds different | Show the one of the definition, which the API now returns | FE |
| 16 | `media.html` | Upload does not ask what the files are for, but the server needs it to size them and check the permission | A choice above the drop area (AC-360) | Fix |
| 17 | `vocabulary.html` | Import is hidden below 768 px; AC-267 asks for every permitted action on a phone | Put it in a menu in the page header, with export | Fix |
| 18 | `roles.html` | With unsaved changes on a narrow screen, nothing shows them, and changing the role asks to save or discard, which is not possible there | One line with the number; other roles can be read, and the changes are kept (AC-361) | Fix |

`folder.html`, `staff.html`: no difference found. All 49 permissions are in `roles.html`.

## Screens without a mockup

Lists of learners, lessons, banners and notifications use the shared table; that is enough. Still undescribed:

- **Word reports** (`/vocabulary/reports`, EXP-07-FE): `ui-coverage.md` describes the page, but the menu in `admin-ui.md` and `admin.js` lacks it. It belongs under Content, after Review, for `vocabulary.review`.
- **Audit log** and **campaign**: described in `admin-ui.md`, not drawn. Enough for FE.
- **Sign-in and "no access to the admin app"** (AC-253): in no mockup. UI decides whether the learner sign-in page is reused.

Two lines of `admin-ui.md` are out of date: section 14 ends at AC-354 (now AC-364), and section 15 still says that learners, dictation, marketing and the others are not drawn.

## Changed in `spec-admin.md` with this check

Clarified: own pronunciation and the seed line in the editor, `preset` on upload, memory levels instead of stages, people without a name, audience of a campaign, state from dates, support address, notice in both languages, import rules. New criteria AC-358 to AC-364.

For BE:

| Item | Change |
| --- | --- |
| ADM-BE-02 | The review list also returns `pronunciation` |
| ADM-BE-04 | An unknown synonym or antonym makes the row invalid |
| ADM-BE-06 | `wordsByStage` is now `memoryLevels`, shaped as in `GET /words/overview`. Removing a picture follows AC-573 |
| ADM-BE-09 | Totals of 1 to 4 people are also returned as `null` with `isSmall`. The notice needs both languages or neither |
