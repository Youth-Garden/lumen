# Learner pages: UI guide

Author: UI, 2026-12-24. Covers EXP-01 to EXP-08, EXP-10, FEAT-03, FEAT-05 and SEED-09. Behaviour is in `spec-experience.md`, `spec-dictation.md` and `spec-progress.md`, texts in "Interface texts" of `spec-experience.md`; they win if this file differs. The other texts are in `ui-texts.md`; where a mockup differs, that file wins.

## 1. Mockups

Open the files directly in a browser. All also take `lang=vi|en` and `theme=light|dark`. Data is made up. Every state is listed in the first comment of each file.

| File | Item | Parameters |
| --- | --- | --- |
| `learner-mockup/session-end.html` | EXP-10, invitation of EXP-02 | `state=review\|new\|set\|finish\|goal-open\|first\|reminder\|waiting\|partial\|none\|loading` |
| `learner-mockup/achievements.html` | FEAT-05 | `tab=rank\|badges\|activity`, `period`, `page`, `state=noxp\|empty\|loading\|error\|long` |
| `learner-mockup/dictation.html` | FEAT-03 | `screen=list\|exercise\|result` and `state` |
| `start-mockup/start.html` | EXP-01 | `step=1..4`, `state=all\|nofolder\|loading\|error\|gone\|saving\|savefail` |
| `learner-mockup/settings.html` | EXP-02, 03, 04 | `state`, `open=delete\|code\|badcode\|lastadmin\|mailfail`, `export=busy\|failed\|limit` |
| `learner-mockup/report.html` | EXP-07 | `state=noreason\|nonote\|limit\|failed\|gone\|sending` |
| `learner-mockup/reading.html` | EXP-06, EXP-08, SEED-09, unsubscribe | `doc=help\|terms\|privacy\|sources\|unsubscribe`, `signedout=1` |

Build with uikit components and tokens, not by copying the mockup CSS.

## 2. Shared rules

- Same frame as the dashboard. Content is one column of at most 760 px, 640 px for an exercise and for reading.
- **Menu:** Today, Vocabulary, Dictation, Achievements, Settings, Help. New icon names: `headphones` and `trophy` exist; add `circle-help`.
- One main button per view. A dialog has its own.
- Lists are rows with a thin line between them. A card holds a table or a group of settings, never another card.
- Loading keeps the shape of the page. Empty and error states have one sentence and one button.
- After a tab, filter or page changes, focus stays on the control that was used. After a new step, focus goes to the title.

## 3. End of session

- Order: picture, heading, what was done, when words return, goal and streak, invitation, words to practise. The buttons stay at the bottom of the window, so the next action is visible without scrolling.
- Counts come from the session and show at once. While the forecast and progress load, show two skeleton lines in the goal area only.
- The progress bar turns `success` only when the server says the goal is reached.
- At most three words to practise are shown; the button names the total.
- "Study more" has the small line that names what comes next, as in `study-ui.md`, section 7. The limit cases there keep their own headings.
- Below 768 px the two buttons are stacked, main button first.

## 4. Achievements

- Tabs: `segmented-tabs`. The period is a quieter pair of buttons, because it belongs to one tab only.
- The person's own rank stands above the table on every page. Their row also has the word "You".
- Top ranks get no medals or colours: ranks can be shared, and the table should stay calm.
- A reached badge is filled with the accent yellow and says "Reached". Others show a bar and numbers. The icon comes from the API; `trophy` is the fallback.
- Below 768 px the total number of people is hidden and the page buttons are centred.

## 5. Dictation

- **List:** grouped by level, because the API returns that order. Choosing a level leaves one group. No pictures: lessons have none (SEED-07).
- **Exercise:** the round listen button is the largest thing on the page, but the main button is "Next". After pressing listen, focus goes back to the text field. The button does not become "stop": pressing again plays from the start.
- The bar shows the position. "2 sentences typed" shows how much is answered.
- `Enter` goes on and ignores the key while an input method is composing. `Shift Enter` is not needed.
- **Result:** wrong words are struck through with the right word after them; missing words are underlined with dashes; each has a small word saying "wrong", "missing" or "extra". A screen reader reads that word before the text.
- The full sentence and its translation follow. An empty sentence shows only those two.

## 6. Getting started

- Step 1 uses lower rows, so all seven answers fit on a phone at 375×812.
- "See all folders" opens the rest in place and keeps the choice.
- On phones "Continue" sticks to the bottom of the window. Step 3 is unchanged, see `start-ui.md`.
- A failed save shows above the button on step 4, and the button becomes "Try again". On "Skip" with a failed save, use the same message on the current step.

## 7. Settings

- Order: profile, study, reminders, appearance, devices, your data, then links. Each is its own section file. The first two keep today's dialogs; the daily limits open the dialog of `study-ui.md`, section 8.
- Reminders save on each change, with a short message. When saving fails, the switch returns and the error stays in the card.
- Time and weekdays show only while a channel is on.
- After signing out a device, focus goes to the "Devices" heading.
- **Delete account:** two dialogs, one after the other. The first lists what is lost and sends the code; the second asks for it. "Delete for good" is enabled at six digits. There is no "Cancel" button (`D-98`, AC-566).

## 8. Reading pages and unsubscribe

- One component for help, terms, privacy and data sources: title, "Draft" if not approved, sections with their own address.
- From 1100 px a list of sections stands beside the text. Below that it is a closed "Contents" list under the title.
- Opening `/help#ratings` scrolls there and focuses the heading.
- Signed out, the menu is replaced by the logo and the language button. Printing hides both.
- The sources and licences in the mockup are examples. Take the real ones from the data set.

## 9. Report a word

A dialog with six reasons and a note. "Other" changes the label of the note and makes it required. When something fails, the dialog stays open with what was chosen.

## 10. What was checked

Headless Edge at 375, 768 and 1440 px, both languages and themes, every state listed in the files (864 views): no sideways overflow, no text under 12 px, no cut button, no control without a name, no console error, one main button per view, buttons at least 44 px on phones. Not checked: a real phone, a screen reader, an automated accessibility scan.
