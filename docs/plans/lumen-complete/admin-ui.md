# Admin app: UI guide

Author: UI, 2026-12-24. Covers ADMIN-01, ADMIN-02 and the shared rules for ADMIN-03 in `backlog.md`.
Permissions and role APIs come from `spec-rbac.md`. `spec-admin.md` was not written yet when this file was made; section 13 lists what must be checked against it. If the two disagree on behaviour, `spec-admin.md` wins.

`UI/` = `frontend/packages/uikit/src/`, `ADMIN/` = `frontend/apps/admin/src/`.

## 1. Mockups

Open the files in `admin-mockup/` directly in a browser. No build or server is needed. All data is made up.

| File | Shows | URL parameters |
| --- | --- | --- |
| `vocabulary.html` | Data table with search, filters, sort, selection, paging and every state | `state=data\|loading\|empty\|error\|denied\|readonly`, `selected=1` |
| `review.html` | Reviewing AI translations with the keyboard | `mode=edit\|reject` |
| `roles.html` | Roles and the permission table | `changed=1` |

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
| Top bar | 56 px: breadcrumb, quick find (`Ctrl K`), language, theme | 56 px: menu button, page title, language, theme |
| Content | Fills the width, 24 px side padding, no maximum width for tables | 16 px side padding |
| Forms and text pages | Maximum 720 px wide | Full width |

- Only the content area scrolls. The sidebar and the top bar stay in place.
- The browser tab title is `<page> \| Lumen`. Page titles are `h1`, one per page.
- The first focusable element is a "Skip to content" link.
- After navigation, focus moves to the page `h1`.

### Navigation

| Group | Items | Permission needed to see the item |
| --- | --- | --- |
| Content | Vocabulary | `vocabulary.read` |
| | Folders and topics | `folder.read` |
| | Dictation | `material.read` |
| | Review | `vocabulary.review` |
| | Media library | `media.read` |
| Marketing | Banners, Campaigns, Notifications, Analytics | `banner.read`, `campaign.read`, `notification.read`, `analytics.read` |
| System | Learners | `user.read` |
| | Roles and permissions | `role.read` |
| | Settings | `setting.read` |
| | Audit log | `audit.read` |

- A group with no visible item is hidden.
- After sign-in, open the first item the person may see. There is no dashboard page unless `spec-admin.md` defines one.
- Review shows the number of waiting items. It is the only item with a count, because that number is a to-do list.
- Add an item only when its screen exists. Do not ship "coming soon" items.
- "Back to learning" at the bottom opens the learner app.
- Quick find searches pages and words. It uses `Command` from uikit.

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

One shared `DataTable`, used by every list.

### Toolbar

- Left: search, then filters. Right: nothing; page actions are in the page header.
- Search waits 300 ms after typing, then requests page 1. `Escape` clears it.
- Filters are `Select` controls showing their value. "Clear filters" appears only when something is filtered.
- On phones, filters move into a bottom `Sheet` opened by a filter button. The button shows a dot and an accessible label with the number of active filters.

### State in the URL

Search, filters, sort, page and page size live in the query string, for example `?q=agree&level=B1&status=AI_UNREVIEWED&sort=-updatedAt&page=2`.

- Back, reload and shared links restore the same view.
- Changing search, filter, sort or page size returns to page 1.
- Default values are left out of the URL.
- An unknown value in the URL is ignored, not sent to the API.

### Columns and sort

- Search, filter, sort and paging run on the server. Never sort only the loaded page.
- A sortable header is a button inside `th` with `aria-sort`. The first click sorts ascending, the next descending.
- The first column is the item name and links to the detail page. The row itself is not clickable, so text can be selected.
- Numbers use `tabular-nums`. Missing values show what is missing in words, not an empty cell.
- Relative time ("2 days ago") has the exact date and time in a tooltip and a `<time dateTime>` element.
- Between 768 and 1180 px, hide the least important column first. On phones keep the name, one status and the action menu; level and meaning move to a second line under the name.
- A wide table scrolls inside its own region, which is focusable and labelled. The page never scrolls sideways.

### Selection and bulk actions

- Show checkboxes only when the person has at least one bulk action.
- The header checkbox selects the current page and has a mixed state.
- After the whole page is selected, offer "Select all 2,845 matching words". This sends the filter to the server, not a list of ids.
- While something is selected, the bulk bar replaces the toolbar at the same height, so rows do not jump. It shows the count, a clear button and the actions.
- Changing the search, filter or page clears the selection.
- Deleting is not offered for "all matching". It works only on rows selected by hand.
- After a bulk action, report the result: "Updated 48 words. 2 failed." with a link to the failed rows.
- No bulk selection on phones.

