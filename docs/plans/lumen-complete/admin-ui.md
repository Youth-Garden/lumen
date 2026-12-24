# Admin app: UI guide

Author: UI, 2026-12-24. For ADM-UI-01, and the shared rules for ADM-UI-02.
Behaviour, permissions and APIs are in `spec-admin.md` and `spec-rbac.md`; they win if this file differs. This file covers layout, look, wording and interaction details.
ADM-FE-03 needs sections 4 to 7.

`UI/` = `frontend/packages/uikit/src/`, `ADMIN/` = `frontend/apps/admin/src/`.

## 1. Mockups

Open the files in `admin-mockup/` directly in a browser. No build or server is needed. All data is made up.

| File | Shows | URL parameters |
| --- | --- | --- |
| `vocabulary.html` | Data table with search, filters, sort, selection, paging and every state | `state=data\|loading\|empty\|error\|denied\|readonly`, `selected=1`, `level`, `status`, `missing=audio`, `folder`, `topic` |
| `review.html` | Reviewing AI translations with the keyboard | `mode=edit\|reject` |
| `roles.html` | Roles and the permission table. The four roles and 49 permissions are real; people counts are samples | `changed=1` |
| `word.html` | Word editor: definitions, examples, sources, synonyms, save bar, delete | `state=edit\|error\|conflict\|delete`; `state=sound\|first`: a meaning that sounds different |
| `folder.html` | Folder list, and one folder with topics and words | `state=list\|view\|add` |
| `media.html` | Images and audio, uploads with one error per file, file details | `state=view\|upload\|detail\|nochoice`, `tab=audio`, `role=marketing` |
| `staff.html` | People with roles: assign, remove, lock an account | `state=view\|add\|roles\|lock` |
| `user.html` | One learner: account, contact, learning, access | `state=picture\|noname\|contact\|locked\|staff\|staffadmin\|self\|nolearning\|learnfail\|loading\|missing`, `open=lock\|revoke\|edit`, `can=update,lock,revoke,contact` |
| `lesson.html` | Dictation lesson: titles, translations, approval | `state=changed\|error\|reviewed\|readonly\|loading` |
| `marketing.html` | Banner and notification editors with preview | `screen=banner`: `state=draft\|unsaved\|badpath\|baddates\|upcoming\|running\|paused\|ended\|readonly`; `screen=broadcast`: `state=draft\|small\|unsaved\|scheduled\|sending\|sent\|readonly`; `open=publish\|send\|delete`, `can=edit` |
| `overview.html` | Learner numbers and content to work on | `state=content\|learners\|loading\|error`, `days=7\|30\|90`, `table=1` |
| `settings.html` | Registration, support email, notice | `state=closed\|bademail\|onelanguage\|readonly\|loading`, `open=close` |
| `import.html` | Import: file, preview, result | `state=start\|checking\|ready\|errors\|badfile\|toobig\|nocolumn\|changed\|nonew\|saving\|done\|donehuman`, `can=import` |

All pages also take `theme=light|dark` and `lang=vi|en`. The dashed strip at the bottom of the vocabulary page only switches mockup states; it is not part of the product.

The mockups show layout and behaviour. Build with uikit components, not by copying the mockup CSS.

## 2. Principles

1. **One page, one job.** The main action sits at the top right. There is at most one `default` button per view.
2. **Dense but calm.** Rows separated by a thin line, no boxes inside boxes, no shadows except on floating layers.
3. **Show only what the person may do.** Hide actions they lack permission for. Do not show disabled buttons that never become enabled.
4. **Safe by default.** Undo for small changes, confirmation for changes that cannot be undone.
5. **Keyboard works everywhere.** Nothing needs a mouse.

## 3. Page shell

| Part | Desktop (from 768 px) | Phone (below 768 px) |
| --- | --- | --- |
| Sidebar | 240 px, scrolls on its own | Hidden; opens as a left `Sheet` from the menu button |
| Top bar | 56 px: breadcrumb, language, theme | 56 px: menu button, page title, language, theme |
| Content | Fills the width, 24 px side padding, no maximum width for tables | 16 px side padding |
| Forms and text pages | Maximum 720 px wide | Full width |

- Only the content area scrolls. The sidebar and the top bar stay in place.
- The browser tab title is `<page> | Lumen`. Page titles are `h1`, one per page.
- The first focusable element is a "Skip to content" link. After navigation, focus moves to the page `h1`.

### Navigation

