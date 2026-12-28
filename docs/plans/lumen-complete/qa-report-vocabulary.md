# Lumen vocabulary release-gate QA report

Date: 2026-12-26 (Asia/Bangkok)

Result: no release sign-off. Item-5 acceptance evidence is incomplete because the web gates contain failures and the isolated PostgreSQL service required for backend integration/E2E and live API persistence was unavailable.

## Scope and preservation

- Root dirty files were preserved, including `backlog.md`, `decisions.md`, the frontend submodule, and this report.
- Frontend was branch `lumen-complete` with the reported 45 uncommitted MEM-05 entries. BE-2 was branch `lumen-be2` with the reported six uncommitted test changes.
- No frontend/backend product file was edited. No commit, merge, push, deploy, or production migration was performed. Only this report was changed by QA.

## Frontend commands

Commands ran from the indicated workspace directories.

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm.cmd exec tsc --noEmit` (web) | 2 | 13 TypeScript errors: missing `UseCounterActions.setCount`; unsupported `sessionStats`; and stale references to `masteryScore`, `FlashcardShortcutKey.MASTERED/REVIEW`, `FlashcardRating`, `DueWord`, `toReviewRequest`, `applyProgressToFolderCache`, and `getReviewedProgress`. |
| `pnpm.cmd exec tsc --noEmit` (admin) | 0 | Passed with no output. |
| `pnpm.cmd lint` (web) | 0 | ESLint passed. |
| `pnpm.cmd lint` (admin) | 0 | ESLint passed. |
| `pnpm.cmd test` (web) | 1 | 4 failed / 85 passed test files; 3 failed / 510 passed tests. Failures include `use-study-shortcuts`, two `use-study-answer-validation` tests, and setup/runtime failures in `study.mappers` and `review-cache.utils` from missing `FlashcardRating`; one reports `submitReview is not a function`. |
| `pnpm.cmd test` (admin) | 0 | 5 files and 40 tests passed. Vitest emitted repeated jsdom `Window's scrollTo() method` notices. |
| `pnpm.cmd build` (frontend root) | 1 | Shared API build completed; web Next build failed because Turbopack could not resolve `@radix-ui/react-dismissable-layer` from `@radix-ui/react-dialog`. Admin was not reached by the chained command. |

## Backend commands (BE-2)

Backend lint was run without the package script's `--fix` to preserve dirty files.

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm.cmd exec tsc --noEmit` | 0 | Passed with no output. |
| `pnpm.cmd exec eslint "{src,apps,libs,test}/**/*.ts"` | 0 | 0 errors, 4 warnings in `setting-rules.spec.ts` (`@typescript-eslint/no-unsafe-argument`). |
| `pnpm.cmd test -- --runInBand` | 0 | 79 suites and 996 tests passed. |
| `pnpm.cmd build` | 0 | `nest build` passed. |
| `pnpm.cmd exec jest --runInBand` focused `record-reviews.dto`, `study-queue.dto`, `word-memory.response.dto` specs | 0 | 3 suites and 55 tests passed. |

## Integration, E2E, and targeted vocabulary checks

Database-backed commands used only the isolated target `TEST_DATABASE_URL=postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete_test_base`. A read-only connectivity check returned `PG_55432=False` and `REDIS_56379=False`; QA did not create or migrate a database.

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm.cmd exec jest --config ./test/integration/jest-integration.json --runInBand` | 1 | 14 suites failed at setup with `connect ECONNREFUSED 127.0.0.1:55432`; 113 failed tests. |
| Targeted `study-queue.int-spec.ts study-reviews.int-spec.ts` with the same config | 1 | 2 suites and 19 tests failed at setup with `ECONNREFUSED`; due queue and review persistence were not verified. |
| `pnpm.cmd exec jest --config ./test/jest-e2e.json --runInBand` | 1 | 12 suites and 210 tests failed, primarily `ECONNREFUSED 127.0.0.1:55432`. Output includes `should serve REVIEW, AHEAD, and 7-day forecast consistently (AC-423)`, failing at database setup; this discrepancy is reported, not masked. |

The due API and mark-learned persistence could not be verified: no local app/auth service was available for an authenticated live flow, and isolated Postgres was unavailable. No claim is made for `GET /words/due`, mark-learned/review persistence, or UI end-to-end behavior.

## Acceptance summary and blockers