### Paging

- 50 rows by default; choices are 20, 50 and 100.
- Show "1–50 of 2,845 words", previous, next and page numbers. Phones show previous and next only.
- When the page number is past the end, for example after deleting, go to the last page.

### States

| State | What to show |
| --- | --- |
| First load | Header row and 8 skeleton rows, `aria-busy="true"` |
| Reload after filter, sort or page | Keep the old rows, dim them and show a thin progress line. No skeleton |
| Nothing exists yet | Icon, "The word bank is empty", one line of help, the create button if permitted |
| No match | "No matching words" and "Clear filters" |
| Error | "Could not load the list", "Try again". Filters stay |
| No permission for the page | Lock icon, the name of the missing permission, "Ask an administrator". No request for data is sent |
| Read only | One line at the top saying so. No checkboxes, no create or edit buttons |
| Permission lost while the page is open (403) | Reload permissions, then show one of the two states above |

## 7. Long forms

Used for a word, a folder, a dictation lesson, a banner and a campaign.

**Layout**
- A detail page with its own URL, not a dialog. Dialogs are for one to four fields.
- One column, split into sections by headings, not by cards. A word has: Basics, Pronunciation, Definitions, Examples, Image, Sources.
- From 1280 px, a list of sections sticks on the right and marks the current one.
- Labels are above fields. Optional fields say "optional"; required fields are not marked.
- A pair of Vietnamese and English fields sits side by side from 768 px and stacks on phones. Each has its own label and `lang` attribute.

**Sources**
- A field that came from a source shows the source name under it.
- Editing it removes the source of that field (`D-59`). Say so next to the field as soon as it is changed: "Saving removes the source WordNet from this field."

**Saving**
- A save bar sticks to the bottom once something changes: number of changes, "Discard", "Save". `Ctrl S` saves.
- No automatic saving, because each save is written to the audit log and is visible to learners at once.
- Leaving with unsaved changes asks for confirmation, including closing the tab.
- While saving, keep the form visible, disable "Save" and show its spinner.

**Errors**
- Validate a field when leaving it, and everything when saving.
- The message goes under the field and is linked with `aria-describedby`. It says how to fix the problem.
- When saving fails validation, list the errors at the top with links to the fields, and move focus to that list.
- If the server fails, keep everything that was typed.
- **Two people editing (409):** show "Someone else changed this while you were editing". Offer "See their version" and "Keep editing". Never overwrite silently.

**Deleting**
- The dialog names the item and says what else is lost. Deleting a word or a system folder also deletes learner progress for good.
- For words and folders, the person types the name to confirm.
- Dialogs close with X or `Escape`. Do not add a Cancel button (frontend skill rule).

## 8. Reviewing AI content

Goal: a reviewer can work through a long queue without touching the mouse, and still sees enough to judge.

**Layout**
- Left, 280 px: the queue. Right: one item, with English and its source beside the Vietnamese translation.
- The source, author and license of the English text are always visible, with a link.
- Phones show one item at a time without the queue, with four large buttons at the bottom.

**Keys**

| Key | Action |
| --- | --- |
| `J` / `K` | Next / previous item |
| `A` | Approve |
| `E` | Edit the translation |
| `Ctrl Enter` | Save and approve while editing |
| `R`, then `1` to `4` | Reject with a reason: wrong meaning, unnatural, example does not match, spelling |
| `S` | Skip for now |
| `Z` | Undo the last action |
| `Escape` | Leave edit or reject mode |
| `?` | Show the key list |

- Each button shows its key. Keys do nothing while typing in a field, while a dialog is open, or with `Ctrl`, `Alt` or `Meta` held. Holding a key down acts once.
- Single-letter keys can be turned off in the key list (WCAG 2.1.4). The choice is remembered.
- Keys use the typed character, so they follow the keyboard layout.

**After an action**
- Move to the next waiting item at once and show a message with "Undo" for 6 seconds. `Z` works until the page is left.
- Announce the result in an `aria-live` region.
- Send requests in order. If one fails, put the item back in the queue, say why, and do not move the reviewer.
- If someone else has already handled the item (409), say who did, and move on.
- Load the next items before the queue runs out. When it is empty, show a finished state.

