# Lumen UI direction

2026-12-24. Proposed by UI, built by FE. Work item ids follow `backlog.md` (UI-01 to UI-12) and `D-37`.
Code read: frontend `e417bc4`. The app has two themes, `light` (default) and `dark`, and no other (`WEB/shared/components/providers/theme-provider.tsx`).

Short forms: `UI/` = `frontend/packages/uikit/src/`, `WEB/` = `frontend/apps/web/src/`.

**Before images** were taken on `e417bc4`, see section 7. Contrast numbers are calculated from tokens; the 375 px numbers were measured in a browser.

Newer documents replace parts of this one: `dashboard-ui.md` (package 7), `study-ui.md` (rating buttons and session screens), `icon-audit.md` (icons).

## 1. Summary

- Keep the brand colour `#66abff`, the open layout and the current components. Add no library.
- First: contrast in light. Dark mostly passes, except the selected sidebar item, the delete button, focus rings and faded text.
- The values the report proposed for its items 1 and 3 are **not enough**; the right ones are in section 3.
- New and most serious: at 375 px the sidebar does not collapse and leaves 47 px for content (measured).
- BA added `UI-08` (phones), `UI-09` (focus, field borders, faded text) and `UI-10` (delete unused files).

## 2. Checking the report (section 6)

| Claim in the report | Result | Notes |
| --- | --- | --- |
| White text on the main button 2.38 | Correct | The button is a gradient: 2.37 at the top, 2.87 at the bottom. Wrong only in light |
| Fix with `#1c3a41` (5.10) | **Not enough** | Passes only at the top edge. Bottom edge 4.21, pressed 3.82. Use `#002757` |
| Main button in dark reaches 8.07 | Partly correct | The selected sidebar item has a hard-coded `text-white`, so dark is also only 2.37 (`WEB/features/dashboard/components/sidebar.tsx:181,190,201`) |
| Word names in the grid 2.33 | Correct | The grid sits on `--background`, so in practice 2.11 |
| White on success / warning / destructive 2.54 / 2.15 / 3.24 | Correct | In dark, white on destructive is also 3.23 |
| Tokens `#047857`, `#a84a08`, `#be185d` | **Not enough** | Pass on a plain background. On a 10% tint over `--background` they reach 4.27 / 4.46 / 4.58; on a 20% hover only 3.71–3.86 |
| Badge `default` uses `--chart-4` for text in light | Passes, but the token means something else | Add a text token, `--primary-strong` |
| 64 places with 9–11 px text | 66 places | Including 10.5 px, without stories |
| `font-bold` or heavier 149 times | 153 times | The web loads weights up to 800 only, so `font-black` looks like `font-extrabold` |
| 22 files use raw Tailwind colours | 27 files | 24 in web, 3 in uikit |
| `font-heading` on 33 lines, without a token | Correct | 25 files |
| Reduced motion not handled | Correct | Recharts 3.9 respects it by itself; Framer Motion, CSS and the WebGL background on sign-in do not |
| Feedback panel has hard-coded colours | Correct | Its text has enough contrast today. The reason to change is the theme, not contrast |
| Due count shown twice | **3 times** | Badge, large number and button text |
| Total words shown twice | **3 times** | Twice in the main card, once in the memory card |
| `MotionConfig` goes in `layout.tsx` | Change | That file is a server component. Put it in `WEB/shared/components/providers/index.tsx` |

Also found:

| # | Problem | Evidence |
| --- | --- | --- |
| N1 | The sidebar is always shown, `w-64` by default, with no class that hides it on small screens | `sidebar.tsx`, `WEB/store/ui.store.ts` (expanded without a cookie). Measured at 375 px: sidebar 256, frame 95, content 47 px, the same on overview, vocabulary, folders, topics, word list, due words and settings. Images `*--375.jpg` |
| N2 | Focus ring `ring-primary/40` is only 1.33–1.38 in light and about 2.2 in dark; the standard is 3 | `button.tsx`, `switch.tsx`, `tabs.tsx`, `input.tsx`, `segmented-tabs.tsx` |
| N3 | Four clickable elements turn the focus ring off | Links in `sidebar.tsx`, `mastery-overview-card.tsx`, `plant-mastery-ring.tsx`, `segmented-mastery-gauge.tsx` |
| N4 | Streak card: white on orange 1.71–3.59, wrong in both themes | `hero-streak-card.tsx` |
| N5 | Faded text `text-muted-foreground/60` is only 2.42–2.54 in light, 3.29 in dark; includes field placeholders | `input.tsx`, `sidebar.tsx`, `study-flashcard.tsx`... |
| N6 | The back of the card and the hidden rating buttons still take focus with Tab | `study-flashcard.tsx`, `study-view.tsx` (`opacity-0`) |
| N7 | The folder card is a `div` with `onClick` and cannot be used with a keyboard | `folder-card.tsx` |
| N8 | Folder name on a light cover: about 2.5 at worst | `folder-card.tsx`, overlay `via-black/30` |
| N9 | Delete button: white text 3.02–4.27, hard-coded colours | `button.tsx:21` |
| N10 | A switch that is off almost disappears in light (1.20) | `switch.tsx` |