| Group | Items, in order |
| --- | --- |
| None | Overview |
| Content | Vocabulary, Review, Word reports, Folders and topics, Images and audio, Dictation |
| Users | Learners |
| Access | Roles and permissions, Staff, Audit log |
| Marketing | Campaigns, Banners, Notifications |
| None | Settings |
| Bottom | Back to learning |

- Addresses and permissions are in `spec-admin.md`, "Screens". A group with no visible item is hidden.
- Review shows the number of waiting items. It is the only item with a count, because that number is a to-do list.
- Add an item only when its screen exists. Do not ship "coming soon" items.
- Import and export are buttons on the Vocabulary page, not navigation items. On phones they are in a menu beside "Add word" (AC-267).
- Word reports needs `vocabulary.review`. The page is described in `ui-coverage.md`.

## 4. Density and type

| Element | Desktop | Phone |
| --- | --- | --- |
| Body text | 14 px (`text-sm`) | 14 px |
| Labels, secondary lines, column headers | 12 px (`text-xs`), never smaller | 12 px |
| Page title | `text-2xl font-bold` | `text-xl font-bold` |
| Text being reviewed | 16 px (`text-base`) | 16 px |
| Buttons, inputs, selects | 36 px high | 44 px high |
| Table row | 52 px with a second line, 44 px without | At least 56 px |
| Navigation item | 36 px | 44 px |

Inputs use 16 px text on phones, otherwise iOS zooms the page on focus.

## 5. Colour and theme

Use the tokens in `ui-direction.md` section 3.1. The admin app adds no new colour.

| Meaning | Style | Always with |
| --- | --- | --- |
| Main action, current navigation item | `bg-primary text-primary-foreground` | |
| Selected row, selected list item | `bg-primary/12` to `/18` | A checked box or `aria-current` |
| Approved, healthy | `Badge` `success` | Check icon |
| AI content waiting for review | `Badge` `warning` | Sparkles icon |
| From a source | `Badge` `secondary` | Book icon |
| Rejected, locked, failed | `Badge` `destructive` | Icon |
| Unsaved change in a table | `bg-warning/14` | A count in the save bar |

- Colour never carries meaning alone.
- The admin app depends on UI-01b, UI-02 and UI-09, which bring these token values. Until they are merged, contrast fails in the light theme.
- The theme has light and dark, stored per browser. uikit uses `next-themes`, which also works in a Vite app.

## 6. Data table

Behaviour is fixed in `spec-admin.md`, "Data table", "States" and "Bulk actions". This section adds how it looks and the details left open.

### Toolbar and filters

- Search first, then filters. Page actions such as "Add word" are in the page header, not here.
- Search is 280 px wide on desktop. `Escape` clears it.
- Filters that take several values, such as level, use a `Popover` with checkboxes. The button shows the choice: "Level: A1, B1", or "Level: 3" from three values on. The mockup uses plain selects to save effort.
- Words can be filtered by level (also "No level"), translation, missing part, folder and topic. The topic filter appears after a folder is chosen. Filters are on the URL, so the numbers of the overview open the filtered list.
- Export follows the search and the filters.
- "Clear filters" appears only when something is filtered.
- On phones, filters and sort open in a bottom `Sheet`. The button shows a dot, and its accessible label has the number of active filters.

### Rows and columns

- A sortable header is a button inside `th` with `aria-sort`. The first click sorts ascending, the next descending.
- The first column is the item name and links to its page. The row itself is not clickable, so text can be selected.
- An estimated level is written `~B2`, with "Estimated level" in a tooltip and in the accessible label.
- "Missing" lists what is missing in words, or "None". Do not leave the cell empty.
- Numbers use `tabular-nums`. Relative time has the exact time in a tooltip and a `<time dateTime>` element.
- From 768 to 1180 px, hide the "Missing" column.
- Below 768 px each row has two lines: name, then level and meaning. The status badge stays. The action menu opens as a sheet that also shows IPA, missing items and last edit, so nothing is lost (AC-267).

### Selection and bulk bar

- Show checkboxes only when the person has at least one bulk action.
- The header checkbox selects the current page and has a mixed state.
- The bulk bar replaces the toolbar at the same height, so rows do not jump. It has a clear button, the count and the actions.
- When rows on other pages are selected, the count says so: "12 selected, 4 on this page".
- After the whole page is selected, offer "Select all 2,845 matching words".
- **Delete disappears once "all matching" is chosen, or when more than 100 rows are selected.** With more than 100, one line says "Delete at most 100 at a time".
- More than 500 rows picked by hand is not allowed; the 501st checkbox shows a message instead.
- On phones the actions are in a menu at the end of the bar.