- Passing: admin typecheck/lint/tests; web lint; backend typecheck, non-mutating lint, unit tests, focused vocabulary DTO/response tests, and backend build.
- Failing: web typecheck, web tests, and frontend root build.
- Blocked: backend integration/E2E and targeted due/review persistence checks because `127.0.0.1:55432` refused connections; live app/auth API flow was unavailable.
- AC-423 remains an explicit unverified/failing E2E case under the database outage and must be rerun with isolated services available.
- Release gate status: **not signed off**.

## Continuation: MEM-05 fixes and fresh gates

The following scoped fixes were made only in the dirty MEM-05 frontend area:

- Reconciled stale study tests with the current `SelfRating`/`StudyReviewItem`, `applyWordMemoryToFolderCache`, `StudyWord`, and shortcut APIs.
- Fixed `useCounter` usage from the removed `setCount` action to the current `set` action.
- Removed unsupported props passed to `StudyCompleted` and corrected the due-word memory date type.
- Added `@radix-ui/react-dismissable-layer` to the web and UIKit package dependencies and lockfile.
- Changed the web build script to `next build --webpack`. On this Windows pnpm layout, default Turbopack continued to report `Can't resolve '@radix-ui/react-dismissable-layer'` even though Node resolved the installed package; the validated webpack build succeeds. This is a build-tool/workspace-resolution workaround and should be reviewed before production deployment.

Fresh frontend results:

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm.cmd exec tsc --noEmit` (web) | 0 | Passed. |
| `pnpm.cmd lint` (web) | 0 | Passed. |
| `pnpm.cmd exec vitest run` focused MEM-05 study/vocabulary files | 0 | 6 files, 27 tests passed. |
| `pnpm.cmd test` (web) | 0 | 89 files, 518 tests passed. |
| `pnpm.cmd exec tsc --noEmit` (admin) | 0 | Passed. |
| `pnpm.cmd lint; pnpm.cmd exec tsc --noEmit; pnpm.cmd test` (admin) | 0 | ESLint passed; typecheck passed; 5 files and 40 tests passed. Vitest emitted 15 jsdom `Window's scrollTo() method` notices. |
| `pnpm.cmd build` (frontend root; web script now uses webpack) | 0 | Shared API, web webpack build, and admin Vite build passed. Warnings: missing `metadataBase` for social images and one admin chunk above 500 kB. |

Fresh BE-2 results:

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm.cmd exec tsc --noEmit` | 0 | Passed. |
| `pnpm.cmd exec eslint "{src,apps,libs,test}/**/*.ts"` | 0 | 0 errors, same 4 existing warnings in `setting-rules.spec.ts`. |
| `pnpm.cmd build` | 0 | `nest build` passed. |
| `pnpm.cmd test -- --runInBand` | 0 | 79 suites, 996 tests passed. |

The database blocker was rechecked after the fixes. `docker version --format '{{.Server.Version}}'` failed because Docker could not connect to `npipe:////./pipe/dockerDesktopLinuxEngine`; `Test-NetConnection` returned `PG_55432=False` and `REDIS_56379=False`. No integration/E2E rerun can produce meaningful evidence until the isolated services are available, so due API, mark-learned persistence, and AC-423 remain unverified; no commit, push, or main/develop modification was performed.

## Continuation: 2026-12-27 local dashboard and vocabulary visual QA

Result: UI-13 and UI-14 visual QA passed after fixes in frontend commit `5776129`. AC-603, AC-604 and AC-605 have visual evidence. UI-15 contrast recheck found a residual legibility risk that needs an owner decision. The backend was not modified and nothing was pushed.

### Local environment and safety

- Local backend ran on `127.0.0.1:8080` with `NODE_ENV=development` and `RESEND_API_KEY=""`. OTP values were written to local logs only; no real email or OTP was sent.
- Used an isolated local QA account and local seed data only. SQL seed inserted 90 activity rows for 2026-12-15 through 2026-12-27 with marker `QA local dashboard seed`. The activity API and heatmap showed 8 days studied and 91 minutes in total.
- Aside browser inspection was used as requested for this QA pass. Session credentials and tokens stayed outside the repository and are not recorded here.
- Existing backend dirty files and untracked root file `scratch-be2.txt` were left untouched.

### Fixes in frontend commit `5776129`