**Rules**
- Approving means a person has read the text. There is no "Approve all" and no bulk approve.
- Opening an item changes nothing.
- Saving an edit also approves it, because a person wrote the final text.

## 9. Roles and permissions

The mockup uses the 49 permissions and the four initial roles from `spec-rbac.md`. The role descriptions and member counts are samples.

- Left: list of roles, `ADMIN` first with a lock icon. Right: permissions of the selected role.
- Rows are areas. Columns are View, Create, Edit and Delete. Everything else, such as Approve, Import or Publish, is a labelled checkbox under "Other".
- The UI groups permissions from `GET /api/admin/permissions` and translates labels by code. A code without a translation shows the code itself, so a new permission is never hidden.
- Turning on any permission also turns on View for that area. Turning off View turns off the rest. Topics have no View of their own; they use View from Folders. This is a UI aid; the backend does not enforce it.
- `ADMIN` is shown with every box checked and disabled, with one line that explains why.
- A permission the current person does not have is disabled, with a tooltip explaining that they cannot grant it.
- A non-admin sees roles they hold as read only.
- Changes are collected in the save bar. "Review and save" lists each added and removed permission and the number of people affected, because the change applies to their next request.
- When Delete is added for words or folders, the dialog warns that deleting also deletes learner progress.
- Switching roles with unsaved changes is blocked with a message.
- Members open in a `Sheet`: search, add by exact email, remove. The current person's own row has no remove button.
- Phones show a plain list of granted permissions, read only.

| Error code | Message (English) |
| --- | --- |
| `IAM_ROLE_VERSION_CONFLICT` | Someone else changed this role. Load the new version and make your changes again. |
| `IAM_ROLE_IN_USE` | People still have this role. Remove it from them first. |
| `IAM_LAST_ADMIN` | At least one active administrator must remain. |
| `IAM_SELF_ROLE_CHANGE` | You cannot change your own roles. Ask another administrator. |
| `IAM_PRIVILEGE_EXCEEDED` | You can only grant permissions you have yourself. |

## 10. Audit log

- Read only. There is no edit, delete or selection.
- Columns: time, person, action, target. Newest first; the API has no other order, so headers are not sortable.
- Filters: person, action, target type, date range. The default range is the last 7 days. All are in the URL.
- Each action reads as a sentence: "Lan edited the word agreement". The raw code, such as `vocabulary.update`, is in the expanded row.
- Expanding a row shows a Field, Before, After table with changed fields only. `[changed]` is shown as "Changed (not recorded for privacy)".
- Rows with the same `batchId` that follow each other are grouped: "Lan changed the level of 48 words". Filtering by the batch shows all of them.
- `SYSTEM` is shown as "Server command". A deleted person is shown as "Deleted account".
- A target links to its page when it still exists and the person may view it.
- The detail page of a word, folder or role has a "History" link that opens this page filtered by that target.
- Times use the browser's time zone, with the zone shown once above the table.
- On phones each entry is two lines: sentence, then time.

## 11. uikit components

Use existing components with their variants. Do not override their look with classes. Add what is missing to uikit, with a story in both themes.

| Need | Status | Notes |
| --- | --- | --- |
| Table, Badge, Dialog, Sheet, Select, Popover, Tooltip, DropdownMenu, Command, Skeleton, Breadcrumb, Switch, Separator, Sonner | Exists | |
| `Button` size `compact` | Add | 36 px high with 14 px text. The current `sm` is 36 px with 12 px text |
| `Input` and `Select` size `compact` | Add | 36 px high |
| `Checkbox` mixed state | Add | Base UI supports `indeterminate`; the icon must change to a minus |
| `Textarea` | Add | Grows with its content |
| `Kbd` | Add | |
| `EmptyState` | Add | Icon or image, title, text, one action |
| `Pagination` | Add | |
| `DataTable` | Add in `ADMIN/shared` first | Move to uikit when the learner app needs it |
| `BulkBar`, `SaveBar`, `PageHeader`, `PermissionGate` | Add in `ADMIN/shared` | |
| Icons: sort, keyboard, history, filter, shield, lock | Check the registry, add the missing ones | |

A table library is not needed for these features. If the FE wants `@tanstack/react-table`, it goes through the normal dependency decision.

`PermissionGate` and `usePermission` read `GET /api/iam/me/access`. Hiding a button is only for clarity; the backend decides.