### Paging

- "1–20 of 2,845 words", rows per page, previous, page numbers, next. Phones show previous and next only.
- After changing page, keep focus on the paging button and scroll to the top of the table.

### States

| State | What to show |
| --- | --- |
| First load | Header row and 8 skeleton rows, `aria-busy="true"` |
| Reload | Old rows at 60% opacity and a thin progress line. No skeleton |
| Empty | Icon, "The word bank is empty", one line of help, "Add word" if permitted |
| No result | "No matching words", the active filters, "Clear filters" |
| Error | "Could not load the list", the reason, "Try again" |
| No access | Lock icon, the name of the missing permission, "Ask an administrator" |
| Read only | One line at the top of the page. No checkboxes, no create or edit buttons |

### Result of a bulk action

| Answer | Shown |
| --- | --- |
| Success | "Changed 48 words. 2 were already B1." Selection is cleared |
| `ADMIN_SELECTION_CHANGED` | "The list changed while you were choosing. Check it and select again." The table reloads and the selection is cleared |
| `ADMIN_SELECTION_TOO_LARGE` | "At most 6,000 words at a time. Add a filter to narrow the list." |
| Any other error | "Nothing was changed", the reason, "Try again". The selection stays |

Bulk actions change everything or nothing, so never show a partial result.

## 7. Dialogs shared by all screens

- **Confirm:** the title is the question, the text states the effect in numbers, the button repeats the verb: "Delete 3 words". Close with X or `Escape`; no Cancel button (frontend skill rule).
- **Delete a word:** "124 learners are studying this word. Their progress on it is lost for good. It is also in 3 folders." The person types the word; the button is enabled when it matches, ignoring case and spaces at the ends.
- **Delete several words:** the same numbers for all of them together, and the person types the number of words.
- **Delete a folder or topic:** say what stays: "Words and learners' progress are kept."
- While the numbers load, show a skeleton line and keep the button disabled. If they cannot be loaded, do not allow deleting.
- `VOCAB_DELETE_IMPACT_CHANGED`: update the numbers in place, clear the typed text and say "The numbers changed. Check them again."
- **Version conflict (409):** "Someone else changed this while you were editing." The form stays with what was typed. "Load the latest version" replaces it, after a second confirmation that the typed text will be lost. "Copy my text" is offered for long text fields.

## 8. Long forms

Used for a word, a folder, a dictation lesson, a banner and a campaign.

**Layout**
- A page with its own URL, not a dialog. Dialogs are for one to four fields.
- One column, split into sections by headings, not by cards. From 1280 px, a list of sections sticks on the right and marks the current one.
- Labels are above fields. Optional fields say "optional"; required fields are not marked.
- English and Vietnamese sit side by side from 768 px and stack on phones. Each has its own label and `lang` attribute.

**Word editor**
- Sections: Word and pronunciation, Definitions, Images and audio, Folders.
- Each definition is a block with its examples indented under it, separated by space and a thin line. More than three definitions start collapsed to one line, except the first and any with an error.
- Up and down buttons change the order. After moving, focus stays on the button that was pressed and the new position is announced.
- Synonyms and antonyms are chosen from existing words, with search.
- The source is one small line under the field. When the field changes, that line becomes "The source will be removed" in the warning colour.
- An estimated level has a "Confirm this level" button beside it.
- Every meaning and every example has its own badge: "AI, to review", "Reviewed", "Sourced", "Rejected" with its reason, or "Origin unknown". New text has no badge until it is saved.
- Examples have the same up, down and remove buttons as meanings. Up and down are absent when there is only one.
- **Own pronunciation (`D-95`):** a switch "This meaning sounds different" on every meaning after the first. On, it shows IPA and audio, US and UK. Turning it off and on again before saving brings back what was typed. If such a meaning is moved to the top, the switch stays, the rule shows at once, and saving is refused (AC-358).
- **Seed (`D-89`):** one line in the warning colour above the save bar, only while the changes include removed or rewritten sourced English. It goes away when the text is restored (AC-359).
- Audio can be removed for each accent.

**Saving**
- A save bar sticks to the bottom once something changes: "Unsaved changes", "Discard", "Save". `Ctrl S` saves.
- No automatic saving: each save is logged and learners see it at once.
- Leaving with unsaved changes asks first, also when closing the tab.
- While saving, keep the form visible, lock "Save" and show its spinner.