## 3. Tokens

Change only `UI/styles/globals.css`.

### 3.1 New values

| Token | Light: old → new | Dark: old → new | Used for |
| --- | --- | --- | --- |
| `--primary` | `#66abff`, keep | `#66abff`, keep | Button background, colour areas |
| `--primary-foreground` | `#ffffff` → `#002757` | `#0b0f17`, keep | Text and icons on `--primary` |
| `--primary-strong` (new) | `#2054a8` | `#66abff` | Text, icons and progress bars in the main colour on the page |
| `--success` | `#10b981` → `#065f46` | `#10b981`, keep | Text, icons, tints |
| `--success-foreground` | `#ffffff`, keep | `#0b0f17`, keep | Text on a solid background |
| `--warning` | `#f59e0b` → `#92400e` | `#f59e0b`, keep | As above |
| `--warning-foreground` | `#ffffff`, keep | `#0b0f17`, keep | |
| `--destructive` | `#ff4395` → `#9d174d` | `#ff4395` → `#ff74b1` | As above |
| `--destructive-foreground` | `#ffffff`, keep | `#ffffff` → `#0b0f17` | |
| `--info` (new) | `#075985` | `#38bdf8` | Badge `info`, streak freeze |
| `--info-foreground` (new) | `#ffffff` | `#0b0f17` | |
| `--input` | `#cbd5e1` → `#76869c` | `#334155` → `#64748b` | Borders of fields and checkboxes, background of a switch that is off |

`--border`, `--ring`, `--muted-foreground`, backgrounds and radii stay. `#002757` is already the light value of `--ring`, so no new hue is added.

Declare in `@theme inline`:

```css
--color-primary-strong: var(--primary-strong);
--color-info: var(--info);
--color-info-foreground: var(--info-foreground);
--font-heading: var(--font-sans);
```

### 3.2 Contrast before and after

Method: the WCAG 2.x formula, transparent colours blended in sRGB, cut to two decimals. "Lowest" is over five backgrounds: `card`, `background`, `popover`, `muted`, and 50% `muted` on `card`.
Limits: normal text 4.5; large text, icons and control borders 3.0. Bold numbers do not pass.

**Text on a solid background**

| Pair | Light before | Light after | Dark before | Dark after |
| --- | ---: | ---: | ---: | ---: |
| Main button, top edge | **2.37** | 6.18 | 8.06 | 8.06 |
| Main button, bottom edge of the gradient | **2.87** | 5.11 | 6.66 | 6.66 |
| Main button, pressed | **3.16** | 4.64 | 6.05 | 6.05 |
| Selected sidebar item | **2.37** | 6.18 | **2.37** | 8.06 |
| Delete button | **3.02–4.27** | 7.88 | **3.02–4.27** | 7.65 |
| Text on `--success` | **2.53** | 7.68 | 7.56 | 7.56 |
| Text on `--warning` | **2.14** | 7.09 | 8.93 | 8.93 |
| Text on `--destructive` (notification count) | **3.23** | 7.88 | **3.23** | 7.65 |

**Coloured text on the page** (on `card` / lowest over five backgrounds)

| Text colour | Light before | Light after | Dark before | Dark after |
| --- | ---: | ---: | ---: | ---: |
| Main colour | **2.33 / 1.83** | 7.12 / 5.61 | 7.39 / 6.12 | 7.39 / 6.12 |
| Success | **2.49 / 1.96** | 7.54 / 5.94 | 6.92 / 5.73 | 6.92 / 5.73 |
| Warning | **2.10 / 1.66** | 6.96 / 5.48 | 8.18 / 6.77 | 8.18 / 6.77 |
| Destructive | **3.17 / 2.50** | 7.74 / 6.10 | 5.43 / **4.49** | 7.01 / 5.81 |
| Info | no token yet | 7.42 / 5.85 | no token yet | 8.20 / 6.79 |

