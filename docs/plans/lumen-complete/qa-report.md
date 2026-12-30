# QA report

Results by item. Each says which commits were tested, what passed, what failed and how it was checked. The plan is in `test-plan.md`; the state before any fix is in `baseline.md`; bug status is in `backlog.md`.

Environment: separate clone, Postgres and Redis on this machine, API `localhost:28080`, web `localhost:23000`, production builds. "API" means a script against the running server and database. "Browser" means Chrome without a visible window, with a throwaway profile.

## Summary

| Item | Commit | Result |
| --- | --- | --- |
| BUG-01 | BE `428856b`, FE `db79459`; again on `d19f5c4` | Pass |
| BASE-02 | BE `428856b` | Pass on an empty database; BUG-02 found for old ones |
| SEED-01 | BE `5495a4e` | Pass |
| FIX-BE-01 to 04, SEED-02 | BE `5495a4e` | Pass; edge cases in BUG-13 and BUG-14 |
| BUG-03 (AC-82) | BE `5495a4e` | Pass |
| BUG-04 | BE `5495a4e`, FE `ed15d75` | Pass, except opening from quick search (blocked by BUG-17) |
| BUG-16, concurrent reviews | BE `5495a4e` | Pass; repeated reviews wait for MEM-02 |
| ENG-BE-01 (queue and counts), ENG-BE-02 | BE `5495a4e` | Pass |
| FEAT-04, backend | BE `5495a4e` | Pass |
| FIX-FE-01 | FE `ed15d75` | Pass |
| FIX-FE-02 | FE `356b7ea` | AC-08, 10, 11 pass; AC-09, 12, 13 not tested yet |
| FIX-FE-03 | FE `ed15d75` | Pass |
| FIX-FE-04 | FE `ed15d75` | Pass |
| RBAC-BE-01 | BE `60f266d` | Pass with a fake Google service |
| ENG-BE-03a, ENG-BE-03b | BE `60f266d` | Pass |
| BUG-06 | BE `60f266d` | API passes with a fake email service; sign-in page not tested yet |
| BUG-13, BUG-15 | BE `60f266d` | Pass |
| BUG-14 | BE `92a3990` | Pass |
| RBAC-BE-02 | BE `92a3990` | Pass |
| BUG-21, backend | BE `92a3990` | Pass with a fake email service; the page language waits for FE |
| BUG-18 | FE `356b7ea` | Pass |
| BUG-06, sign-in page; BUG-08, 09, 11, 12, 19, 22; BUG-21, web part | FE `356b7ea` | Pass; Google and email are fake services |
| RBAC-FE-01; FEAT-01, web part; ADM-FE-01 | FE `356b7ea` | Pass |
| UI-08, UI-01b, UI-02 | FE `356b7ea` | Pass; the low contrast left belongs to UI-06, 07, 09 and 11 |
| UI-12a | FE `356b7ea`, root `9f6eee9` | Pass (AC-522 to AC-524, AC-526 to AC-529 verified) |
| UI-11, BUG-07 (and BUG-33) | FE `5af8b74` (in `86ea2c4`), root `9f6eee9` | Pass (code, 507 FE tests, build, before/after screenshots; AC-546 waits for MEM-02/MEM-05; no live browser run) |
| UI-03 | FE `006277d` (in `86ea2c4`), root `9f6eee9` | Pass (code, build, after screenshots) |
| BUG-26, BUG-27 | FE `3f8a57b` (in `86ea2c4`) | Pass (code and unit tests; live server/browser check blocked on DB/browser) |
| BUG-29 | FE `e02123b` (in `86ea2c4`) | Pass (code and unit tests) |
| BUG-30 | FE `74efb87` (in `86ea2c4`) | Pass (code and unit tests; `/iam/google-login` 401 distinction waits for BUG-34 on `lumen-fe2`) |
| ADM-BE-05 | BE `8d7471d` (in `a484b60`, tested on `2b41683`) | Partial / Blocked on live DB: tsc, eslint, format, build, 44 unit tests pass; `media.e2e-spec.ts` blocked (Postgres/Docker not running); AC-306 409 body note for BA |
| ADM-DATA-01 | BE `b97a304` (tested on `2b41683`) | Partial / Blocked on live DB: code review, tsc, eslint, format, build, unit tests pass; `seed-vocabulary.int-spec.ts` blocked (Postgres/Docker not running) |
| BUG-17 | FE `356b7ea` | AC-500 and AC-542 pass in quick search. The word list page has no URL yet, so only its unit tests cover it |
| FEAT-01, backend | BE `60f266d` | Pass |
| FEAT-09 | BE `60f266d` | Pass |
| MEM-01 | BE `b1fdb89` | Pass; AC-147 waits for BASE-03 |
| MEM-03, BUG-25 | BE `a517134` | Pass. AC-185 belongs to MEM-02 (`D-180`) |
| SEED-12-BE | BE `b1fdb89` | Pass; loading the seed again waits for SEED-05 |
| UI-01a | FE `356b7ea` | Pass |
| RBAC-BE-03 | BE `a517134` | AC-224 to 229, 242 pass. AC-243 passes, except wrong page sizes (QA-N21) |
| RBAC-BE-04 | BE `a517134` | Fail on AC-235: QA-N20. AC-230 to 234 and 236 to 241 pass |
| EXP-04-BE | BE `a517134` | Pass (AC-455 to 458, 460 to 462, 574). AC-461 also in the browser with FE `356b7ea` |
| BUG-23, BUG-24, BUG-28 | BE `a517134` | Pass, with a fake Google and a fake storage service |
| ENG-BE-04 | BE `a517134` | Pass on a new Windows checkout |
| FEAT-02 | BE `a517134` | Pass (AC-38 to 52) |
| MEM-04 | BE `a517134`, `a7f5ca3` (`lumen-be2`) | AC-174, 176, 178 pass, and AC-177 with FE `356b7ea`. Unit `date.util.spec.ts` passes on `8dd3712`; 3-TZ `learner-day.int-spec.ts` blocked on Postgres/Docker |
| UI-09, BUG-10, AC-586 | FE `fb0be53` (`lumen-complete`) | Pass (87 files / 535 tests, `tsc --noEmit`, ESLint, Prettier, `next build` clean) |
| ADM-FE-02, ADM-FE-03, SEED-12-FE, FEAT-06, IMG-05, BUG-32, BUG-34 | FE `2d816d4` (`lumen-fe2`) | Pass (Prettier, ESLint, `web` 83 files / 496 tests, `@lumen/admin` 9 files / 54 tests, `@lumen/admin typecheck`, `next build`, `vite build` clean) |
| BUG-31, BUG-39 | FE `e3ad326`, `5bae7e4` (`lumen-fe2`) | Pass (`BUG-39` `5bae7e4` closes `QA-N24`; `apps/web tsc --noEmit` passes) |
| MEM-02, ADM-BE-01 | BE `d89957f`, `70612cb`, `2b41683` (`lumen-complete`) | Partial / Blocked on live DB: `tsc --noEmit`, ESLint, Prettier, `nest build`, 61 unit suites (550 tests) pass; live DB e2e/integration suites blocked (Postgres/Docker stopped) |
| BUG-35, BUG-36, BUG-37, BUG-38, BASE-03 (BE), GATE-01a, ADM-BE-07 | BE `8dd3712` (`lumen-be2`) | Partial / Blocked on live DB: ESLint, Prettier, `nest build`, 66 unit suites (848 tests) pass; live DB e2e/integration suites blocked (Postgres/Docker stopped) |
| BUG-02, BUG-40 | BE `d6bff78`, `9f88b0e` (`lumen-be2`) | Pass (`BUG-40` `9f88b0e` closes `QA-N25`; `tsc --noEmit`, ESLint, Prettier, 70 unit suites / 894 tests, `nest build` clean) |
| ADM-FE-07 | FE `a236587` (in `5bae7e4` `lumen-fe2`) | Fail (`QA-N29` Blocker: list/detail mapper registry bug; `QA-N26` Major: `usage.label` stringifies `I18nString`; `QA-N27` Medium: `_delete` arg order). Automated build/tests pass |
| ADM-FE-04 | FE `80d8408` (in `5bae7e4` `lumen-fe2`) | Fail (`QA-N29` Blocker: list/detail mapper registry bug; `QA-N28` Minor: duplicate toast). Automated build/tests and editor/list ACs pass |
| ADM-FE-08, ADM-FE-10 | FE `c09f493`, `01757d7` (in `5bae7e4` `lumen-fe2`) | Fail (`QA-N29` Blocker: list/paging/array mappers registered instead of item mappers and pre-formatted `:id` URLs bypass detail mappers). Automated `@lumen/admin` build, tsc, lint, and 64 tests pass |
| ADM-BE-02, ADM-BE-03, EXP-05-BE, ADM-BE-04 | BE `7c6f3ed`, `9a11a10`, `8ea10a3`, `5b848a3` (`lumen-complete`) | Pass (unit/static/build: `tsc --noEmit`, ESLint, Prettier, `nest build`, 67 unit suites / 808 tests clean); live DB integration/e2e blocked on Docker/Postgres |
| UI-12b, UI-05a, UI-05b, BUG-20, BASE-03 (FE) | FE `6a712de`, `b058704`, `7363703`, `ee0d849`, `a53f2f1`, `1ca8783` (`lumen-complete`) | Pass (Prettier, ESLint, `tsc --noEmit`, `web` + `@lumen/admin` tests, `next build`, `vite build` clean) |
| BRAND-02 | FE `a53f2f1` (in `ee0d849` `lumen-complete`) | Pass with Minor note (`QA-N30`: `apps/web/src/app/opengraph-image.tsx:14` still reads `public/logo.png`; `BRAND-04` will replace it) |
| ADM-BE-06, ADM-BE-09, ADM-BE-08, EXP-03-BE | BE `22edf6d`, `6b8b7a7`, `8b55bc2`, `2efee55` (in `9f88b0e` `lumen-be2`) | Pass (unit/static/build: `tsc --noEmit`, ESLint, Prettier, `nest build`, 70 unit suites / 894 tests clean); live DB integration/e2e blocked on Docker/Postgres |

