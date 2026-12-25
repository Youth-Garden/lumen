# Icon audit and icon set (UI-12)

Author: UI, 2026-12-24. For UI-12a (AC-522 to AC-529) and UI-12b (AC-530 to AC-533). Read from frontend `27abf77`, plus the files already deleted for UI-10 left out.

Open `icon-mockup/icons.html` in a browser (`theme=light|dark`): the comparison at real size, the icons in use, and the whole set. The SVG paths of the four new icons are in that file, ready to copy.

## 1. Findings

1. Most names already draw Lucide icons. The odd ones out are `chevron-down` (a filled shape with a thinner look), the two sidebar icons (larger frame, rounder corners) and `spinner`.
2. The bigger problem is meaning. `sparkles` is used in twelve files for at least six meanings. Reviewing has five different icons: `droplet`, `clock`, `sparkles`, `layers` and `play`.
3. Six names in use are not registered and only work through the fallback that imports all of Lucide: `x`, `sliders`, `lightbulb`, `coffee`, `rotate-cw`, `alert-triangle`. AC-526 names only the first three.
4. Most icons are drawn at 14 px (28 places) and some at 12 px. Two-pixel strokes become blurry there.
5. 60 registered names are never used.
6. An emoji is used as an icon in `allDonePrompt` (both dictionaries). UI-11 removes that text.

## 2. Tune Lucide or draw our own?

| | Option 1: pick a better Lucide icon | **Option 2: draw four of our own** |
| --- | --- | --- |
| Learning | Graduation cap: means finishing, not starting | Open book with a rising sun, the idea of the logo |
| Reviewing | Two arrows: reads as "repeat" or "share again" | Return arrow around a check: seen again and remembered |
| Streak | Flame, good already | Simpler flame, one inner curve less, clearer at 16 px |
| Memory level | Sprout: thin stem, three separate parts | Two larger leaves, matches the plant pictures |
| Work | Nothing to draw | Four small components |

**Recommendation: option 2** for these four, and Lucide for everything else. The four can be told apart at 16 px, and they give the app its own face where it matters. More own icons would only add upkeep.

## 3. Rules

| Rule | Value |
| --- | --- |
| Frame | 24×24, 2 px kept clear on each side; dots may come closer |
| Stroke | 2 px in the frame, `currentColor`. No `strokeWidth` at the place of use |
| Ends and corners | Round |
| Fill | None. Status is shown by colour and shape, not by a filled version. Remove `fill-current` from `play` |
| Sizes | 16 px beside text and in small buttons, 20 px in navigation and icon buttons, 24 px in headings of dialogs. Larger than 24 px: use an illustration, not an icon |
| Below 16 px | Only `check` inside a checkbox or badge |
| Colour | Text colour or a status token. At least 3:1 against the background |
| Label | Alone in a button or link: `aria-label` on the button. Beside text: `aria-hidden`. The wrapper sets `aria-hidden="true"` unless it receives `aria-label` |
| Exceptions | Flags, Google and other company logos, the plant pictures, `progress-ring` |

**Licence.** Lucide is ISC; the text is in `icon-mockup/LICENSE-lucide.txt` and must stay in the repo. Parts of Lucide come from Feather (MIT), named in the same file. The four own icons are drawn by the team.

## 4. Every name in use

Verdict: **keep** = same drawing; **redraw** = same name, new drawing behind the wrapper (UI-12a); **replace** = the place of use changes to another name (UI-12b).

### Actions and navigation