**Badge: coloured text on a 10% tint over `card`**

| Badge | Light before | Light after | Dark before | Dark after |
| --- | ---: | ---: | ---: | ---: |
| `default` | **2.15** | 6.11 | 6.26 | 6.26 |
| `success` | **3.27** | 6.44 | 7.83 | 5.97 |
| `warning` | **2.90** | 5.96 | 8.74 | 6.97 |
| `destructive` | **2.81** | 6.50 | 4.90 | 6.07 |
| `info` | **3.56** | 6.34 | 6.98 | 6.89 |

Tints up to 20% (hover, pressed), lowest over `card`, `background`, `popover` and 50% `muted`: light 4.56, dark 4.51. So **never use a tint above 20%** with text of the same colour.

**Controls and faded text**

| Pair | Light before | Light after | Dark before | Dark after |
| --- | ---: | ---: | ---: | ---: |
| Focus ring on `background` | **1.33** | 13.11 | **2.23** | 8.06 |
| Field border on `card` | **1.45** | 3.64 | **1.69** | 3.69 |
| Switch that is off, on `card` | **1.20** | 3.64 | **1.69** | 3.69 |
| Knob of a switch that is on | **2.37** | 6.46 | **2.37** | 8.06 |
| Placeholder on `card` | **2.52** | 5.78 | **3.08** | 6.28 |
| Group label in the sidebar | **2.42** | 5.24 | **3.38** | 7.48 |
| `HighlightText` | **1.99** | 6.08 | 5.12 | 5.12 |

## 4. Commit packages for FE

**Working order (set by BA):** UI-01a → UI-08 → UI-10 → UI-01b → UI-02 → UI-12a → UI-11 → UI-03 → UI-09 → UI-12b → UI-05a → UI-05b → UI-06 → UI-07.
The package numbers below are only names that `backlog.md` refers to, not an order.

Each package is one commit in the `frontend` submodule, branch `lumen-complete`. Checks for every package:

```powershell
# in frontend/
pnpm lint
pnpm test
pnpm build
# in frontend/apps/web
pnpm exec tsc --noEmit
```

Do not override shared components with classes. When a new look is needed, add a `variant` in uikit.

### Package 1. UI-01a: text colour of the main button (separate commit)

| File | Change |
| --- | --- |
| `UI/styles/globals.css` | `--primary-foreground` in light becomes `#002757` |
| `WEB/features/dashboard/components/sidebar.tsx` | Three `text-white` for the selected item become `text-primary-foreground` |
| `WEB/features/vocabulary/components/cards/current-learning-folder-card.tsx` | Folder icon: remove `text-white` so it inherits `text-primary-foreground` |
| `UI/styles/__tests__/contrast.spec.ts` (new) | Reads `globals.css` and calculates contrast for both themes with a pure function, no library |

AC:
- When running `contrast.spec.ts`, then text on the main button reaches ≥ 4.5 at the top edge, bottom edge and when pressed, in both themes; `--primary` is still `#66abff`.
- When opening the sidebar in both themes, then text and icon of the selected item use `--primary-foreground`.
- When reverting this commit, then only the text colour on the main colour goes back.

### Package 2. UI-01b: main colour text on light backgrounds

| File | Change |
| --- | --- |
| `UI/styles/globals.css` | Add `--primary-strong` and its `@theme` mapping |
| `UI/components/ui/badge.tsx` | `default`: `bg-primary-strong/10 text-primary-strong` |
| `WEB/features/vocabulary/components/cards/vocabulary-word-card.tsx` | Word name: `text-foreground` |
| `WEB/shared/components/highlight-text.tsx` | `text-primary` becomes `text-primary-strong`, keep the background `bg-primary/20` |
| Other files that use `text-primary` | Text and icons become `text-primary-strong`. Do not change `text-primary-foreground` |
| Progress bars that use `bg-primary` | Become `bg-primary-strong` (light 2.12 → above 5). Button backgrounds keep `bg-primary` |

AC:
- When searching for a standalone `text-primary` in `UI/` and `WEB/` (without stories), then nothing is found.
- When running `contrast.spec.ts`, then `--primary-strong` reaches ≥ 4.5 on all five backgrounds and on a 10% tint, in both themes.