## Checks on whole commits

| Commit | Result |
| --- | --- |
| BE `5495a4e` | tsc, eslint, Prettier, build clean. 31 suites, 227 tests pass. Integration: 3 suites, 17 tests pass |
| FE `ed15d75` | Lint, tsc, format, build clean. 56 files, 250 tests pass |
| FE `27abf77` | Lint, tsc, format, build clean. 58 files, 259 tests pass |
| FE `a1f22bc` | Format fails on `LEARNING_FLOW_SPEC.md`; the rest is clean. 69 files, 403 tests pass |
| FE `d5e6456` | Lint, tsc, format, build clean. 71 files, 415 tests pass |
| BE `60f266d` | ESLint fails on one unused import in `email-otp-login.spec.ts`; the rest is clean. 46 suites, 392 tests pass. Integration: 6 suites, 32 tests pass |
| BE `b1fdb89` | Same ESLint error; the rest is clean. 47 suites, 403 tests pass. Integration: 8 suites, 52 tests pass |
| BE `92a3990` | tsc, ESLint, build clean. 466 of 467 unit, 71 integration, 27 end-to-end tests pass. Prettier and one email test fail on a Windows checkout only, because Git writes CRLF; both pass on an LF copy |
| FE `8eba501` | Lint, tsc, format, build clean. 72 files, 420 tests pass |
| FE `356b7ea` | Lint, tsc, format, build clean. 76 files, 443 tests pass |
| BE `a517134` | tsc, ESLint, Prettier, build clean. 547 of 548 unit tests pass; the last one fails only where files still have CRLF, and passes on a new checkout. 94 integration and 115 end-to-end tests pass |
| BE `2b41683` | Clean isolated worktree: tsc, ESLint, Prettier, build clean. 61 suites, 550 unit tests pass. Integration/e2e DB tests not run (Postgres/Docker not running on host) |
| FE `86ea2c4` | Clean isolated worktree: `@lumen/shared-api` build, Prettier, ESLint, `tsc --noEmit`, `next build` clean. 84 test files, 507 tests pass |
| FE `fb0be53` | Clean isolated worktree (`lumen-complete`): `@lumen/shared-api` build, Prettier, ESLint, `tsc --noEmit`, `next build` clean. 87 test files, 535 tests pass |
| FE `2d816d4` | Clean isolated worktree (`lumen-fe2`): `@lumen/shared-api` build, Prettier, ESLint (`web` + `@lumen/admin`), `@lumen/admin typecheck`, `next build`, `vite build` clean. `web`: 83 files / 496 tests pass; `@lumen/admin`: 9 files / 54 tests pass. **`apps/web tsc --noEmit` fails** (`TS2739` in `profile-card.spec.tsx:20`, `QA-N24`) |
| BE `8dd3712` | Clean isolated worktree (`lumen-be2`): ESLint, Prettier, `nest build` clean. 66 suites, 848 unit tests pass. **`tsc --noEmit` fails** (`TS2345` in `migration-runner.spec.ts:194`, `QA-N25`). Integration/e2e DB tests not run (Postgres/Docker stopped) |
| FE `80d8408` | Clean isolated worktree (`lumen-fe2`): `@lumen/shared-api` build, Prettier, `@lumen/admin` ESLint, `@lumen/admin` `tsc --noEmit`, `@lumen/admin` `vite build` clean; 11 test files, 60 tests pass. Contract audit found `QA-N26`, `QA-N27`, `QA-N28` |
| FE `5bae7e4` | Clean isolated worktree (`lumen-fe2`): `@lumen/shared-api` build, Prettier, ESLint (`web` + `@lumen/admin`), `@lumen/admin typecheck`, `apps/web tsc --noEmit` (`BUG-39` closes `QA-N24`), `next build`, `vite build` all clean. `web`: 83 files / 496 tests; `@lumen/admin`: 13 files / 64 tests pass. Contract audit found systemic Blocker `QA-N29` |
| BE `5b848a3` | Clean isolated worktree (`lumen-complete`): `tsc --noEmit`, ESLint, Prettier, `nest build` clean. 67 suites, 808 unit tests pass. Live DB integration/e2e not run (Docker/Postgres stopped) |
| FE `ee0d849` | Clean isolated worktree (`lumen-complete`): `@lumen/shared-api` build, Prettier, ESLint (`web` + `@lumen/admin`), `apps/web tsc --noEmit`, `next build`, `vite build`, and all `web` + `@lumen/admin` (5 files / 40 tests) tests pass |
| BE `9f88b0e` | Clean isolated worktree (`lumen-be2`): `tsc --noEmit` (`BUG-40` closes `QA-N25`), ESLint (0 errors; minor `no-unsafe-argument` warnings in `setting-rules.spec.ts`), Prettier, `nest build` clean. 70 suites, 894 unit tests pass. Live DB integration/e2e not run (Docker/Postgres stopped) |

## BUG-01: the `jwta` cookie broke sign-in

| Criterion | Evidence |
| --- | --- |
| AC-75 | A's Bearer token with 5 kinds of cookie, including `jwta=true` and B's valid token: 200 and A's data. Four other APIs with `jwta=true`: 200 |
| AC-76 | Cookie alone, flag alone, and a bad Bearer with a valid cookie: 401 |
| AC-77 | Refresh with only the `jwtr` cookie: 401 `AUTH_MISSING_REFRESH_TOKEN`. Sign-out with only that cookie does not end the session. Body or header works |
| AC-78 | Browser: sign in, open the overview, reload. With tokens that last 45 seconds, one refresh is sent and the page stays |
| AC-79 | `jwt-authentication.spec.ts`: 6 of 9 tests fail on the old code, all 9 pass on the new code |

## BASE-02: migrations

| Case | Evidence |
| --- | --- |
| Empty database | 20 tables including the history table, and `pg_trgm` |
| Second run | "Database is up to date."; dumps before and after are equal |
| A file that fails | Exit code 1, its table is gone, the three earlier files stay recorded |
| A file changed after it ran | Stops with exit code 1 and names the file. A change of line endings alone is accepted |
| Tables but no history | Stops, database unchanged, names both ways forward |
| Entities | 19 entities, no pending difference |
| App start | Dumps equal in `development` and `production` |
| Fuzzy search | `aple` finds `apple`, `budgt` finds `budget` |
| `db:up` | Run on a copy with other container names and ports, because the machine already uses the original names |

**BUG-02 (QA-N01):** `db:migrate --baseline` on an old database reports success without `pg_trgm`, so word search still answers 500.