| Area | Change | File |
|---|---|---|
| Dev server resolution | Changed `dev` from `next dev` to `next dev --webpack`, matching the existing `build` script, to avoid the Windows pnpm Turbopack resolution error for `@radix-ui/react-dismissable-layer`. Verified `pnpm dev` reaches Ready. | `frontend/apps/web/package.json` |
| `/vocabulary/due` runtime crash | Added `mapperScope?: 'items' \| 'payload'` to `RequestConfig` with default `items`. `BaseApiService` now maps per item only for the default scope, so a payload mapper runs once on the whole response. `StudyService.getQueue` passes `mapperScope: 'payload'` because the queue mapper transforms the whole `{ items, summary }` payload. Added two regression tests covering default item mapping and payload mapping. | `frontend/packages/shared-api/src/types.ts`, `frontend/packages/shared-api/src/base-api.service.ts`, `frontend/packages/shared-api/src/__tests__/base-api.service.spec.ts`, `frontend/apps/web/src/services/study/study.service.ts` |
| Goal modal card padding | Commit `5501569` removed `p-3` from the goal cards, leaving raw `Card` content with zero horizontal padding and clipped `mins`/`phút`. Restored `p-3` on the four preset cards and the custom card. | `frontend/apps/web/src/features/dashboard/components/daily-goal-dialog.tsx` |

### Visual verification and evidence

Screenshot paths are relative to this report under `qa-item30-screenshots/`.

#### `/vocabulary/due`

The previous runtime crash is resolved. Verified in light and dark mode, English and Vietnamese, at 375 px and 1440 px: title `Words Due for Review`, tabs `Due for review (1)` and `All learned words (1)`, word card `supervisor` with `noun A person who supervises`, and the word detail bottom sheet opens and closes with Escape. No error boundary appeared and page horizontal overflow was 0.

Evidence: `qa-item30-screenshots/due-light-en-1440.jpg`, `due-detail-sheet-light-en-1440.jpg`, `due-dark-en-1440.jpg`, `due-light-en-375.jpg`, `due-light-vi-1440.jpg`, `due-light-vi-375.jpg`.

Observations, not changed:

- `All learned words` receives `learnedCards={dueCardsList}`, so it currently shows the same due word instead of all learned words.
- `DueWordsPage` passes `onPractice` and `onFlashcards`, but `DueWordsListView` does not use them.
- The word card meaning uses CSS `truncate` (`A person who supe...`), while the detail sheet shows the full meaning `A person who supervises`.

#### Dashboard This Week

Verified in light and dark mode, English and Vietnamese, at 375 px and 1440 px with page horizontal overflow 0. Mon–Sun minutes were `10/3/20/5/12/1/10`, with goal met on 4 days. Sunday had the today ring and `aria-current="date"`, and studied/goal-met day states render as checked/circle states.

Evidence: `qa-item30-screenshots/dashboard-light-en-1440.jpg`, `dashboard-dark-en-1440.jpg`, `dashboard-light-en-375.jpg`, `dashboard-activity-light-en-375.jpg`, `dashboard-light-vi-1440.jpg`, `dashboard-light-vi-375.jpg`.

#### Activity

The period picker is the standard UIKit `Select` listbox, not a hand-built overlay. It exposes `Last 5 months` and `2026`. The recent view rendered 154 cells; the 2026 full-year grid rendered 364 cells with 361 titled cells, 5 color levels, month labels, and the 8 days / 91 minutes summary. The full-year grid scrolls internally only; page overflow was 0. At 375 px the listbox fits the viewport (`x 221.43..370` in a 375 px viewport), though it extends about 10.6 px beyond the trigger's right edge (`359.43`). This is recorded as a minor observation, not fixed.

Evidence: `qa-item30-screenshots/activity-select-open-light-en-1440.jpg`, `activity-select-open-light-en-375.jpg`, `dashboard-activity-2026-light-en-1440.jpg`, `dashboard-activity-light-en-375.jpg`.

#### Daily Goal modal and option cards (AC-603 to AC-605)

- AC-603: Pass. Dialog radius and padding measured 25.5 px at 1440 px and 24 px at 375 px. Preset and custom cards measured 21.25 px radius at 1440 px and 20 px at 375 px. Default border was a thin subtle token (`rgb(203,213,225)` light, `rgb(51,65,85)` dark); selected state used `ring-1 ring-primary/70` with primary/10 light or primary/15 dark background. Verified in light and dark mode.
- AC-604: Pass after the padding fix. Verified in English and Vietnamese at 375 px and 1440 px. All card content insets were about 12–13 px. Descriptions wrapped cleanly where needed, with `scrollWidth=clientWidth` and `scrollHeight=clientHeight`, no ellipsis, no clipped text, and the modal fit the viewport.
- AC-605: Pass for the audit scope. Only the goal modal cards use the border/ring selectable pattern. Other clickable cards in `frontend/apps/web` (`welcome-language-page`, study choice components, vocabulary and folder cards) are borderless `rounded-2xl` or tinted surfaces. No other heavy-border, oversized-radius selectable option card pattern was found.