| Name | Meaning | Where | Verdict |
| --- | --- | --- | --- |
| `arrow-left` | Go back | error, not found, word detail | Keep |
| `chevron-down`, `chevron-up` | Open or close a list | select, language and theme switchers, settings | Redraw `chevron-down` with Lucide; keep `chevron-up` |
| `chevron-right` | Go further, submenu | breadcrumb, folder card, menu, mastery card, study settings | Keep |
| `close` | Close or dismiss | dialog, sheet, toast, tip card | Keep |
| `x` (not registered) | Wrong answer; clear the field | feedback, typing | Replace with `close`; same drawing |
| `check` | Correct, chosen, done | 10 files | Keep |
| `plus`, `minus` | Add; more or less | dialogs, folder pages | Keep |
| `edit` | Edit | profile | Keep |
| `edit-3` | Write a sentence | sentence practice | Replace with `edit` |
| `save` | Save and close the session | study header | Replace with `close`: study results are saved after each answer, so the button only leaves |
| `trash-2` | Delete | folder pages | Keep |
| `search` | Search | command, header, word list | Keep |
| `menu`, `more-horizontal` | Open navigation; more actions | header; breadcrumb, folders | Keep |
| `panel-left-close`, `panel-left-open` | Collapse, expand the sidebar | sidebar | Redraw with Lucide |
| `log-out` | Sign out | header, palette | Keep |
| `refresh-cw` | Three meanings: try again, often missed, change folder | error states; exercises; folder card | Keep for "try again". Often missed: `trending-down`. Change folder: `folder` |
| `rotate-cw` (not registered) | Turn the card | flashcard | Register, keep |
| `play` | Start | overview, folder, mastery | Replace with `review` or `study`, by what the button starts. Without other uses, remove |
| `volume-2` | Play pronunciation | audio buttons, exercises | Keep |
| `eye`, `eye-off` | Show, hide the password | input | Keep |

### Places and content

| Name | Meaning | Where | Verdict |
| --- | --- | --- | --- |
| `overview` | Overview page | sidebar | Keep |
| `home` | The same page | palette, error, not found | Replace with `overview` |
| `vocabulary` | Vocabulary, number of words | sidebar, activity dialog | Redraw with Lucide `book-a`: a letter on a book reads better than a T |
| `book-open` | Four meanings: vocabulary page, total words, new words, flashcards | palette, overview, study bar | Vocabulary and words: `vocabulary`. New words: `study`. Flashcards: `layers`. Then remove |
| `layers` | Flashcards; topic without an image | study entry points; topic grid | Keep for flashcards. Topic without an image: `folder` |
| `folder`, `folder-plus` | Folder; save to a folder | 4 files; word detail | Keep |
| `file-text` | A word in search results | palette | Replace with `vocabulary` |
| `settings` | Settings; also "change goal" | sidebar, study header; goal card | Keep for settings. Goal: `edit` |
| `sliders` (not registered) | Choose your own goal | goal dialog | Register, keep |
| `user` | Account | header, palette | Keep |
| `bell` | Notifications | header, notification card | Keep |
| `sun`, `moon`, `monitor` | Light, dark, follow the device | theme switcher | Keep |
| `flag-vn`, `flag-us`, `flag-jp`, `google` | Language; Google sign-in | switchers, welcome, sign-in | Keep (exception) |

### Learning and progress

| Name | Meaning | Where | Verdict |
| --- | --- | --- | --- |
| `study` | Learn new words | Registered, not used today | Redraw (own icon) and use it for "learn new words" |
| `review` | Review due words | New name; nothing registered means this | Add (own icon) |
| `memory` | Memory level | New name | Add (own icon) |
| `flame` | Streak; also a goal level and time studied | week tracker; goal dialog, goal card | Redraw (own icon). Keep only for the streak |
| `sparkles` | Learn new words, practise, empty list, statistics, level name, goal met | 12 files | Learn: `study`. Practise and review: `review`. Level: `memory`. Goal met: `check`. Empty lists: an illustration. Statistics title: no icon. Keep only for AI content in the admin app |
| `droplet` | Practise ("water the plant") | study bar | Replace with `review`, then remove |
| `clock` | Words due; minutes studied; due page | folder cards, topics, palette; goal card, activity dialog | Due: `review`. Keep for time only |
| `trendingDown` | Often missed | missed words card | Rename the call to `trending-down` (registered twice) |
| `trophy` | Milestone; also the highest goal | activity dialog; goal dialog | Keep for milestones. Goal levels: no icon |
| `zap`, `coffee` (not registered) | Goal levels | goal dialog | Remove: the text and minutes are enough, and the icons add no meaning |
| `activity` | Activity types | activity dialog | Replace with `clock` |
| `shield` | Streak freeze | streak freeze card | Replace with `snowflake`. `shield` means permissions in the admin app |
| `lightbulb` (not registered) | Hint | typing | Register, keep |
| `flag` | Report, without a function | feedback | Remove with UI-03. EXP-07 may use it again to report a word |
| `progress-ring` | Share learned | topic grid | Keep (exception) |
| `info` | More information | calendar, mastery card, toast | Keep |
| `alert-triangle` (not registered) | Warning | toast | Register, keep |
| `loader-2`, `spinner` | Loading | buttons, toast, lists; page loading | One meaning: draw both the same in UI-12a, then use `loader-2` and remove `spinner` |