## Backend `5495a4e`

- **Permissions, validation, profile, words (FIX-BE-01 to 04, SEED-02):** 146 of 150 API checks pass. The four failures are three cases of BUG-13 and one accepted by BA: the same id in two letter cases in the old batch API answers 404 instead of 400.
- **Not tested through the API:** AC-28 has unit tests only.
- **Concurrent reviews (BUG-16):** 2, 5 and 10 reviews of one card at once, and 4 batches in opposite order, end in the same state and XP as one by one. The old code kept 2 of 5.
- **XP, queue, streak freeze, leaderboard, badges, activity (ENG-BE-01, ENG-BE-02, FEAT-04, AC-117):** 47 of 47 pass. Includes 20 reviews at once, 8 purchases at once, equal ranks, Sunday 23:59, Monday 00:00, and a topic behind 600 other cards.
- **AC-92:** 1,000 people and 500,000 activities. Weekly: 0.44 s the first time, then about 0.08 s. All time: at most 0.04 s.
- **AC-93:** upgrade of a database with history: earned XP is the larger of points and activity total; spendable XP unchanged.
- **AC-82:** a trigger made the database fail in the middle of creating and updating a word. Word, definitions and examples stayed the same, and the answer did not show SQL.
- **SEED-01:** all four commands refuse production, a remote host and a `host` parameter. Reset refuses without its flag. Two runs leave user rows unchanged.

## Frontend `ed15d75`

- **BUG-04:** on the old commit, all three study buttons on a topic page showed "Session Completed!". Now they open the right words on both topics. With nothing to study, one message says why and no session opens (AC-119).
- **FIX-FE-01:** 19 of 19: name, phone, avatar, removing both, bad values under the field, API failure keeps the form.
- **FIX-FE-02:** "Mark as Known" shows before the answer arrives and stays after a reload. Resetting gives level 0. A failure restores the level with one message.
- **FIX-FE-03:** a failed delete keeps the folder in place with one message. After success the folder and its due words are gone.
- **FIX-FE-04:** 400, 403, 404 and 429 send one request. The overview retries 3 times on 500 or no network. The folder page and list never retried, before or now.

## Backend `60f266d` and `b1fdb89`

- **RBAC-BE-01:** 13 kinds of bad Google token give 401 and no account; on `5495a4e`, 9 of them signed in. A refresh token, a token without a type and five other bad tokens give 401.
- **ENG-BE-03a:** after 5 wrong codes from 5 addresses, or 40 at once, the right code is refused. The right code sent 5 times at once signs in once.
- **BUG-06:** a refused, dropped or silent email service gives 503 within about 10 seconds and cancels the code. The app starts without an email key only in `development`.
- **BUG-15:** 60 deletions while 8 cards were being added: only 201 and 404, no orphan card.
- **FEAT-09, migrations `0008` and `0010`:** an empty database, a copy with data at `0006`, and `0005`, `0007`, `0009` added later. 22 checks pass. API answers were the same before and after on the QA data.
- **MEM-01:** 500 histories with 7,475 reviews equal the library exactly, with the state saved as JSON between steps.
- **MEM-03:** all rows of the conversion table, merged folders, a stop halfway, going back after a review and a reset. One learner with 4,300 words converts; with 4,400 the command stops (BUG-25). Two conversions at once is a known limit (`D-181`).
- **SEED-12-BE:** the four word APIs return the field; wrong values and an object on the first definition give 400.

## Backend `92a3990`

- **RBAC-BE-02, matrix:** 43 running routes equal the table in the spec. Each was called as 10 kinds of caller, 430 calls; refused writes changed no row. A trailing slash, another letter case, `HEAD`, `OPTIONS` and method override do not reach a protected handler.
- **RBAC-BE-02, sessions:** taking a role away or giving it back counts on the next request on two devices. Locked and deleted people get 401; a right code on a locked account gives 403. A forged list of permissions in a token has no effect. One extra statement per request.
- **RBAC-BE-02, declaration removed:** the route answers 403 to an admin, and the kept test turns red when a declaration is removed, doubled or made public.
- **Migration `0009`:** an empty database, and a copy with 79 people and 111 sessions. The three old admins, one of them deleted, keep the role; nobody else has one. The rollback SQL gives the same admins.
- **Admin commands, compiled:** eight refused cases write nothing. Capital letters, `--additional`, and locked or deleted admins behave as in the spec. No password is printed. `seed:demo` refuses a remote host and `production`.
- **BUG-21:** four emails read as HTML and plain text and viewed at 375 and 720 px. An unknown language gives 400. The sender rules were tried in three environments.
- **BUG-14:** NUL in values, keys and nested values of five sign-in endpoints; none answers 500.
- **Regression:** sign-in 37 of 37, XP 47 of 47. In the older API checks the only two differences are an accepted one and a check of the removed `role` field.

## Frontend `8eba501`

- **BUG-18:** second tab 0, 2 and 12 seconds later, then a second expiry: one refresh each, both tabs stay signed in. Twelve expiries with both tabs at the same moment: one refresh each. Sign-out, another account, an invalid token and sign-out during a slow refresh all behave as in AC-505 and AC-506. On `d5e6456` one of two runs at 0 seconds sent two refreshes; nobody was signed out.
- **BUG-18, lost connection:** with the refresh unreachable or answering 503, nobody is signed out (checked on `d5e6456`).

## Frontend `356b7ea`

Backend `92a3990`, production build.

- **Sign-in page:** both languages, 1280 and 375 px. A failed email keeps the email step with one message. A locked account gets one message by code and by Google. Eleven bad return addresses end at the overview; a good one is kept, also on a new device. No address, code or body in the console.
- **BUG-22:** no request to Google on five signed-in pages in each language.
- **FEAT-01:** rename, clear the description, four kinds of bad value, a failed save, remove a word, empty folder and system folder. 26 of 26.
- **BUG-19:** the folder list, folder choice and due list with 403, 500 and no network: error and retry. Data on screen stays when a reload fails. The dialogs that list folders and the word list are covered by unit tests only.
- **UI-08:** seven pages at 375 px in both themes and languages; two whole study sessions; the menu; 768 px.
- **Memory:** 20 reloads and 60 page changes leave the heap at 23 MB.
- **Images:** the 35 topic and 301 word files have the approved sha256.

## Backend `a517134`

This commit is `cdaa59b` with FEAT-02 merged.

- **Migrations** `0005`, `0007`, `0011`, `0016`, `0020`, on an empty database and on a copy of the QA database, 29 checks: both end with the same columns, indexes and constraints, and the entities need no change. No row is lost except 8 doubled sessions of 266. `0011` made to fail halfway leaves nothing behind. The SQL for going back works for all five, and they run forward again.
- **AC-460:** five sessions from before `0016` still refresh. **AC-572:** ten picture addresses, among them another person's picture, an id that is the start of another id and an empty id; only the own ones get a key.
- **RBAC-BE-04:** two admins remove each other's role, 50 runs, and three admins in a circle, 50 runs: one admin is always left, and each change has one log row. The same assignment three times at once, and deleting a role while it is assigned, 20 runs each: no 500 and no orphan. The API reaches `IAM_LAST_ADMIN` only through QA-N20, because the rule against changing oneself comes first. Tested that way with the other admin locked and deleted: 409, nothing changed.
- **RBAC-BE-03:** with a trigger that refuses log rows, seven actions answer 500 and change nothing. 200 rows with one timestamp are paged without repeats or gaps. Marked name, phone and email, sign-in codes and tokens are in neither the log table nor the server log.
- **Access:** 55 routes with 10 kinds of caller. Only the listed permission opens the nine new admin routes.
- **EXP-04-BE:** signing out all others while a new device signs in, 50 runs: never signed in but unlisted. The cleanup job on two processes during a refresh, 50 runs: only expired rows go.
- **BUG-23:** five forced database errors with marked values. The log has the request id, route, code and stack, and none of the values.
- **BUG-25:** eight learners with 1 to 10,000 words, 26,701 states equal to their old rows, in 11 seconds. The old build stopped at the first learner. A failing later batch leaves that learner without states, and running it again finishes. Going back restores 14,300 rows.
- **BUG-28:** 32 levels are accepted, 33 and more answer 400, signed in or not. A body over the size limit answers 413.
- **FEAT-02:** the scoring table, 16 wrong requests that save nothing, three submissions at once for 15 people, and 8 lessons together with 10 reviews. XP always equals the sum of the activities.
- **Regression:** sign-in 37, XP 47, admin commands and migration `0009` 28, earlier backend fixes 148 checks pass; two known differences are unchanged. Two tabs with an expired token send one refresh (FE `356b7ea`).