**Errors**
- Validate a field when leaving it, and everything when saving. The message is under the field, linked with `aria-describedby`, and says how to fix the problem.
- When saving fails validation, list the errors at the top with links to the fields, and move focus to that list.
- If the server fails, keep everything that was typed.

## 9. Reviewing AI content

Goal: a reviewer works through a long queue without the mouse, and still sees enough to judge. An item is one definition with its examples.

**Layout**
- Left, 280 px: status, filters, and the queue with checkboxes. Right: one item, English and its source beside the Vietnamese.
- Source, author and license are always visible, with a link. The mockup marks the place with a sentence.
- A rejected item shows its reason above the text.
- Phones show one item at a time with large buttons at the bottom. The queue, filters and bulk approve open in a sheet.

**Keys**

| Key | Action |
| --- | --- |
| `J` / `K` | Next / previous item |
| `A` | Approve |
| `E` | Edit the translation |
| `Ctrl Enter` | Save and approve while editing |
| `R`, then `1` to `4` | Reject: wrong meaning, unnatural, example does not match, spelling |
| `S` | Skip |
| `Z` | Undo the last decision |
| `Escape` | Leave edit or reject mode |
| `?` | Show the key list |

- Each button shows its key. Keys do nothing in a text field, while a dialog is open, or with `Ctrl`, `Alt` or `Meta` held. Holding a key acts once.
- Single-letter keys can be turned off in the key list (WCAG 2.1.4). The choice is remembered.

**After a decision**
- Go to the next waiting item at once and show a message with "Undo" for 6 seconds. `Z` works until the page is left. Announce the result in an `aria-live` region.
- Send decisions in order. If one fails, put the item back in the queue and say why, without moving the reviewer.
- `VOCAB_REVIEW_CONFLICT`: "This text changed after you opened it." Load the new text into the same item and let the reviewer decide again.
- Load the next items before the queue runs out. When it is empty, show a finished state.

**Bulk approve**
- For items ticked by hand, at most 100. Never offer "select all matching".
- The queue shows only the start of the Vietnamese text, so the button opens a dialog that lists the English and Vietnamese of every selected item, then "Approve 12 items". The mockup skips this dialog.

## 10. Folders, media and dictation

Folders, media and one dictation lesson are drawn in `folder.html`, `media.html` and `lesson.html`. The lesson list uses the shared table.

- **Folder page:** cover, name and description first, then topics, then the word table. Topics are a list with up and down buttons, the number of words and an action menu. Choosing a topic filters the word table.
- **Add words:** a dialog with search, results with checkboxes, and a topic field. Words already in the folder are marked and cannot be ticked.
- `VOCAB_TOPIC_ORDER_CHANGED`: reload the topics and say "The topic list changed. Set the order again."
- **Images:** a grid of square thumbnails with file name and size; **audio:** a table with a play button. Both keep search, filter, sort and paging from `DataTable`.
- **What the files are for:** a choice above the drop area, with nothing chosen at first. Uploading without a choice sends nothing, says why and moves focus to the choice. With one possible purpose, it is plain text; with none, there is no drop area. The file picker inside a form already knows the purpose and does not ask.
- **Upload:** a drop area that is also a button. Each file has its own row with name, progress and error. One failed file does not stop the others.
- **File picker:** the same library in a dialog, used by the word, folder and banner forms.
- **Dictation lesson:** sentences in a table with the English text and audio as read-only, and the Vietnamese as a field. A line at the top explains why the English cannot be changed.

## 11. Roles, staff and audit log

**Roles**
- Left: list of roles, `ADMIN` first with a lock icon. Right: permissions of the selected role.
- Rows are areas. Columns are View, Create, Edit and Delete. Everything else, such as Approve, Import or Publish, is a labelled checkbox under "Other".
- Permissions come from `GET /api/admin/permissions`. A code without a translation shows the code itself, so a new permission is never hidden.
- Turning on any action turns on View for that area. Turning off View turns off the rest. Topics have no View of their own; they use View from Folders.
- `ADMIN` shows every box ticked and locked, with one line that explains why. A non-admin sees the roles they hold as read only.
- A permission the person does not have is locked with a tooltip: "You can only grant permissions you have yourself."
- "Review and save" lists each added and removed permission and the number of people affected. When `vocabulary.delete` is added, it warns that deleting a word also deletes learners' progress on it.
- Switching roles with unsaved changes is blocked with a message.
- Below 768 px the permissions are a read-only list with no edit or save control, and one line says that editing needs a wider screen (D-143, AC-355). Unsaved changes are kept when the window narrows: one line gives their number, and other roles can be opened and read. When it widens, the page returns to the role with the changes (AC-361).