## 12. Language, phones and accessibility

**Language**
- Vietnamese and English for all visible text, including `aria-label`, toasts, tab titles and errors. Text lives in the admin app's own `en.json` and `vi.json`, with the same keys in both.
- Suggested key groups: `Admin.Nav`, `Admin.Table`, `Admin.Form`, `Admin.Vocabulary`, `Admin.Review`, `Admin.Roles`, `Admin.Permissions.<code>`, `Admin.Audit.<code>`, `Admin.Errors.<code>`.
- Numbers and dates use `Intl` with the chosen language. Use plural forms in English.
- Vietnamese is usually longer. Navigation labels must fit 240 px on one line; buttons never wrap.

**What works on phones**

| Page | Phone |
| --- | --- |
| Lists | Search, filter, open, single-row actions |
| Review | Everything except keyboard shortcuts |
| Word, folder, lesson forms | View and edit |
| Bulk actions, import, export | Computer only, not shown |
| Roles | View only |
| Audit log | View and filter |

**Accessibility**
- WCAG 2.2 AA. Every control has a visible `ring-2 ring-ring` focus ring and is at least 24 px, 44 px on phones.
- After an action removes the focused element, move focus to a sensible neighbour: the next row, or the search field.
- Dialogs and sheets trap focus and return it to the element that opened them.
- Respect `prefers-reduced-motion`.

## 13. To check against `spec-admin.md`

UI's proposal is used in the mockups until BA decides.

| # | Question | UI proposal |
| ---: | --- | --- |
| 1 | `TranslationStatus` has no rejected state, and there is nowhere to store the reason. What does rejecting do? | Add a rejected state and a reason; learners stop seeing the text; the item leaves the queue. If this is not wanted, remove Reject from the screen |
| 2 | How does undo work after approving? | An API that returns the item to its previous state and writes its own audit entry |
| 3 | Is approval per word, or per definition and example? | Per word on screen. Send the ids that were shown, so text added later is not approved by accident |
| 4 | How is a clash between two editors of a word detected? | A `version` field, as roles have, and 409 |
| 5 | Which filters and sort fields will the word list API accept? | Search, level, translation status, missing data; sort by word, level, last edited |
| 6 | How do bulk actions on "all matching" work? | Send the filter and the expected count; the server refuses if the count differs |
| 7 | Does dictation use the same review queue? | Not in the first version. `material.update` covers approval on the lesson page |

## 14. Acceptance criteria

QA can use these for ADMIN-01 and ADMIN-02 together with the criteria in `spec-admin.md`.

**Shell**
- At 375, 768, 1024 and 1440 px, in both languages and themes, neither the document nor the content area scrolls sideways, and no text is cut or smaller than 12 px.
- For each of the four initial roles, the navigation shows exactly the pages that role may view.
- When a page is opened by URL without permission, the no-permission state appears and no data request is sent.

**Table**
- When a filtered, sorted page is reloaded or opened from a copied link, the same rows and controls appear.
- When sorting, the order is right across pages, not only inside one page.
- When all matching items are selected, Delete is not available.
- When a request fails, filters are kept and "Try again" repeats the same request.
- When typing quickly in search, an older response never replaces a newer one.

**Forms**
- When saving fails for any reason, nothing that was typed is lost.
- When leaving with unsaved changes, the person is asked first.
- When two people save the same item, the second sees the clash and the first person's change remains.

**Review**
- Twenty items can be approved, edited, rejected, skipped and undone using only the keyboard.
- When typing in the translation field, no shortcut runs.
- When shortcuts are turned off, single letters do nothing, also after a reload.
- When an approval fails on the server, the item returns to the queue with a message.

**Roles and log**
- The confirmation dialog lists exactly the permissions that will change.
- `ADMIN` cannot be changed from the UI, and nobody sees a control to change their own roles.
- The audit log shows no email or phone, and has no edit or delete control.

**General**
- An automated accessibility check has no serious error on the three mocked pages in both themes.
- `en.json` and `vi.json` have the same keys, and there is no hard-coded visible text.

## 15. What was checked

The mockups ran in headless Edge at 1440, 1024 and 375 px, in a mix of themes and languages. There was no sideways overflow, no text under 12 px and no console error. Search, sort, selection, read-only mode, every review key, the permission links, the save dialog and the phone menu worked.

Not checked: real data and real response times, screen readers, a real phone, 768 px, and an automated accessibility scan.