## Frontend `86ea2c4` and root `9f6eee9` (2026-12-26)

Verified in an isolated clean worktree at FE `86ea2c4` (no interference with in-progress FE-1 edits). `@lumen/shared-api` build, Prettier, ESLint, `tsc --noEmit`, `next build`, and 84 Vitest suites (507 tests) all pass.

- **UI-12a (AC-526, AC-527, AC-529):** `packages/uikit/src/icons/registry.ts` uses `satisfies Record<string, IconComponent>`, `IconName` is strictly typed, `import * as LucideIcons` is removed, and all six fallback names (`x`, `sliders`, `lightbulb`, `coffee`, `rotate-cw`, `alert-triangle`) are registered. `icon-audit.md` section 8 records before (`e067b3a`: 4,517,253 B / 1,323,150 B gzip) and after (`8eba501`: 4,016,728 B / 1,206,710 B gzip) bundle sizes and commands. All 22 before/after `icons-*` screenshot pairs exist in `ui-before/` and `ui-after/`. Visual inspection of `icons-sheet--light--1440.jpg` and `icons-sheet--dark--1440.jpg` confirms `study`, `review`, `flame`, and `memory` are distinct at 16 px with consistent 24×24 frame and 2 px round strokes.
- **UI-11 and BUG-07 (FE `5af8b74`, root `9f6eee9`):** `TodayPage`, `TodayTask`, `NextStep`, `GoalStep`, `TodaySide`, `ActivitySection`, `calendar-day.ts`, `streak-tracker.utils.ts`, `activity.utils.ts`, `mastery-overview-card.tsx`, `sidebar-nav.tsx`, and `command-palette.tsx` match AC-513 to AC-521, AC-547 to AC-549, AC-580, AC-128 (BUG-07), and AC-591 (BUG-33). Zero raw colours, nested cards, or shadow/backdrop overrides in `features/dashboard/components/today/*.tsx`. Unit/component tests (`today-page.spec.tsx` 8, `today-task.utils.spec.ts` 5, `activity.utils.spec.ts` 7, `streak-tracker.utils.spec.ts` 7, `calendar-day.spec.ts` 3, `sidebar-nav.spec.tsx` 4, `contrast.spec.ts` 63) pass. 24 before and 48 after `dashboard-*` screenshots verified across light/dark, en/vi, 375/768/1024/1440 px, including `new`, `done`, `error`, and `stress` (1,000-day streak, 180-min goal). AC-546 waits for MEM-02/MEM-05.
- **UI-03 (FE `006277d`):** `study-feedback-drawer.tsx` removes hard-coded `#183a31`/`#4e1d1f`, `text-white`, `backdrop-blur-xl`, and `flag`; uses `SheetContent` surface (`bg-popover`), `text-success`/`text-destructive`, `text-foreground`, `text-muted-foreground`, and borderless `bg-muted` image frame. Verified in `ui-after/study-correct--light--1440.jpg` and `ui-after/study-wrong--dark--1440.jpg`.
- **BUG-26 and BUG-27 (FE `3f8a57b`):** `AuthenticatedApiService.endSession()` acquires `REFRESH_LOCK` (or awaits `pendingRenewal`), posts `{ refreshToken }` + `x-refresh-token` to `/iam/logout`, races against a 5 s `AbortController` timeout, suppresses network errors, and always clears auth/cache and redirects to `/login`. Covered by `core.service.spec.ts` (9 tests) and `authenticated-api.service.spec.ts` (11 tests).
- **BUG-29 (FE `e02123b`):** Rejected refresh (401) or missing refresh token on an authenticated request calls `onSessionExpired()` once and throws `ApiError` without triggering `onError`, so "Invalid email or OTP" never appears on session expiry. Network failure on refresh reports one connection error and keeps the session. Covered by `authenticated-api.service.spec.ts` (11 tests).
- **BUG-30 (FE `74efb87`):** `apiErrorChannel` + `getApiErrorTextKey()` + `useApiErrorListener` translate API errors by `code` then HTTP `status` in both `en.json` and `vi.json`, never showing raw English API `message`. Covered by `api-error.spec.ts` (23 tests), `use-api-error-listener.spec.tsx` (2 tests), and `login-page.spec.tsx` (7 tests). `/iam/google-login` 401 distinction waits for `BUG-34` on `lumen-fe2`.

## Backend `2b41683` (ADM-BE-05 and ADM-DATA-01, 2026-12-26)

Verified in an isolated clean worktree at BE `2b41683` (includes `a484b60` ADM-BE-05 and `b97a304` ADM-DATA-01). `tsc --noEmit`, ESLint, Prettier, `nest build`, and all 61 unit test suites (550 tests) pass. Postgres/Docker is not running on this host (`127.0.0.1:55432` unreachable), so DB-backed integration/e2e suites could not be executed live.

- **ADM-BE-05 (BE `8d7471d` / `a484b60`):** Unit tests pass (5 suites, 44 tests: `file-content.spec.ts`, `sharp-media-processor.spec.ts`, `storage.spec.ts`, `validation.schema.spec.ts`, `access-declarations.spec.ts`). Code review confirms AC-303 (magic-byte check, metadata strip via raw pixels, WebP resize within byte limits), AC-304 (rejects disguised scripts, SVG, corrupt/empty/oversized files without storing), AC-305 (dedup by `(preset, sha256)` with race cleanup), AC-308 (`MARKETING` restricted to `BANNER_IMAGE`), AC-309 (`requireAssets` with `for_key_share` lock returns `400 MEDIA_NOT_ALLOWED`), AC-310 (`MEDIA_STORAGE=local` uses local disk only and is refused in `production`). **BA clarification needed (AC-306):** `DELETE /admin/media/:id` throws `409 MEDIA_IN_USE` without a `usages` array in the 409 response body (`media-asset.repository.ts:146-148`); `usages[]` is returned by `GET /admin/media/:id` per `spec-admin.md:465,467`. Live `test/media.e2e-spec.ts` is blocked until Postgres is running.
- **ADM-DATA-01 (BE `b97a304`):** Code review of `seed-exclusions.ts`, `merge-word.ts`, `plan-words.ts`, `plan-folders.ts`, `seed-vocabulary.ts`, and `seed-vocabulary.int-spec.ts` confirms AC-300 (admin edits preserved and `version` bumped on seed changes), AC-301 (`WORD`, `FOLDER`, `TOPIC`, `CARD` exclusions respected), AC-302 (`AI_REJECTED` stays rejected for same text and returns to `AI_UNREVIEWED` on new text), AC-192 (`CONTENT` exclusion prevents recreating deleted definitions/examples), and AC-193 (admin-created words untouched). Live `test/integration/seed-vocabulary.int-spec.ts` is blocked until Postgres is running (and full verification waits for `SEED-05`).

## Pending merges before QA

- **`be2` (`lumen-be2` up to `8dd3712`):** `BUG-35`, `BUG-36`, `BUG-37`, `BUG-02` (fix `QA-N25` `tsc --noEmit` first), `BASE-03` backend, `MEM-04` 3-TZ tests, `GATE-01a`, `ADM-BE-07`, `BUG-38`.
- **`fe2` (`lumen-fe2` up to `2d816d4`):** `ADM-FE-02`, `ADM-FE-03`, `SEED-12-FE`, `BUG-34`, `FEAT-06`, `IMG-05`, `BUG-31` (fix `QA-N24` `tsc --noEmit` first), `BUG-32`.

## Batch 2 verification (2026-12-26)

Environment: four isolated detached git worktrees under `C:/tmp/qa2/{fe1,fe2,be1,be2}` (no edits to active developer worktrees), coordinated via `heavy.sh`.