**Staff**
- A table of people with their roles as badges. "Add" opens a dialog with an exact email and a role. A person can have several roles, so adding never replaces.
- The person's own row says "You" and has no action.
- "Manage" opens one dialog: remove a role, add a role, lock or unlock the account. It is the same at 375 px (AC-356). Removing the last role says that the person can no longer open the admin app.
- Locking needs `user.lock` and a reason. `/users/$userId` uses the same lock dialog.

**Audit log**
- Read only. Columns: time, person, action, target. Newest first; headers do not sort.
- The default range is the last 7 days, and it is on the URL.
- Each action reads as a sentence: "Lan edited the word agreement". The code, such as `vocabulary.update`, is in the opened row.
- An opened row shows Field, Before, After, with changed fields only. `[changed]` is shown as "Changed (not recorded for privacy)".
- `SYSTEM` is shown as "Server command". A deleted person is shown as "Deleted account".

| Error code | Message (English) |
| --- | --- |
| `IAM_ROLE_VERSION_CONFLICT` | Someone else changed this role. Load the new version and make your changes again. |
| `IAM_ROLE_IN_USE` | People still have this role. Remove it from them first. |
| `IAM_LAST_ADMIN` | At least one active administrator must remain. |
| `IAM_SELF_ROLE_CHANGE` | You cannot change your own roles. Ask another administrator. |
| `IAM_PRIVILEGE_EXCEEDED` | You can only grant permissions you have yourself. |

## 11a. Learners, marketing, overview, settings and import

**One learner**
- One column of sections, no cards. A block the person may not see is absent, without a message (AC-316).
- "Show contact details" says beforehand that each view is logged. The details replace the masked email in place and hide again on leaving.
- A staff account has the badge "Staff" and one line on top. Its actions show only to an administrator.
- Each action needs its own permission. An administrator has no "Lock" on their own account. While an account is locked, "Sign out everywhere" is absent.
- Without a name, the title is "No name" with the masked email under it; dialogs name the person with both.
- "Remove the picture" shows only with a picture and says that it cannot be restored (AC-573). An empty name is an error, except for someone who had none and only removes the picture.
- The lock dialog is the one from the staff page. Words by memory level are bars of one colour with their numbers; the 30 study days repeat a sentence, so they are hidden from screen readers.

**Dictation lesson**
- "Approve the lesson" is the main button until something changes. Then only "Save" is offered, because approving must cover the saved text.
- On phones the English stands above its translation.

**Banner and notification**
- Form on the left, preview on the right, above 1200 px; below that the preview follows the form. The preview switches language, and for a banner also the screen size. It uses the learner app's own component.
- In the learner app the banner goes below the steps of "Today" and above the activity calendar, so it never pushes the main task down. Its button is neutral: the page already has a main button.
- A save bar, as in section 8. With unsaved changes, "Publish", "Show again" and "Send" are replaced by one line that says to save first. "Pause" stays, because it may be urgent.
- "Upcoming", "Running" and "Ended" come from the saved dates (AC-363). An ended banner has no action; a later end date makes it run again.
- In a campaign the audience is text with "Set by the chosen campaign" (AC-362). Notifications also have a campaign.
- Drafts can be deleted, after a dialog. A published banner shows views and clicks; 1 to 4 reads "fewer than 5".
- When texts cannot be edited, the other fields become plain lines, not locked fields.
- Counters show the length of each text. The audience size stands under the field; 1 to 4 people reads "fewer than 5 people".
- Sending: the dialog shows the size first, then "Send now" or "Schedule". The button repeats the choice.
- A sent notification is read only. A scheduled one must be cancelled before editing.
- The campaign form is the same without preview, with name, dates, audience and goal note.

**Overview**
- Four charts side by side in two rows, one measure each, all in one colour: the measures have different scales and never share an axis. No legend is needed.
- Columns start at zero. Moving over or touching a chart shows the day and value; with the keyboard, one Tab stop per chart and the arrow keys. "Show table" gives the same numbers as a table.
- The previous period is a number, without an arrow or a good or bad colour.
- A day with 1 to 4 people has a low striped mark and one line that explains it. A day with none has no column.
- "Content to work on" is a list of links. A number of 0 stays, so nobody wonders whether it is missing.