### Package 3. UI-02: status tokens (separate commit)

| File | Change |
| --- | --- |
| `UI/styles/globals.css` | Success, warning, destructive and info as in table 3.1 |
| `UI/components/ui/badge.tsx` | `success`, `warning`, `destructive`, `info`: `bg-<token>/10 text-<token>`; remove the `dark:` classes |
| `UI/components/ui/button.tsx` | `destructive`: `bg-destructive text-destructive-foreground hover:bg-destructive/90`; remove the gradient and hard-coded colours |
| `UI/components/ui/button.tsx` | Add three variants `success-soft`, `warning-soft`, `destructive-soft`: `bg-<token>/10 text-<token> hover:bg-<token>/15 active:bg-<token>/20`, no border. MEM-05 needs a fourth, `info-soft`, for the "Easy" button (`study-ui.md`, section 3) |
| `UI/components/ui/sonner.tsx` | Icons use `text-success`, `text-warning` |
| `WEB/features/study/components/study-rating-button.tsx` | Choose the variant from `sentiment`; remove the class table and the `fill` prop (nothing uses `solid`); remove `opacity-80` on the shortcut, which leaves the text at 3.8–4.3 in light |

AC:
- When running `contrast.spec.ts`, then text on solid backgrounds, on the five backgrounds and on tints up to 20% all reach ≥ 4.5 in both themes.
- When reading `study-rating-button.tsx`, then `border`, `emerald`, `amber` and `rose` are gone.
- When looking at the delete and rating buttons, then text or an icon identifies them, not only colour. In light, warning and destructive are both dark, so people with red-green colour blindness can hardly tell them apart.

### Package 4. UI-03: feedback panel

File: `WEB/features/study/components/study-feedback-drawer.tsx`.

- Remove `bg-[#183a31]`, `bg-[#4e1d1f]`, `text-white`, `backdrop-blur-xl`. Use the `bg-popover` that `SheetContent` already has.
- Icon and title: `text-success` or `text-destructive`. Keep the `check` / `x` icon and the title text.
- Correct answer: `text-success`, keep the underline. Word: `text-foreground`. Meaning and part of speech: `text-muted-foreground`.
- Remove the `flag` icon. Image frame: `bg-muted`, no border.

AC:
- When answering right and wrong in both themes, then the panel follows the theme; the title reaches ≥ 4.5 (light 7.68 / 7.88; dark 6.92 / 7.01).
- When looking at a greyscale image, then right and wrong can still be told apart by icon and text.
- When pressing Space or Enter, then the next question opens as today.

### Package 5. UI-09: focus, fields and faded text

| File | Change |
| --- | --- |
| `UI/components/ui/{button,switch,tabs,segmented-tabs,checkbox,scroll-area}.tsx` | `focus-visible:ring-2 focus-visible:ring-ring`. Button also gets `ring-offset-2 ring-offset-background`, because in dark `--ring` equals the button colour |
| `UI/components/ui/input.tsx` | `border-input`; focus `border-ring ring-2 ring-ring`; placeholder `text-muted-foreground`; `dark:bg-input/30` becomes `dark:bg-muted/50`, the `input/*` backgrounds when disabled become `bg-muted/50` |
| `UI/components/ui/checkbox.tsx` | `dark:bg-input/30` becomes `dark:bg-muted/50` |
| `UI/components/ui/switch.tsx` | Off `bg-input`, on `bg-primary-strong`, knob `bg-background` |
| `UI/styles/globals.css` | `--input` as in table 3.1. Change it in the same commit as the three files above, because `bg-input/*` depends on this token |
| `sidebar.tsx`, `mastery-overview-card.tsx`, `plant-mastery-ring.tsx`, `segmented-mastery-gauge.tsx`, `heatmap-grid.tsx` | Add or change focus to `ring-2 ring-ring` |
| Text with `text-muted-foreground/40` to `/80` | Remove the fading. Decorative icons in empty states may keep it |
| `WEB/features/study/components/study-typing.tsx` | Remove the classes that override border, focus and shadow of `Input`; keep only text size and height |

AC:
- When moving with Tab through sign-in, sidebar, overview, folders and a study session, then every stop has a visible focus ring in both themes.
- When running `contrast.spec.ts`, then `--ring` and `--input` reach ≥ 3 on `card`, `background`, `popover`.

### Package 6. UI-08: phones

