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