## 5. Names the admin app needs

Already registered: `users`, `shield`, `shield-check`, `lock`, `headphones`, `image`, `send`, `upload`, `filter`, `undo`, `target`, `arrow-right`, `chevron-left`, `flag`, `sparkles`.
To add: `history` (audit log), `arrow-up-down` (sort), `download` (export), `keyboard` (shortcuts), `snowflake`.

`filter` changes to Lucide `list-filter`, because the funnel closes up at 16 px. `undo` changes to `undo-2`, which matches the other arrows.

## 6. Names to remove in UI-12b

- **Second names:** `layout-dashboard`, `sidebar-toggle`, `sidebar-open`, `sidebar-close`, `sidebar-left`, `close-circle`, `x-circle`, `rotate-ccw`, `refresh`, `arrow-down`, `book-marked`, `trendingDown`, `study-graduate`, `graduate`, `more`.
- **Not used:** `alert-circle`, `award`, `ban`, `bar-chart`, `bold`, `book`, `bookmark`, `brain`, `cardiology`, `check-circle`, `command`, `credit-card`, `danger`, `file-question`, `github`, `heading-2`, `italic`, `languages`, `link`, `list`, `list-ordered`, `mail`, `mic`, `mic-off`, `newspaper`, `pause`, `pen-tool`, `pie-chart`, `plant-growth`, `plant-stage-0` to `plant-stage-5`, `plant-wilted`, `quiz`, `quote`, `redo`, `square`, `star`, `strikethrough`, `tag`, `twitter`, `youtube`.
- **Free after the replacements:** `x`, `edit-3`, `save`, `home`, `book-open`, `file-text`, `play`, `droplet`, `zap`, `coffee`, `activity`, `spinner`.

Search again before removing: some names may be used by work that is not merged yet, such as dictation.

## 7. How to build UI-12a

1. Add `study-icon.tsx`, `review-icon.tsx`, `memory-icon.tsx` and `flame-icon.tsx` in `UI/icons/svgs/`, with the paths from `icon-mockup/icons.html` and the same props as Lucide.
2. Import Lucide icons by name instead of `import * as LucideIcons`, and type the registry with `satisfies`, so that `IconName` is the list of names and an unknown name fails the type check. Today `(string & {})` lets any text through.
3. Register the six names from finding 3. All six are needed until UI-12b, because UI-12a changes nothing outside uikit.
4. Names held in data (`iconName: string` in `daily-goal-dialog.tsx`) no longer pass the type check. If that cannot be solved inside uikit, tell BA: AC-522 allows no change outside it.

## 8. What was checked

All names were collected by a script over `apps/web/src` and `packages/uikit/src`, then read where the meaning was unclear. The four own icons were looked at pixel by pixel at 16, 20 and 24 px, and the whole set at 20 px, in both themes. All comparison icons share the 24 px frame and 2 px stroke.

**Size of the web bundle (AC-526), all JavaScript the browser can download after `pnpm build`:**

| | Commit | Files | Bytes | Bytes with gzip |
| --- | --- | ---: | ---: | ---: |
| Before | `e067b3a` | 42 | 4,517,253 | 1,323,150 |
| After | `8eba501` | 46 | 4,016,728 | 1,206,710 |

UI-12a is `caf96e1`. The two builds also differ by UI-01b, UI-02 and the shared packages of ADM-FE-01, so the drop of about 500 kB is not from the icons alone. Measured in `frontend/apps/web/.next/static`; the gzip number adds up each file compressed on its own:

```bash
find . -name '*.js' -exec cat {} + | wc -c
find . -name '*.js' -exec sh -c 'gzip -c "$1" | wc -c' _ {} \; | awk '{ sum += $1 } END { print sum }'
```

Images of the icon sheet and five screens are in `ui-before/` and `ui-after/` as `icons-<sheet or screen>--<theme>--<width>.jpg` (AC-529).

Not checked: recognition by someone who has not seen them (AC-527, QA).