Evidence: `qa-item30-screenshots/goal-modal-element-light-en-1440.jpg`, `goal-modal-element-dark-en-1440.jpg`, `goal-modal-element-light-en-375.jpg`, `goal-modal-element-dark-en-375.jpg`, `goal-modal-element-light-vi-1440.jpg`, `goal-modal-element-light-vi-375.jpg`, `goal-modal-element-dark-vi-375.jpg`, `goal-modal-selected-preset-light-en-1440.jpg`, `goal-modal-selected-preset-dark-en-1440.jpg`.

Residual accessibility observation, not changed: preset cards are click-only `div role="radio"` elements without `tabIndex` or keyboard handlers, and the custom card has no `role` or `aria-checked`. The custom input, radio semantics and buttons remain reachable. This needs a follow-up.

#### UI-15 contrast recheck

White `primary-foreground` on the primary `#66abff` gradient measures 2.38:1 at the top and 2.74:1 at the bottom mix `#5f9fed`. Both are below WCAG AA 4.5:1 for normal text and 3:1 for large text. The previous dark foreground `#0b0f17` on `#66abff` measured 8.07:1. Commit `4ecf133` changed to the white token and `contrast.spec.ts` now asserts the white token rather than text legibility. The white foreground was not reverted; this is reported as an owner decision risk.

### Checks on final frontend state

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm --filter @lumen/shared-api build` | 0 | Passed. |
| `pnpm --filter web exec tsc --noEmit` | 0 | Passed. |
| `pnpm --filter web lint` | 0 | Passed. |
| `pnpm --filter web test` | 0 | 90 test files and 520 tests passed, including the new shared-api mapper scope spec. |
| `pnpm --filter web build` | 0 | `next build --webpack` passed; only the existing `metadataBase` warning. |
| `pnpm exec prettier --check` on the 6 changed frontend files | 0 | All matched files use Prettier style. |

Backend: untouched. No backend checks, commits or edits were made in this continuation. Existing backend dirty files and `scratch-be2.txt` remain preserved. Frontend commit: `5776129`. Root documentation, screenshots and the updated frontend gitlink are committed separately in the root repository. Nothing was pushed.

## Follow-up 2026-12-27: Turbopack root cause and Activity dropdown positioning

Frontend commit `76b32c3` supersedes the `--webpack` dev workaround and fixes the Activity period dropdown placement. Nothing was pushed; backend dirty files and `scratch-be2.txt` were preserved.

### Turbopack resolution root cause and fix

- Clean default Turbopack on dev reproduced `Module not found: Can't resolve '@radix-ui/react-dismissable-layer'` from `@radix-ui/react-dialog/dist/index.mjs:10` on `/en/welcome`.
- Root cause: this Windows pnpm isolated-store layout exceeded `MAX_PATH` once Turbopack followed `.pnpm` symlinks. The real path for `@radix-ui/react-dismissable-layer` was 257 characters, its `package.json` 270, and `dist/index.mjs` 272. Node resolved the package through the same layout; Turbopack did not.
- Fix: added `frontend/.npmrc` with `virtual-store-dir-max-length=40` and regenerated `frontend/node_modules` with a clean frozen offline pnpm install. The longest virtual-store file path dropped to 207 characters. Restored `apps/web` scripts from `next dev --webpack` / `next build --webpack` to default `next dev` / `next build`.
- Verification: `pnpm --filter web dev` (default Turbopack) reached Ready and returned 200 for `/en/welcome`. Default Turbopack authenticated `/en/vocabulary/due` returned 200 with the `supervisor` word card; `/vi/vocabulary/due` redirected to `/vocabulary/due` and rendered `Từ vựng cần ôn tập`; `GET /api/vocabulary/study/queue?mode=REVIEW&limit=100` returned 200 with no runtime or resolution errors. The earlier Turbopack error is consistent with this long-path resolution failure; the generic active-tab `Something went wrong` was not reproduced after the fix.