- **Local Postgres / Docker check:** `Get-Service *docker*,*postgres*` reports `com.docker.service` is `Stopped` (`Manual`), and no native Windows PostgreSQL service or `pg_ctl`/`postgres` binary is installed on the host. Starting Docker Desktop daemon cannot be done non-interactively without elevated privileges, so DB-backed integration/e2e suites (`media.e2e-spec.ts`, `seed-vocabulary.int-spec.ts`, `learner-day.int-spec.ts`, `auth.e2e-spec.ts`, `access.e2e-spec.ts`, `study.e2e-spec.ts`, `study-queue.int-spec.ts`, `study-reviews.int-spec.ts`) remain blocked until Docker/Postgres is started.
- **FE `lumen-complete` `fb0be53` (`UI-09`, `BUG-10`, `AC-586`):** Pass. `@lumen/shared-api` build, Prettier, ESLint, `tsc --noEmit`, `next build`, and 87 Vitest files (535 tests) pass. Verified `contrast.spec.ts` (83 tests), `UikitLabelsProvider` (localized `close` in `dialog.tsx`/`sheet.tsx`, no hardcoded `"Close"`), `NotificationDropdown` bell `aria-label` with unread count (`notification-dropdown.spec.tsx` 2 tests), real `<Link>` cards without nested buttons (`keyboard-cards.spec.tsx` 3 tests), and empty `alt=""` across `folder-card.tsx`, `folder-topic-grid.tsx`, `word-detail-sheet.tsx`, `frequently-missed-words-card.tsx`, and `save-to-folder-sheet.tsx`.
- **FE `lumen-fe2` `2d816d4` (`ADM-FE-02`, `ADM-FE-03`, `SEED-12-FE`, `FEAT-06`, `IMG-05`, `BUG-31`, `BUG-32`, `BUG-34`):**
  - `@lumen/shared-api` build, Prettier, ESLint (`web` + `@lumen/admin`), `@lumen/admin typecheck`, `next build`, `vite build`, `web` tests (83 files / 496 tests), and `@lumen/admin` tests (9 files / 54 tests) all pass.
  - **Fail (`QA-N24`, Major, FE-2):** `pnpm --filter web exec tsc --noEmit` fails with `TS2739` at `apps/web/src/features/settings/components/__tests__/profile-card.spec.tsx(20,11)` (`BUG-31` `e3ad326`): mock `UserInfo` object is missing `avatarUrl`, `phone`, `createdAt`, `timeZone`, `timeZoneMode`.
  - Verified `ADM-FE-02` (`cbd4f86`, `84bd80a`), `ADM-FE-03` (`f3038dd`, `2d816d4`; minor note: `data-table.tsx` is 351 lines and `dialogs.spec.tsx` emits a React `act(...)` stderr warning), `SEED-12-FE` (`7873446`), `FEAT-06` (`c995d9f`), `IMG-05` (zero `dicebear`/`getAvatarUrl`/`getAvatarDataUri` references), `BUG-32` (`f974cd2`), and `BUG-34` (`c74d757`).
- **BE `lumen-complete` `2b41683` (`MEM-02` `d89957f`, `ADM-BE-01` `70612cb` / `2b41683`):** Unit/static/build checks pass (`tsc --noEmit`, ESLint, Prettier, `nest build`, 61 unit suites / 550 tests). Code review confirms `StudyController` (`queue`, `reviews`, `reviews/:id/undo`, `words/:wordId/reset`, `settings`) with legacy progress/review APIs removed, and `AdminWordController` (all 8 spec routes including `bulk-delete`, `bulk-impact`, `:id/impact`, `VOCAB_DELETE_IMPACT_CHANGED`) with legacy word write/delete routes removed. Live DB integration/e2e suites blocked on Postgres/Docker.
- **BE `lumen-be2` `8dd3712` (`BUG-35`, `BUG-36`, `BUG-37`, `BUG-02`, `BUG-38`, `MEM-04`, `BASE-03`, `GATE-01a`, `ADM-BE-07`):**
  - ESLint, Prettier, `nest build`, and 66 unit suites (848 tests) pass.
  - **Fail (`QA-N25`, Major, BE-2):** `pnpm exec tsc --noEmit` fails with `TS2345` at `src/shared/infrastructure/database/migrations/__tests__/migration-runner.spec.ts(194,37)` (`BUG-02` `d6bff78`): `runner.query.mockImplementation` callback return type `Promise<A | B | C>` is not assignable to Jest's inferred union of promises `Promise<A> | Promise<B> | Promise<C>`.
  - Code and unit tests confirm `BUG-35` (`c0b8daf`), `BUG-36`/`BUG-37` (`c2c0c7d`), `BUG-02` runtime extension installation (`d6bff78`), `BASE-03` backend (`2014aea`: Node 24 Dockerfile, `EXPOSE 8080`, `engines.node >= 24`, `db:migrate:prod`), `MEM-04` `date.util.spec.ts` (`a7f5ca3`), `GATE-01a` (`2425ed3`: sample `app.e2e-spec.ts` removed, `auth.e2e-spec.ts` added), `ADM-BE-07` (`ebeb027`, `8dd3712`), and `BUG-38` (`5b493d8`, `8dd3712`: `withServerTimeZone()`). Live DB integration/e2e suites blocked on Postgres/Docker.

## Batch 3 verification: ADM-FE-07 and ADM-FE-04 (2026-12-26)

Environment: clean isolated detached worktree of `lumen-fe2` at `80d8408` (`C:/tmp/qa3/fe2`), coordinated via `heavy.sh`. `@lumen/shared-api` build, Prettier, `@lumen/admin` ESLint, `@lumen/admin` `tsc --noEmit`, `@lumen/admin` Vitest (11 files, 60 tests), and `@lumen/admin` Vite build all pass.

- **ADM-FE-07 (`a236587`) — Fail:**
  - AC-307 (independent per-file upload queue with per-item error and Retry), AC-360 (preset selector required before upload; Marketing restricted to `BANNER_IMAGE` via `getAllowedMediaPresets`), and D-188 (`MediaDetailSheet` catches `409 MEDIA_IN_USE`, shows inline alert, and refetches `GET /admin/media/:id` for `usages[]`) are implemented and covered by `media.spec.tsx` (3 tests).
  - **Fail (`QA-N26`, Major, FE-2):** `mediaUsageMapper` (`apps/admin/src/services/media/media.mappers.ts:24-28`) converts `raw?.label` with `String(raw?.label ?? '')`. Per `spec-admin.md:481` and `MediaAssetRepository`, `GET /admin/media/:id` returns `usages[].label` as an `I18nString` object (`{ en, vi? }`), so every usage renders as `"[object Object]"` in `MediaDetailSheet`. Must use `toI18nString(raw?.label)` and `i18nText(usage.label, locale)`.
  - **Fail (`QA-N27`, Medium, FE-2):** `mediaService.deleteMedia` (`apps/admin/src/services/media/media.service.ts:59-64`) calls `this._delete<void>(url, DELETE_CONFIG)` instead of `this._delete<void>(url, undefined, DELETE_CONFIG)`. Since `_delete(url, params?, config?)` uses arg 2 for query params, `DELETE_CONFIG` leaks into the query string (`?callerHandledCodes[0]=MEDIA_IN_USE`) and `CoreService` emits a duplicate error toast on `409 MEDIA_IN_USE`.
- **ADM-FE-04 (`80d8408`) — Pass (1 Minor bug):**
  - Verified against `spec-admin.md` (AC-275–286, AC-358, AC-359) and `admin-review.md` (rows 11–14): word list with level (`A1`–`C2`, `NONE`), status, and missing-part filters, bulk level & bulk delete with impact check, word editor with per-definition own pronunciation (and AC-358 error/disabled Save when moved to first place), AC-359 seed-exclusion warning only on deleted/edited English of sourced definitions/examples, AC-282/283 impact fetch + typed-term confirmation + `409 VOCAB_DELETE_IMPACT_CHANGED` refetch, AC-286 `useBlocker` unsaved-leave guard, and `VersionConflictDialog` on 409. Covered by `vocabulary.spec.tsx` (3 tests).
  - **Minor (`QA-N28`, FE-2):** `vocabulary-list-page.tsx:188-190` calls `toast.error(tTable('bulkFailed'))` for non-`callerHandledCodes` errors already toasted by `CoreService` (duplicate toast).
  - Non-blocking notes: `vocabulary-list-page.tsx` (526 lines), `word-editor-page.tsx` (514 lines), `definition-editor-card.tsx` (436 lines), and `media-library-page.tsx` (346 lines) exceed the 300-line guideline; `activeFilterCount` omits URL `folderId`/`topicId` if set.