Today at 375 px: 375 − margin 24 − sidebar 256 − padding 48 = **47 px**, which matches the browser measurement. The document does not scroll sideways (`scrollWidth` 375), but the content inside is cut: the due page needs 344 px and the frame has 95 px. The images show titles broken letter by letter, topic tiles on top of each other, and a cut study bar and notification panel. Collapsed, 223 px remain, while the search field alone is 240 px wide.

| File | Change |
| --- | --- |
| `WEB/features/dashboard/components/layout.tsx` | Sidebar frame `hidden md:flex`; no margin and radius on the content frame below `md`; padding `px-4 md:px-10` |
| `WEB/features/dashboard/components/sidebar-nav.tsx` (new) | Move the navigation list out of `sidebar.tsx` so both can use it |
| `WEB/features/dashboard/components/mobile-nav-sheet.tsx` (new) | `Sheet side="left"` opened with `usePortal`; choosing an item closes it |
| `WEB/features/dashboard/components/header.tsx` | `IconButton` opens the menu, `md:hidden`; the search field shrinks to fit (`min-w-0 flex-1 md:flex-none`), its shortcut is hidden below `sm` |
| `en.json`, `vi.json` | `openMenu` |

Show and hide with Tailwind classes; do not branch the JSX on screen size.

AC:
- When opening every main page at 375 px, in English and Vietnamese, then the `scrollWidth` of the document and of `#main-content` do not exceed the visible width, and the content is at least 340 px wide. Measuring only the document is not enough: today's version already passes that.
- When opening the menu with the keyboard, then Escape closes it and the current item is marked.
- When viewing at 1440 px, then the layout is as before.
- When in a study session at 375 px, then "Hide shortcuts" does not cover the progress bar (`study-header.tsx`) and the content has at least 16 px on each side. Today both are wrong, see `study-choice--*--375.jpg`.

Do it before package 7, because the new overview must be checked at 375 px.

### Package 7. UI-11: overview with one main task

**Replaced.** Build UI-11 from `dashboard-ui.md` and AC-513 to AC-521 and AC-546 to AC-549 in `backlog.md`. The old plan for this package was removed; it is in the git history.

### Package 8. UI-05a: reduced motion

| File | Change |
| --- | --- |
| `WEB/shared/components/providers/index.tsx` | Wrap in `MotionConfig reducedMotion="user"` |
| `UI/styles/globals.css` | The CSS block below |
| `WEB/features/auth/components/silk.tsx` | `useReducedMotion` from Framer Motion; with reduced motion, `frameloop="demand"` and a still background. Not needed once BRAND-03 removes this file |

```css
@media (prefers-reduced-motion: reduce) {
  *,
  ::before,
  ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .animate-spin {
    animation-duration: 1.5s !important;
    animation-iteration-count: infinite !important;
  }
}
```

The spinner stays because it shows a state. Dialog and Sheet are removed as soon as they close, without waiting for the effect, so they do not get stuck.

AC:
- When reduced motion is on, then the card flips at once, the sign-in background is still, and the loading button still spins.
- When reduced motion is on, then dialogs, sheets, menus and tooltips open and close, and a whole study session works.

### Package 9. UI-05b: type scale

| Role | Class |
| --- | --- |
| Main numbers, the word being studied | `text-3xl` to `text-5xl font-extrabold` |
| Page title | `text-2xl sm:text-3xl font-bold` |
| Card title | `text-base font-semibold` |
| Body | `text-sm`, `font-medium` for emphasis |
| Labels, notes, Badge | `text-xs`, Badge `font-semibold` |

The dashboard has its own four sizes, see `dashboard-ui.md`.

- Declare `--font-heading` in `@theme` (section 3.1). This touches fewer files than removing the class from 25 files and does not change today's look.
- Badge `sm`: `text-xs`; it differs from `default` by horizontal padding.
- Change 66 places from `text-[9px]` to `text-[11px]` into `text-xs`. `heatmap-grid.tsx` also needs `leading-none` and a check that labels do not overlap.
- `font-black` becomes `font-extrabold`, because the web does not load weight 900.
- `CardTitle` in uikit becomes `font-semibold`; remove the repeated `font-bold font-heading` in the overview cards.

AC:
- When searching for `text-\[(9|10|10\.5|11)px\]` and `font-black` in `UI/` and `WEB/` (without stories), then nothing is found.
- When viewing the overview at 375 px and 1440 px in Vietnamese, then no text is cut or overlaps.

### Package 10. UI-06: flashcard and topic path