### Activity period dropdown audit and fix

- The control was already the standard UIKit/Base UI `Select`, not a custom overlay. However, `SelectContent align="end"` was effectively overridden by Base UI's default `alignItemWithTrigger={true}`, so the popup overlapped the trigger and extended roughly 10–63 px past its right edge.
- Fix: added `alignItemWithTrigger={false}` to Activity's `SelectContent` in `frontend/apps/web/src/features/dashboard/components/today/activity-section.tsx`. No custom dropdown or UIKit change was needed.
- Verification with local seed data (8 days studied, 91 minutes) in Aside at 1440 and 375 px, light and dark: popup opens `data-side="bottom"` with `data-align="end"` and `data-align-trigger="false"`, 3.84–4.20 px below the trigger, no trigger overlap, and right edge aligned to the trigger within 0.21 px at 1440 px and 0 px at 375 px. Popup fit the viewport with zero horizontal overflow (`overflowRight: 0`). Recent view showed 154 cells; 2026 showed 364 cells with 361 titled cells; returning to recent preserved the 8 days / 91 minutes summary. Enter opens from the focused trigger and focuses the selected option; Escape collapses the popup (`aria-expanded="false"`) and returns focus to the trigger; selecting 2026 and switching back worked.

Evidence: `qa-item30-screenshots/activity-grid-light-en-1440.jpg`, `activity-dropdown-light-en-1440.jpg`, `activity-dropdown-year-light-en-1440.jpg`, `activity-dropdown-dark-en-1440.jpg`, `activity-dropdown-light-en-375.jpg`, `activity-dropdown-dark-en-375.jpg`. The earlier `activity-select-open-*.jpg` captures are pre-fix evidence of the overlap.

### Follow-up checks on final frontend state (`76b32c3`)

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm --filter web exec tsc --noEmit` | 0 | Passed. |
| `pnpm --filter web lint` | 0 | Passed. |
| `pnpm --filter web test` | 0 | 90 test files and 520 tests passed. |
| `pnpm exec prettier --check` on changed frontend files | 0 | All matched files use Prettier style. |
| `pnpm --filter web build` | 0 | Default `next build` using Turbopack compiled and typed successfully; only the existing `metadataBase` warning. |
| Production smoke on port 3101 (`next start`) | 0 | Authenticated `/en/vocabulary/due` rendered `Words Due for Review` with `supervisor`; `/vi/vocabulary/due` rendered `Từ vựng cần ôn tập`; study queue, dashboard, notifications and `/iam/me` returned 200; no error boundary or horizontal overflow. `next start` warns that `output: standalone` is configured (existing config; deploy should use the standalone server). |
| `pnpm --filter web dev` (default Turbopack) | 0 | Reachable on port 3000 with `/en/welcome` 200 and unauthenticated `/en/vocabulary/due` redirecting to welcome. |

Note for other machines: `.npmrc` only takes effect after dependencies are installed/reinstalled with pnpm in the frontend workspace. Existing `node_modules` from the old layout may still fail under Turbopack until then. Backend untouched; no backend checks, commits or edits in this follow-up. Frontend commit: `76b32c3`. Root documentation, screenshots and the updated frontend gitlink are committed separately in the root repository.

## Follow-up 2026-12-28: residual UI fixes and verification

Frontend commit `d9d6d8f` resolves the remaining UI QA residuals from the 2026-12-27 pass and rechecks the Activity dropdown at 375 px. Nothing was pushed; backend dirty state and untracked `scratch-be2.txt` were preserved untouched.

### Fixes in frontend commit `d9d6d8f`

- **`/vocabulary/due` learned words tab:** `DueWordsPage` now queries the REVIEW queue (`limit: 100`) for due cards and the AHEAD queue (`limit: 200`) through a new `useLearnedWords` hook. The due tab continues to show REVIEW cards. The learned tab merges due REVIEW words with `memory.level >= 1` and the AHEAD non-due learned words, de-duplicated by `wordId ?? id`. Loading, error and retry state now combine both queries. Added regression test `due-words-page.spec.tsx` covering both queue calls, tab counts, separate due/learned lists and detail data.
- **Daily Goal radio semantics and keyboard interaction:** the goal cards are wrapped in `role="radiogroup"` labelled by the existing `Set Daily Study Goal` title. All five cards (four presets plus custom) are `role="radio"` with `aria-checked`, roving `tabIndex`, and focus-visible rings. Arrow keys wrap through options, Home/End jump to the first/last option, and Space/Enter select the focused option while moving focus with selection. Child controls inside the custom card keep their own clicks/keys from being handled as card selection. Tests in `daily-goal-dialog.spec.tsx` cover the labelled radiogroup, single tab stop, keyboard navigation and custom controls.
- **UI-15 primary contrast:** kept `--primary-foreground: #ffffff` and changed `--primary` to `#2563eb` in both light and dark themes. White on the primary base measures 5.17:1, on the primary gradient bottom (7% black mix) 6.06:1, and on the hover top (5% brightness) 4.77:1. All meet WCAG AA 4.5:1. `contrast.spec.ts` now asserts text contrast for white on primary, gradient and hover instead of only asserting the token value.
- **Activity period dropdown recheck:** the standard UIKit/Base UI `Select` fix from `76b32c3` was rechecked at 375 px with no code change required. The popup opened `data-side="bottom"`, `data-align="end"`, `data-align-trigger="false"`, 4.20 px below the trigger, right-aligned to the trigger with 0 px difference, no trigger overlap, viewport fit with `overflowRight: 0`, and no page overflow.