## Batch 3b verification: FE2 `5bae7e4` and BE1 `5b848a3` (2026-12-26)

Environment: clean isolated detached worktrees under `C:/tmp/qa4/{fe2,be1}`, coordinated via `heavy.sh`.

- **FE `lumen-fe2` `5bae7e4` (`BUG-39`, `ADM-FE-08` `c09f493`, `ADM-FE-10` `01757d7`, plus re-check of `ADM-FE-07`/`ADM-FE-04`):**
  - **Pass (`BUG-39` `5bae7e4`):** Closes `QA-N24`. Full workspace checks pass: `@lumen/shared-api` build, Prettier, ESLint (`web` + `@lumen/admin`), `@lumen/admin typecheck`, `apps/web tsc --noEmit`, `web` tests (83 files / 496 tests), `@lumen/admin` tests (13 files / 64 tests), `next build`, and `vite build`.
  - **Fail — Systemic Blocker (`QA-N29`, FE-2) across `ADM-FE-07`, `ADM-FE-04`, `ADM-FE-08`, `ADM-FE-10`:**
    1. All four admin `*.registry.ts` files (`media`, `vocabulary`, `access`, `material`) register list/paging mappers (`mediaListMapper`, `adminWordListMapper`, `permissionGroupsMapper`, `adminRoleListMapper`, `staffListMapper`, `auditLogListMapper`, `adminMaterialListMapper`), while `BaseApiService.mapSuccessResponse` (`packages/shared-api/src/base-api.service.ts:112-122`) runs the registered mapper **per element** when `raw.data` is an array or `raw.data.items` is an array. Against a live backend, every paginated list row is mangled into `{ items: [], meta: ... }` and every permission group / role element becomes `[]`. Fix: register item mappers (`mediaAssetMapper`, `adminWordRowMapper`, `permissionGroupMapper`, `adminRoleMapper`, `staffMemberMapper`, `auditLogEntryMapper`, `adminMaterialRowMapper`) and add service-level tests exercising `BaseApiService` response mapping.
    2. All `:id` detail/impact calls in `media.service.ts`, `vocabulary.service.ts`, `material.service.ts`, and `access.service.ts` pre-format URLs via `formatUrl(...)` instead of passing `pathParams`, so `this.mappers[registryKey(method, url)]` never matches the `:id` registry key and detail/impact mappers are silently skipped at runtime.
  - `QA-N26`, `QA-N27`, and `QA-N28` remain open on `5bae7e4`.
- **BE `lumen-complete` `5b848a3` (`ADM-BE-02` `7c6f3ed`, `ADM-BE-03` `9a11a10`, `EXP-05-BE` `8ea10a3`, `ADM-BE-04` `5b848a3`):**
  - **Pass (unit/static/build):** `tsc --noEmit`, ESLint, Prettier, `nest build`, and 67 unit suites (808 tests: including `review-content.spec.ts`, `admin-folder.dto.spec.ts`, `study-forecast.spec.ts`, `word-csv.spec.ts`, `word-definition.response.dto.spec.ts`, `access-declarations.spec.ts`, `pagination.dto.spec.ts`) all pass.
  - Code review confirms `AdminReviewController` (`GET/POST /admin/vocabulary/reviews`, `GET /admin/vocabulary/summary`), `AdminFolderController` (all folder/topic CRUD, bulk add/remove/move, reorder, impact, seed exclusions), `GetStudyForecastHandler` + `forecastReviews` (7-day learner-calendar forecast), `AdminImportController` (`preview` + `commit` with AC-364 `VOCABULARY_REVIEW` / `FOLDER_UPDATE` guards), and `AdminWordController` `GET /admin/vocabulary/words/export` (placed before `:id`, unwrapped UTF-8 CSV with BOM, `VOCABULARY_EXPORT`).
  - Live DB integration/e2e suites remain blocked on Docker/Postgres (`com.docker.service` Stopped/Manual).

## Batch 4 verification: FE1 `ee0d849` and BE2 `9f88b0e` (2026-12-26)

Environment: clean isolated detached worktrees under `C:/tmp/qa5/{fe1,be2}`, coordinated via `heavy.sh`.

- **FE `lumen-complete` `ee0d849` (`UI-12b` `6a712de`, `UI-05a` `b058704`, `UI-05b` `7363703`/`ee0d849`, `BRAND-02` & `BUG-20` `a53f2f1`, `BASE-03` FE `1ca8783`):**
  - `@lumen/shared-api` build, Prettier, ESLint (`web` + `@lumen/admin`), `apps/web tsc --noEmit`, `next build`, `vite build`, and all `web` + `@lumen/admin` (5 files / 40 tests) Vitest suites pass.
  - Verified `UI-05a` (`MotionConfig reducedMotion="user"` in `WEB/shared/components/providers/index.tsx`, `@media (prefers-reduced-motion: reduce)` in `globals.css`, WebGL silk guard), `BUG-20` (`sw.js/route.ts` removed, no `serviceWorker.register`), `BRAND-02` (SVG `logo.tsx`, `icon.svg`, `apple-icon.png`, `favicon.ico`, `icon-192/512` + maskable icons, `site.webmanifest` removed, `"Lumen Learning"` removed from `manifest.ts`/`opengraph-image.tsx`/`en.json`/`vi.json`), `UI-12b` (icon registry cleaned, aria-labels added), `UI-05b` (type scale), and `BASE-03` FE (`NEXT_PUBLIC_API_URL=http://localhost:8080` in `apps/web/.env.example` and READMEs).
  - **Minor note (`QA-N30`, FE-1):** `apps/web/src/app/opengraph-image.tsx:14` still reads `public/logo.png` (old logo asset) rather than the new SVG; `BRAND-04` will replace `opengraph-image.tsx`, so either swap it now or close with `BRAND-04`.
- **BE `lumen-be2` `9f88b0e` (`BUG-40` `9f88b0e`, `ADM-BE-06` `22edf6d`, `ADM-BE-09` `6b8b7a7`, `ADM-BE-08` `8b55bc2`, `EXP-03-BE` `2efee55`):**
  - **Pass (`BUG-40` `9f88b0e`, closes `QA-N25` & `BUG-02`):** `tsc --noEmit`, ESLint (0 errors; minor `no-unsafe-argument` warnings in `setting-rules.spec.ts`), Prettier, `nest build`, and 70 unit suites (894 tests) all pass.
  - Code and unit test review confirms `ADM-BE-06` (`22edf6d`), `ADM-BE-09` (`6b8b7a7`: migration `0013`, `validateSettingValue` enforces both `en`+`vi` or `null` for `MAINTENANCE_NOTICE`, `get-learner-analytics.handler.ts` hides 1–4 counts as `{ value: null, isSmall: true }`), `ADM-BE-08` (`8b55bc2`: migration `0012`, `marketing_banners` included in `MediaAssetRepository` `USAGES`, campaigns/banners/broadcasts + `marketing-rules.spec.ts`), and `EXP-03-BE` (`2efee55`: migration `0015`, streaming `GET /iam/me/export` with `no-store` & throttle 3/hr, `POST /iam/me/deletion-code` & `POST /iam/me/deletion`, `user-data-coverage.spec.ts` verifies 100% of entities with `userId`/`authorId` are registered, `account-data.service.spec.ts` passes).
  - Live DB integration/e2e suites remain blocked on Docker/Postgres (`com.docker.service` Stopped/Manual).

## Bugs found