Waits for SEED-05 and FIX-FE-02. The keyboard part does not need data; make it a separate commit and do it early.

| File | Change |
| --- | --- |
| `study-flashcard.tsx` | Remove the box around the speaker icon. The back gets at most one example, `text-sm text-muted-foreground`, `line-clamp-2`; without an example, render nothing |
| `study-flashcard.tsx`, `study-view.tsx` | `inert` on the hidden side of the card and the hidden buttons |
| `folder-topic-grid.tsx` | Topic tiles become `<button type="button">`, focus `ring-2 ring-ring`, `aria-pressed`. Remove `shadow-sm`. Numbers use `text-success`, `text-warning` |
| `folder-topic-grid.tsx` | Badge "Continue" on **one** topic: the first in list order with `learnedCount < count` |
| `folder-card.tsx` | The card becomes a `<button type="button">` with focus. Overlay `from-black/80 via-black/60` |
| `en.json`, `vi.json` | `continueTopic` |

AC:
- When using Tab and then Enter or Space, then topics and folders can be chosen, with visible focus in both themes.
- When the card is not flipped, then Tab does not stop on the back's buttons or the rating row.
- When every topic is learned, then there is no "Continue" label.
- When a word has no example, then the back has no empty gap.
- When the cover is fully white, then the folder name still reaches ≥ 4.5 (a 60% black overlay gives 5.74).

### Package 11a. UI-10: delete 9 unused files

By `D-48`: `study-page`, `study-session-action-card`, `review-readiness-chart`, `daily-goal-widget`, `study-goal-consistency-chart`, `neon-gradient-card`, `highlighter`, `flashcard-review`, `flashcard-grade-buttons`. Separate commit, together with the translation keys only these files use.

AC: as for UI-10 in `backlog.md`.

### Package 11. UI-07: remaining raw colours

| Used today | Replace with | Files in `WEB/features` |
| --- | --- | --- |
| `emerald-*` | `success` | `activity-info-dialog`, `weekly-goal-tracker-card`, `streak-freeze-card`, `study-choice-meaning`, `study-choice-term`, `study-completed` |
| `amber-*` | `warning` | `activity-info-dialog`, `study-typing`, `current-learning-folder-card`, `notification-prompt-card`, `plant-mastery-ring` |
| `rose-*` | `destructive` | `weekly-goal-tracker-card`, `study-choice-meaning`, `study-choice-term`, `study-completed` |
| `sky-*`, `blue-*` with a meaning | `info` | `streak-freeze-card`, `weekly-goal-tracker-card`, `study-completed`, `word-detail-sheet` |
| `blue-*`, `indigo-*` as background decoration | `primary` | `auth/components/layout`, `welcome-language-page`, `dashboard/components/layout`, `study-view` |
| `slate-*` | `stroke-border` | `plant-mastery-ring` |
| `indigo-*` in the activity map | `primary-strong` at 20, 40, 60, 80 and 100%; empty cells `bg-muted/50` | `heatmap.utils.ts` |
| `emerald-400`, `amber-400` on covers | `text-white` for the icon | `folder-card` |

Activity map: the five levels on `card` reach 1.36 / 1.94 / 2.89 / 4.49 / 7.12 in light and 1.44 / 2.25 / 3.48 / 5.18 / 7.39 in dark. The lowest is faint on purpose; the exact number is in a tooltip that opens with the keyboard.

AC:
- When searching for raw Tailwind colours in `WEB/`, then nothing is found, except brand colours of third parties.
- When answering a multiple-choice question, then the right and wrong tiles have an icon or text besides the colour.

## 5. What to keep

- The `--primary` colour, radii, shadows, the portal structure and the shortcuts in a study session.
- The graded colours of the ring chart (`--chart-*`). Neighbouring levels differ by only 1.24–1.46, so the list of labels and numbers below it must stay.
- Plant pictures, flags, the Google logo and the left panel on sign-in are illustrations; do not turn them into tokens.

Principles, not pictures or layouts, were taken from the sources named in the report: Duolingo (one clear path, with review inside it) led to package 7 and the "Continue" label; Memrise (listen first, then recall) led to a prominent listen button on the card without a box around it.

## 6. Dependencies and risks