### Aside verification and evidence

Aside ran against the default Turbopack dev server on port 3000 with the local QA account and existing learned-word fixture. Screenshot paths below are relative to this report under `qa-item30-screenshots/`.

- **Due page:** `/en/vocabulary/due` showed `Due for review (1)` with only `supervisor`; switching to `All learned words (2)` showed both learned words, `supervisor` and `qa-item30-new-word` ("Isolated QA new word for mark-learned check"). The detail sheet for `qa-item30-new-word` opened with its full definition and closed with Escape. Verified light/dark at 1440 px, light at 375 px, and Vietnamese at 1440 px (`Tất cả từ đã học (2)` with both words). REVIEW and AHEAD queue API calls returned 200, no error boundary appeared, and page horizontal overflow was 0 at all checked sizes.
  - Evidence: `due-fixed-light-en-1440.jpg`, `due-learned-fixed-light-en-1440.jpg`, `due-learned-fixed-dark-en-1440.jpg`, `due-learned-fixed-light-en-375.jpg`, `due-learned-fixed-light-vi-1440.jpg`.
- **Daily Goal modal:** the dialog exposed radiogroup `Set Daily Study Goal` with five radios, exactly one `aria-checked="true"` radio and one tab stop at every step. In the keyboard run, Home selected and focused `15 mins`, ArrowRight selected and focused `30 mins`, and End selected and focused `Custom`. The dialog fit the viewport at 1440 px and 375 px with no page overflow. Light and dark mode were verified; custom increment behavior is covered by the unit test.
  - Evidence: `goal-modal-keyboard-focus-light-en-1440.jpg`, `goal-modal-keyboard-focus-dark-en-1440.jpg`, `goal-modal-keyboard-light-en-375.jpg`.
- **Primary surfaces:** computed tokens were `--primary: #2563eb` and `--primary-foreground: #fff` in light and dark mode. The active sidebar item and `Review now` gradient button rendered with `rgb(37, 99, 235)` base primary background and `rgb(255, 255, 255)` text/icons.
  - Evidence: `dashboard-primary-light-en-1440.jpg`, `dashboard-primary-dark-en-1440.jpg`.
- **Activity dropdown at 375 px:** evidence captured at `activity-dropdown-recheck-light-en-375.jpg`.

### Checks on final frontend state (`d9d6d8f`)

| Command | Exit | Output / result |
|---|---:|---|
| `pnpm --filter web exec tsc --noEmit` | 0 | Passed. |
| `pnpm --filter web lint` | 0 | Passed. |
| `pnpm --filter web test` | 0 | 91 test files and 528 tests passed, including the new due-page regression test and expanded goal/contrast tests. |
| `pnpm exec prettier --check` on the 7 changed frontend files | 0 | All matched files use Prettier style. |
| `pnpm --filter web build` | 0 | Default Turbopack `next build` compiled and typed successfully; only the existing `metadataBase` warning. |

Residual notes: the non-blocking 2026-12-27 observation remains that `DueWordsPage` passes `onPractice` and `onFlashcards` while `DueWordsListView` does not use them; this was left untouched as out of scope. Backend was not modified or checked in this follow-up. Frontend commit: `d9d6d8f`. Root documentation, screenshots and the updated frontend gitlink are committed separately in the root repository.