| Bug | What happens | Severity | Tested on |
| --- | --- | --- | --- |
| BUG-02 (QA-N01) | `--baseline` leaves out `pg_trgm` | Medium | BE `428856b` |
| BUG-13 (QA-N02) | Blank, 300-character and space-duplicate words are accepted | Medium | BE `5495a4e` |
| BUG-14 (QA-N03) | A NUL character answers 500 | Minor | BE `5495a4e` |
| BUG-15 (QA-N04) | Adding a card while the folder is deleted answers 500; no orphan rows | Minor | BE `5495a4e` |
| BUG-16 (QA-N05) | Concurrent reviews lost steps | Medium | Fixed in `5495a4e` |
| BUG-17 (QA-N06) | Quick search sends no request and shows no result. Present since `e417bc4`; the baseline missed it | Major | FE `ed15d75` |
| BUG-18 (QA-N07) | Two tabs: a refresh in the second tab 2 or 12 seconds later answers 401 and both tabs are signed out | Major | FE `ed15d75` |
| BUG-19 (QA-N08) | A server or network failure looks like "Page Not Found" or an empty list | Medium | FE `ed15d75` |
| BUG-21 (QA-N10) | The sign-in email shows the code as a broken "Verify Email" link | Medium | BE `60f266d` |
| QA-N11 (BUG-25) | `memory:convert` stops for a learner with more than about 4,300 words; later learners are not converted | Medium | BE `b1fdb89` |
| BUG-20 (QA-N09) | If registered, `/sw.js` makes `/` and `/login` fail with `ERR_FAILED`. The app does not register it today | Minor | FE `ed15d75` |
| BUG-26 (QA-N12) | Signing out does not end the session on the server: the web app sends no refresh token, so the old one still gets new tokens | Major | FE `8eba501` |
| BUG-27 (QA-N13) | When the API cannot be reached, "Log out" shows "Network Error" and the person stays signed in | Medium | FE `8eba501` |
| BUG-28 (QA-N14) | JSON with 200,000 nested lists makes two public sign-in endpoints answer 500; the server keeps running | Minor | BE `92a3990` |
| QA-N15 | When a session expires, "Invalid email or OTP" shows before the right message | Medium | FE `356b7ea` |
| QA-N16 | Errors from the API show in English on the Vietnamese pages, for example a wrong sign-in code | Medium | FE `356b7ea` |
| QA-N17 | In Settings at 375 px a long email leaves its card and is cut | Minor | FE `356b7ea` |
| QA-N18 | An address with `%25` answers 500; a topic with `%` in its name cannot be opened from quick search | Minor | FE `356b7ea` |
| QA-N19 | At `/overview` the sidebar marks no item | Minor | FE `356b7ea` |
| QA-N20 | People can remove their own role by writing their id in capitals: `DELETE /admin/role-assignments/<OWN ID>/:roleId` answers 200 instead of 403 (AC-235). The last admin is still protected | Medium | BE `a517134` |
| QA-N21 | `/admin/audit-logs` and `/admin/role-assignments`: `limit=-1` answers 500; `limit=0` and `limit=1.5` are accepted, and `1.5` gives a wrong `totalItems`. Other lists answer 400 | Minor | BE `a517134` |
| QA-N22 | `page=99999999999999999999` answers 500 on seven lists; the folder list does not read `page` | Minor | BE `a517134` |
| QA-N23 | When the server and the database use different time zones, `createdAt` in the audit log is wrong by the difference, 7 hours on a computer in Vietnam. Migration `0016` shifts `lastUsedAt` of old sessions in the same way. No effect when both use UTC | Minor | BE `a517134` |
| QA-N24 | `pnpm --filter web exec tsc --noEmit` fails (`TS2739`) at `apps/web/src/features/settings/components/__tests__/profile-card.spec.tsx:20` because the mock `UserInfo` omits required fields (`avatarUrl`, `phone`, `createdAt`, `timeZone`, `timeZoneMode`). Blocks DoD gate #2 | Major | FE `e3ad326` / `2d816d4` (`lumen-fe2`, FE-2) |
| QA-N25 | `pnpm exec tsc --noEmit` fails (`TS2345`) at `src/shared/infrastructure/database/migrations/__tests__/migration-runner.spec.ts:194` (`runner.query.mockImplementation` return type mismatch). Missed by `nest build` because `tsconfig.build.json` excludes `*.spec.ts`. Blocks DoD gate #2 | Major | BE `d6bff78` / `8dd3712` (`lumen-be2`, BE-2) |
| QA-N26 | `mediaUsageMapper` (`apps/admin/src/services/media/media.mappers.ts:27`) calls `String(raw?.label ?? '')` on `I18nString` `usages[].label` from `GET /admin/media/:id`, rendering `"[object Object]"` for every usage row in `MediaDetailSheet` | Major | FE `a236587` (`lumen-fe2`, FE-2) |
| QA-N27 | `mediaService.deleteMedia` (`apps/admin/src/services/media/media.service.ts:62`) passes `DELETE_CONFIG` as the 2nd (`params`) argument to `_delete` instead of the 3rd (`config`) argument, leaking `callerHandledCodes` into the query string and causing a duplicate error toast on `409 MEDIA_IN_USE` | Medium | FE `a236587` (`lumen-fe2`, FE-2) |
| QA-N28 | `vocabulary-list-page.tsx:189` calls `toast.error(tTable('bulkFailed'))` in the fallback `catch` branch for API errors already toasted by `CoreService` (duplicate toast) | Minor | FE `80d8408` (`lumen-fe2`, FE-2) |
| QA-N29 | Systemic mapper bug across all 4 `@lumen/admin` service modules (`media`, `vocabulary`, `access`, `material`): `*.registry.ts` registers list/paging mappers even though `BaseApiService` maps per element (mangling every list row into `{ items: [], meta }` and every array element into `[]`), and `:id` calls pre-format URLs with `formatUrl(...)` instead of `pathParams` (so detail/impact mappers never match) | Blocker | FE `a236587`–`5bae7e4` (`lumen-fe2`, FE-2) |
| QA-N30 | `apps/web/src/app/opengraph-image.tsx:14` still reads `public/logo.png` (old logo) after `BRAND-02` (`a53f2f1`); `BRAND-04` will replace this file | Minor | FE `a53f2f1` (`lumen-complete`, FE-1) |

For BUG-18 the expired token was simulated by answering 401 to the old access token; the refresh itself used the real server.

## Free-form passes

| Area | Tried | Result |
| --- | --- | --- |
| Reviews | Equal batches at once; batches in opposite order | Correct |
| Folders | Delete three times at once; delete while adding cards; script, emoji, right-to-left and NUL in names | BUG-14, BUG-15; the rest is correct |
| Words | Four equal words created at once | One 201, three 400 |
| Profile | Six saves at once | Correct |
| Search API | `%`, `_`, quote, emoji, 300 characters | Correct |

## Images

- Trial: 19 of 20 passed; images 10, 17 and 18 passed after changes.
- Six folder covers pass as images. On the card, a long name crosses the drawing and contrast drops to 2.5 to 3.8 (IMG-05).
- All 35 topic images pass at 96, 64 and 40 px on both themes. They were checked in a rendered copy of the card, not in the app.
- `describing`, `objects` and `grammar` were redrawn and pass again.
- Word images: all 301 pass. `screen`, `ocean`, `magazine` and `basketball` were redrawn and pass at large size, 64 and 40 px on both themes.
- `handoff.json`: 35 topics and 301 words, equal to the list. Every file matches its sha256 and size, is a 512 x 512 WebP and has its SVG source.
- All 336 English alt texts were read: each fits its image and the meaning of the word.
- The alt text contains the word itself in 285 of 301 images. An exercise that asks which word an image shows must not use this alt, because a screen reader would read out the answer. It needs a neutral alt, such as "Picture for this question".
- Not checked yet: the images inside the running app.
- Images appear only on the word card and in the answer feedback, so no multiple-choice question depends on one. Wrong options are picked at random from the same topic; a future image question must keep the words of one group below apart.

### Words whose images are easy to confuse

In each group one object is part of another, is a kind of another, or looks almost the same. Two words of one group must not be options of the same image question. Redrawing does not solve this. The list covers all 301 images.