**Settings:** the switch saves at once; closing registration asks first, opening does not. The two texts have their own save buttons. A notice in one language only is an error under the two fields. The notice appears in the learner app as one line above the top bar, in the `info` colour, and has no close button.

**Import:** one page that grows: file, result of the check, two choices, one button that names the number. With errors, with no new word, or when the file changed, the choices and the button are absent. The two choices each need a permission (AC-364). After importing text written by a person, nothing points to the review queue. Changing the file starts again. The write is one request, so there is no percentage.

## 12. uikit components

Use existing components with their variants. Do not override their look with classes. Add what is missing to uikit, with a story in both themes.

| Need | Status |
| --- | --- |
| Table, Badge, Dialog, Sheet, Select, Popover, Tooltip, DropdownMenu, Command, Skeleton, Breadcrumb, Switch, Separator, Sonner | Exist |
| `Button` size `compact`: 36 px with 14 px text. The current `sm` is 36 px with 12 px text | Add |
| `Input` and `Select` size `compact`: 36 px | Add |
| `Checkbox` mixed state. Base UI supports `indeterminate`; the icon must change to a minus | Add |
| `Textarea` that grows with its content | Add |
| `Kbd` (also for the study session, `study-ui.md`) | Add |
| `EmptyState`: icon or image, title, text, one action | Add |
| `Pagination` | Add |
| `DataTable`, bulk bar, save bar, page header, permission gate | Add in `ADMIN/shared` |
| Icons for sort, keyboard and history. Filter, shield and lock exist in the registry | Add |

## 13. Language, phones and accessibility

**Language**
- All visible text is in both languages, including `aria-label`, toasts, tab titles and errors.
- Suggested key groups: `Nav`, `Table`, `Form`, `Vocabulary`, `Review`, `Roles`, `Permissions.<code>`, `Audit.<code>`, `Errors.<code>`.
- Numbers and dates use `Intl` with the chosen language. Use plural forms in English.
- Navigation labels must fit 240 px on one line; buttons never wrap.

**Phones**
- Everything can be viewed. Editing works on every screen except the role permission table.
- Import and export stay available, in the menu of the Vocabulary page.

**Accessibility**
- WCAG 2.2 AA. Every control has a visible `ring-2 ring-ring` focus ring and is at least 24 px, 44 px on phones. A checkbox in a row has a 44 px touch area around it.
- After an action removes the focused element, move focus to the next row, or to the search field.
- Dialogs and sheets trap focus and return it to the element that opened them.
- Respect `prefers-reduced-motion`.

## 14. Acceptance criteria

`spec-admin.md` (AC-250 to AC-364) is what QA tests. These add only what it does not cover:

- At 375, 768, 1024 and 1440 px, in both languages and themes, no text is cut or smaller than 12 px, and the content area does not scroll sideways.
- After selecting all matching rows or more than 100 rows, there is no Delete action.
- Twenty review items can be approved, edited, rejected, skipped and undone using only the keyboard.
- When single-letter shortcuts are turned off, they stay off after a reload.
- When a review decision fails on the server, the item returns to the queue with a message.
- When the delete numbers cannot be loaded, deleting is not possible.
- An automated accessibility check has no serious error on the vocabulary, review and roles pages in both themes.

## 15. What was checked

The mockups ran in headless Edge. The first three pages were checked in ten views at 1440, 1024 and 375 px. The word, folder, media and staff pages, plus roles with unsaved changes, were checked in 96 views: 375, 768 and 1440 px, Vietnamese in light and English in dark. No sideways overflow, no text under 12 px, no cut button and no console error. Buttons on the four newer pages are at least 44 px high at 375 px.

These worked at 375 px: assign a role, remove a role, lock an account. The permission table had no edit control at 375 px and kept its unsaved changes when widened again.

Not checked: real data and response times, screen readers, a real phone, and an automated accessibility scan. Not drawn: audit log, campaign and word reports, which use the shared table and forms.

The learner, lesson, marketing, overview, settings and import pages were checked in 588 views: 49 states, three widths, both languages and themes. No sideways overflow, no text under 12 px, no cut button, no console error, one main button per view. On phones buttons are at least 44 px, except chart columns, where the whole chart reacts to touch. Not checked: a real phone, a screen reader, an automated accessibility scan.

After the check in `admin-review.md`, all 18 rows were changed in the mockups and tried in the browser: 116 checks of behaviour, none failing. The layout check ran again on every admin page, 1,164 views, with the same result as above. Views in English still show Vietnamese where it is content, such as the meaning of a word.