| Risk | How to handle it |
| --- | --- |
| Packages 1 and 3 change the look of the whole app | Separate commits, before and after images, reviewed by the owner under `D-37` |
| Reverting package 3 after package 4 and later ones use `info` or the `-soft` variants | Revert from the latest package back, or restore only the token values |
| The brand pink becomes dark pink in light | Needed to reach 4.5. To keep `#ff4395`, use it only for decorative areas |
| Package 2 touches many files FE is fixing | Do packages 1 to 4 when FE does not hold `word-detail-sheet.tsx` |
| `tailwind-merge` with new colour names | `contrast.spec.ts` cannot catch this. Check the after images of Badge and buttons |

## 7. Before and after images

Before images: `ui-before/`, taken on 2026-12-24 on frontend `e417bc4` with a test account. After images: `ui-after/`, same file names.
File name: `<screen>--<theme>--<width>.jpg`. Each screen has `light` and `dark` at 1440 and 375.

| Screen | Address or how to open | Package 1 | Package 3 | Before image |
| --- | --- | :-: | :-: | --- |
| `login` | `/login` | x | | Complete |
| `login-error` | `/login`, send an empty field | | x | Complete |
| `welcome` | `/welcome` | x | | Complete |
| `overview` | `/` | x | x | Complete |
| `overview-empty` | `/`, account that has not studied | x | x | Complete |
| `vocabulary` | `/vocabulary` | x | x | Complete |
| `folders` | `/vocabulary/folders` | x | | Complete |
| `topics` | `/vocabulary/folders/:id` | x | x | Complete |
| `words` | `/vocabulary/folders/:id/topics/:topic` | x | | Complete |
| `word-detail` | Press a word | x | | Complete |
| `due` | `/vocabulary/due` | x | | **Missing data:** only the empty state, no due words |
| `study-front`, `study-back` | Flashcard before and after flipping | | x | Complete |
| `study-wrong` | Feedback panel for a wrong answer (typing) | x | x | Complete |
| `study-choice`, `study-correct` | Multiple choice; feedback panel for a right answer | x | x | Complete |
| `study-completed` | End of a session | x | x | Complete, without a list of missed words |
| `delete-folder` | Dialog to delete your own folder | | x | Complete |
| `notifications` | Open the bell | | x | **Missing data:** no unread notification, so no count |
| `settings` | `/settings` | x | x | Complete |

Newer images of the dashboard, from frontend `27abf77` with sample data, are `ui-before/dashboard-*.jpg`; see `dashboard-ui.md`.

When taking after images:
- Turn off extensions that force dark mode (Dark Reader), otherwise both themes have wrong colours.
- Wait until data has loaded. The API allows 100 requests a minute; opening many pages at once is refused and the image shows only placeholders.
- Turn off colour transitions when switching themes, then take the image at once.
- The images are JPEG for comparing by eye; do not pick colour values from them.

## 8. Not checked

- Contrast is calculated from tokens; places with `backdrop-blur`, shadows or a background image were not measured on images.
- The folder overlay is calculated for the worst case, a white image, not for every real cover.
- `font-mono` names Cousine, but the web does not load it, so phonetic text uses the device's monospace font. Seen on Windows only, not on macOS or phones.
- `prefers-reduced-motion` and the Tab order were only read from the code.
- 375 px is a small browser window on a computer, not a real phone.

## 9. Identity

The three logo directions and the recommendation: `brand/README.md`. Illustrations: `image-style.md`. This section applies to all of them.

**Character:** bright, calm, encouraging. Lumen is like a patient study partner: it speaks briefly, shows the next step, does not push, and does not blame the learner for forgetting or missing a day.

**Colours**

| Role | Light background | Dark background |
| --- | --- | --- |
| Main shape of the logo | `#2054a8` | `#66abff` |
| Light, accent | `#ffb422` | `#ffc95c` |
| The word "Lumen" | `#002757` | `#f8fafc` |
| One-colour version | Black or `#002757` | White |

Yellow is only an accent: never a text colour, and never a substitute for `--warning`.

**Shapes:** flat areas, soft corners, round line ends, few details. One picture says one thing. Logo, banner, word images and empty states share this palette.

**Clear space:** at least 1/4 of the symbol's height around the logo. At 24 px and below use only the symbol, without the name.

**Avoid**
- Gradients, shadows, glows or 3D shapes in the logo and illustrations.
- Placing the logo on a photo, tilting or stretching it, or using colours outside the table.
- Redrawing it with an AI image tool. Edit only the SVG files.
- Shapes that look like the mascot or logo of another language app.
- Promises, numbers or praise on banners and share images that are not true.