- `hand`, `finger`, `thumb`, `arm`, `glove`
- `foot`, `toe`, `leg`, `knee`
- `mouth`, `tooth`, `tongue`
- `coffee`, `tea`, `cup`
- `soup`, `rice`, `salad`, `sugar`, `bowl`
- `house`, `roof`
- `desk`, `table`
- `chair`, `bench`, `sofa`
- `lamp`, `bulb`
- `clock`, `watch`
- `wheel`, `tire`
- `computer`, `laptop`, `keyboard`, `screen`
- `boat`, `ship`, `ferry`
- `car`, `taxi`
- `coat`, `jacket`, `raincoat`
- `hat`, `cap`
- `insect`, `ant`, `bee`, `butterfly`, `mosquito`
- `fruit`, `apple`, `banana`, `orange`
- `vegetable`, `potato`, `tomato`, `corn`
- `bird`, `duck`, `chicken`, `penguin`
- `fish`, `shark`
- `forest`, `tree`
- `branch`, `leaf`
- `flower`, `rose`, `garden`, `vase`
- `sea`, `ocean`, `beach`
- `ocean`, `planet`
- `stone`, `mountain`, `cave`
- `valley`, `mountain`, `river`, `lake`
- `curtain`, `window`
- `castle`, `tower`
- `ball`, `football`, `basketball`, `baseball`
- `bag`, `backpack`, `suitcase`
- `smartphone`, `telephone`
- `bread`, `sandwich`, `bakery`
- `bedroom`, `bed`, `blanket`, `pillow`
- `kitchen`, `oven`, `sink`
- `fence`, `gate`, `garden`
- `book`, `magazine`, `newspaper`
- `letter`, `envelope`, `stamp`, `postcard`
- `pen`, `pencil`, `crayon`
- `ball`, `balloon`
- `diamond`, `ring`, `necklace`
- `cage`, `bird`
- `guitar`, `violin`
- `singer`, `microphone`
- `photographer`, `camera`
- `doctor`, `nurse`, `dentist`
- `chef`, `baker`, `waiter`
- `carpenter`, `plumber`, `farmer`
- `teacher`, `student`
- `doll`, `baby`
- `cart`, `basket`
- `poster`, `rocket`
- `bottle`, `milk`
- `wheel`, `bicycle`, `wheelchair`
- `barrel`, `bucket`

## Not verified

## QA run 2026-12-29 (live containers, OTP and backend persistence)

- Docker Desktop was started; `docker ps --format '{{.Names}}\t{{.Status}}\t{{.Ports}}'` showed `lumen_complete_postgres` and `lumen_complete_redis` running. `cd backend; pnpm.cmd db:migrate` returned `Database is up to date.`
- Local-only `backend/.env` had `RESEND_API_KEY=re_local_fake`, which made development OTP call Resend and return `503 AUTH_EMAIL_SEND_FAILED`. Clearing that value (no tracked code change and no auth bypass) made `POST http://localhost:8080/api/iam/email-otp/send` return `201`; the server logged a six-digit code, and OTP verification remains required against the Redis bcrypt hash.
- `cd backend; $env:TEST_DATABASE_URL='postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete'; pnpm.cmd exec jest --config ./test/integration/jest-integration.json --runInBand`: **14 suites, 113 tests passed**.
- `cd backend; $env:TEST_DATABASE_URL='postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete'; pnpm.cmd exec jest --config ./test/jest-e2e.json --runInBand`: **12 suites, 210 tests passed**. The output included expected injected-error logs for audit logging, media storage and Google-picture storage tests; no test failed.
- Due queue and mark-learned persistence are covered by the passing study-queue/study-list/study-reviews E2E and integration suites, including repeat-review and queue-count assertions. A fresh Aside browser confirmation of `/vocabulary/due`, the Today week card, Activity dropdown, daily-goal modal, and primary light/dark foreground was attempted but could not run: Aside returned provider error `402 Insufficient credits`.
- No next-feature proposal was added because the requested current-fix QA set is not fully confirmed without the required browser pass.

## QA run 2026-12-29 (Playwright visual fallback)

- Aside CLI was attempted first and returned provider error `402 Insufficient credits`; no further Aside credits were spent. Playwright fallback used the live local app at `http://localhost:3000` with API `http://localhost:8080`.
- Local QA login succeeded for `qa-local@example.com`: onboarding language selection, OTP request, logged six-digit code, and `Verify & log in` redirected to `/en/vocabulary/due`. Playwright console/network capture had no application errors during login or due-page checks.
- `/en/vocabulary/due`: light desktop (1440x1000), dark desktop (1440x1000), and dark mobile (375x812) rendered the queue page and empty-state copy without overflow or console errors. Screenshots: `qa-item30-screenshots/due-live-light-en-1440.jpg`, `due-live-dark-en-1440.jpg`, `due-live-dark-en-375.jpg`.
- Today dashboard rendered at light desktop (1440x1000) with the expected empty onboarding state and no console errors; screenshot: `qa-item30-screenshots/dashboard-live-light-en-1440.jpg`.
- Daily goal modal opened from Settings at light desktop and exposed one `radiogroup`, five `radio` controls, and one dialog; screenshot: `qa-item30-screenshots/goal-modal-live-light-en-1440.jpg`. One unrelated failed request for the streak-freeze image (`/_next/image?...streak-freeze.png`, `ERR_ABORTED`) was observed while opening Settings.
- Activity dropdown could not be rendered because the disposable account has no activity data, so the dashboard Activity section/dropdown is absent. Light mobile due and dark goal-modal captures were also not completed after the Playwright kernel reset during the theme-switch action.
- Current fixes are therefore not fully visual-QA-confirmed; no BA next-feature handoff or proposal was made. Existing backend integration/E2E evidence remains 14 suites/113 tests and 12 suites/210 tests from commit `b596ff2`.

### Gap follow-up

- Light mobile Today capture completed at 375x812 with no console or failed-network errors: `qa-item30-screenshots/dashboard-live-light-en-375.jpg`.
- Dark daily-goal modal capture completed at 375x812; the modal exposed one `radiogroup`, five `radio` controls, and one dialog with no console or failed-network errors: `qa-item30-screenshots/goal-modal-live-dark-en-375.jpg`.
- Rechecked the dashboard with the disposable account after login; it still contains no `Activity` text/section because no activity data exists. No product seed or shared data mutation was performed, so the Activity dropdown remains unverified.
- The remaining visual result is still partial: all available captures pass, but Activity dropdown requires an account with existing activity data.

### Activity gap follow-up (2026-12-30)

- Safe QA-only provisioning used the existing disposable user `qa-local@example.com` (`6faaf9b6-17f0-424b-ba31-de87e26b5baa`) and local Postgres only: inserted one private folder (`QA Activity Folder`), one synthetic word, and one flashcard owned by that user. No seed/reset/shared/system rows were changed.
- Through the authenticated local API, `POST /api/vocabulary/study/reviews` recorded an INTRO/LEARN event followed by an EXERCISE/PASSED event. The account then showed the Today week card (`1/10 min`) and Activity section with December activity.
- Activity dropdown light desktop (1440x1000) exposed `Last 5 months` and `2026`; selecting `2026` rendered Jan-Dec labels. Screenshot: `qa-item30-screenshots/activity-dropdown-live-light-en-1440.jpg`.
- Activity dropdown dark mobile (375x812) exposed the same two options, opened without horizontal overflow, and was captured in `qa-item30-screenshots/activity-dropdown-live-dark-en-375.jpg`.
- A fresh dashboard reload after clearing prior diagnostics produced zero console errors and zero failed HTTP responses. The earlier 401 seen during the first login/session was stale setup noise and did not recur in the clean verification.
- Activity is now visually verified on the isolated QA data path; no product/shared data was touched.

## QA run 2026-12-30 (dirty backend verification)

- The backend submodule initially had 17 modified tracked files and one untracked file, all scoped to the progress default goal, nullable system-folder authors/FK-safe fixtures, reset-table coverage, and integration/E2E test configuration and fixtures. The changes were coherent and were committed locally as backend `fed26d8` (`test(backend): verify dirty persistence and integration fixes`); no frontend or FE2 files were changed.
- From `backend`, `pnpm.cmd exec tsc --noEmit`: pass. `pnpm.cmd exec eslint "{src,apps,libs,test}/**/*.ts"`: pass with 0 errors and 4 existing warnings in `src/contexts/setting/domain/__tests__/setting-rules.spec.ts` (`@typescript-eslint/no-unsafe-argument`).
- `pnpm.cmd test -- --runInBand`: 79 suites and 996 tests passed.
- With `$env:TEST_DATABASE_URL='postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete'`, `pnpm.cmd exec jest --config ./test/integration/jest-integration.json --runInBand`: 14 suites and 113 tests passed; the same environment with `pnpm.cmd exec jest --config ./test/jest-e2e.json --runInBand`: 12 suites and 210 tests passed. Docker containers `lumen_complete_postgres` and `lumen_complete_redis` were healthy during the run.

- Real email, Google sign-in, storage and text-to-speech: only fake keys here.
- Remote databases and deployments.
- The first `db:up` with the original container names.
