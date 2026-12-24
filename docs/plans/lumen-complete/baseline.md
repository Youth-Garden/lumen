# Lumen baseline

The state of the app before any fix. Measured by QA on 2026-12-24 on Windows 11, Node 24, pnpm 9.4.0, Docker 29.5.2. Every result is true only for these commits:

| Repo | Commit |
| --- | --- |
| root | `54168d1` |
| backend | `0cebe0b` |
| frontend | `e417bc4` |

The app builds and runs, with three blockers: the seed command fails, the API answers 401 when web and API share the host `localhost`, and word search always answers 500. Later results are in `qa-report.md`; bug status is in `backlog.md`.

## Environment

| Part | Address | Notes |
| --- | --- | --- |
| Postgres 15 | `127.0.0.1:55432`, user `lumen` | Container `lumen_complete_postgres` |
| Redis 7 | `127.0.0.1:56379` | Container `lumen_complete_redis`; the baseline uses database 1 |
| Baseline web | `http://localhost:13000` | QA clone |
| Baseline API | `http://127.0.0.1:18080` | QA clone, Swagger at `/api/docs` |
| Team app | web 3000, API 8080 | For developers |

| Database | Used for |
| --- | --- |
| `lumen_complete` | Team development; has leftovers from the failed seed |
| `lumen_qa` | Baseline |
| `lumen_data` | DATA only |

The baseline runs from `C:/Users/Tran Hoang Quan/orca/lumen-qa`, apart from the team worktree. `.env` is ignored by git and points only to local Postgres and Redis. Keys of external services are fake.

The baseline web calls the API through `127.0.0.1` instead of `localhost` to avoid QA-B02. Without this, no screen behind sign-in can be tested.

## Starting it again

1. Databases: `docker start lumen_complete_postgres lumen_complete_redis`
2. API: in `C:/Users/Tran Hoang Quan/orca/lumen-qa/backend`, run `node dist/main`.
3. Web: in `C:/Users/Tran Hoang Quan/orca/lumen-qa/frontend`, run `pnpm --filter web dev -p 13000`.
4. Check `http://127.0.0.1:18080/api/docs` and `http://localhost:13000/en/login`.

Steps 2 and 3 each keep a terminal open. The first visit to a page takes 7 to 14 seconds to compile. Test accounts are in `lumen-qa-tools/ACCOUNTS.md`, outside git.

From nothing:

1. Backend: `pnpm install --frozen-lockfile`, create `.env` from `.env.example`, then `pnpm build`.
2. Frontend: set `npm_config_virtual_store_dir_max_length=40` if the path is long, then `pnpm install --frozen-lockfile`.
3. Run `pnpm build` in `frontend/packages/shared-api` before type checking, testing or running the web app.
4. Create `frontend/apps/web/.env.local` from `apps/web/.env.example`.

## Result of each command

| Command | Result | Details |
| --- | --- | --- |
| BE `pnpm install --frozen-lockfile` | Pass | 27 seconds |
| FE `pnpm install --frozen-lockfile` | Pass | 44 seconds |
| BE `format:check` | Fail | 321 files, almost all because git changed line endings to CRLF. Without that, 1 file: `seed-word-relations.ts` |
| FE `format:check` | Fail | 515 files, same reason. 5 real ones: `topic-detail-page.tsx`, `page-title.tsx`, `use-session-storage.spec.ts`, `use-continuous-retry.ts`, `card.tsx` |
| BE eslint without `--fix` | Fail | 1 `prefer-const` error at `learning-profile.aggregate.ts:124` |
| FE lint | Pass | |
| BE `tsc` | Pass | |
| FE `tsc` right after install | Fail | 68 errors because `@lumen/shared-api` is not built |
| FE `tsc` after building shared-api | Pass | |
| BE `pnpm test` | Pass | 17 suites, 67 tests |
| FE `pnpm test` | Pass | 43 files, 168 tests, after building shared-api. Runs only the web tests, not `packages/hooks` |
| BE `pnpm build` | Pass | |
| FE `pnpm build` in the worktree | Fail | `@radix-ui/react-dismissable-layer` not found; the real path is 257 to 272 characters long |
| FE `pnpm build` with a shorter path | Pass | Warns that `metadataBase` is not set |
| BE `test:e2e` | Fail | jest cannot read the ESM build of `uuid@14`; the test file is Nest's default sample |
| `pnpm seed` | Fail | Exit code 1, SQL 22P02. Run once, on `lumen_complete` |
| `pnpm seed:ngsl` | Fail | Same SQL error; the process hangs and had to be stopped |
| `seed:relations` | Not run | Forbidden after the seed was seen deleting data |
| Migrations `0001`, `0002` | Not run | The 19 baseline tables were created by `synchronize` |

## Data

The seed failed halfway, so the number of words and the share of missing fields could not be measured.

| Table in `lumen_complete` after the seed | Rows |
| --- | --- |
| Words, word sets, topics, cards, learning profiles | 0 |
| Users | 11 |
| Badges | 8 |
| Dictation materials / transcript lines | 12 / 48 |

`lumen_qa` has only a small set inserted with SQL: 1 system set, 2 topics, 12 words. Do not use it to judge content.

Reading the seeder also showed: the meaning is the word itself, the part of speech is always "n.", `toeic-600.json` is not in the repo, and the word list is downloaded from another site at run time.

## Blockers

| Code | Bug | Steps and evidence | Role |
| --- | --- | --- | --- |
| QA-B01 | The seed fails after deleting users and progress | Run `pnpm seed`: step 2 of `ngsl-seeder.service.ts` compares `fc.topic = ''` on a jsonb column, error 22P02. `seed:ngsl` also hangs | DATA |
| QA-B02 (BUG-01) | The API answers 401 when web and API share the host `localhost` | `/api/iam/me` with a correct Bearer token: 200. With the cookie `jwta=true` as well: 401. In the web app: 27 answers of 401 and 5 refreshes in 9 seconds; the overview shows only zeros and no error | BE |
| QA-B03 | Word search always answers 500 | `GET /api/vocabulary/words?search=app` on a database made by `synchronize`: the `pg_trgm` extension is missing | BE |

## Major bugs

| Code | Bug | Steps and evidence | Role |
| --- | --- | --- | --- |
| QA-H01 | The profile cannot be saved | Settings, change the name, Save: `POST /api/iam/profile` answers 404 and a message shows "Cannot POST /api/iam/profile". `PUT` works | FE |
| QA-H02 | Resetting a word does not return it to 0 | With the web app's request, level 5 becomes 4. With the reset flag it becomes 0 | FE |
| QA-H03 | Writing into another person's word set | A adds a card to B's private set: 201 | BE |
| QA-H04 | A normal user can change shared words | A USER creates, updates and deletes a word: 201, 200, 200 | BE |
| QA-H05 | Private word sets are exposed | A reads the words of B's set: 200. `/due?includeNew=true` returns B's set too. A can review B's card: 201 | BE |
| QA-H06 | Creating a word loses its meanings and examples | `POST /api/vocabulary/words` with both: 201, but no rows in the database. US and UK pronunciation fields are dropped too | BE |
| QA-H07 | Not usable on a phone | At 375 px the sidebar is open and content has 95 px left, on every screen seen. With the sidebar collapsed, `main-layout` is still cut by 125 px | FE, UI |
| QA-H08 | XP is lost when several cards are sent | 8 correct cards in one request: 8 activities, but the profile gains only 5 XP | BE |
| QA-H09 | Partly learned words do not come back | A new word at step 1, or a word just reset, is no longer in the queue | BE |
| QA-H10 | The heatmap is one day off | Study on 24 December, server at +07: the API returns 23 December | BE |
| QA-H11 | Bad data answers 500 instead of 400 | An id that is not a UUID, an unknown `sortBy`, a card twice in one request, an empty dictation body. Four requests creating the same card: one 201, three 500 | BE |
| QA-H12 | The web app calls APIs that do not exist | `folders/:id/flashcards` and `flashcards/due` answer 404 | FE |
| QA-H13 | A result without `isCorrect` is accepted | `review-batch` answers 201 | BE |

## Medium and minor bugs

| Code | Bug | Role |
| --- | --- | --- |
| QA-L01 | `created_by` and `updated_by` are always empty; `/iam/me` has no phone number; an empty avatar answers 400 | BE |
| QA-L02 | Accepted: an empty or 5,000-character full name, an empty or 3,000-character set name, `limit=100000` | BE |
| QA-L03 | A deletes B's set: 403, while the API contract says 404 | BE |
| QA-L04 | A word answered correctly once is still "often missed" with an error rate of 95 to 96%, because the rate comes from the mastery score | BE |
| QA-L05 | A normal user can call `POST /notifications/debug` | BE |
| QA-L06 | When sending email fails, the API still answers 201 and says the code was sent; 4 email templates are missing | BE |
| QA-L07 | One-time codes come from `Math.random` (found by reading code); limits are per IP only, not per number of attempts | BE |
| QA-L08 | An account that has not studied shows "Practice completed today" | FE |
| QA-L09 | A topic that does not exist shows an empty page instead of not found | FE |
| QA-L10 | The tab title and the set name error are always in English | FE |
| QA-L11 | The bell and close buttons have no name for screen readers; set and topic cards can be clicked but are not buttons or links | FE |
| QA-L12 | The console logs "API Error: [object Object]" without the error itself | FE |
| QA-L13 | Cover images and avatars load from dicebear.com | FE, UI |
| QA-L14 | `callbackUrl` is passed on without a check; read in code, not tried | FE |

## Errors in the README and documents

- There is no `db:up` command.
- The README puts the API on port 3000, `.env.example` on 8080; port 3000 is also the web port.
- Swagger is at `/api/docs`, not `/docs`.
- Building `shared-api` and creating the web environment file are not mentioned.
- The documents still say that tokens are in cookies, `ts-fsrs` is used, and there are payments and CI in the root repo. The code is not like that.

## Flows tried in the browser

| Flow | Result |
| --- | --- |
| Choose a language, sign in with a code, wrong email, wrong code | Pass |
| Overview, vocabulary, sets, topics, word details | Open, with data |
| Flashcards: flip, grade, Escape, save and leave | Pass, `review-batch` 201 |
| Learn new words | Opens and flips; a whole session was not finished |
| Create a set, press save twice | Pass, one set |
| Edit the profile | Fails, QA-H01 |
| Quick search | Opens; the word search fails with QA-B03. Added later: typed text sends no request at all (QA-N06, BUG-17), which the baseline missed |
| Set or page that does not exist | Not-found page |
| Vietnamese and English, light and dark, wide and narrow | 64 pictures; no overflow when wide, QA-H07 when narrow |

The browser used here has the Dark Reader extension. It turns the light theme dark and causes hydration errors in the console; neither is an app bug. Lock Dark Reader on the page before taking pictures with this browser.

## Free-form pass

- Input: empty and very long strings, emoji, Vietnamese, wrong UUIDs, SQL in `sortBy`, a very large `limit`.
- Permissions: A reads, changes, deletes and reviews B's data; a USER calls admin APIs.
- Repeated and concurrent: four requests for the same card, a card twice in one request, save pressed twice.
- Sign-in codes: six wrong codes answer 401, then 429.

The bugs found are in the tables above.

## Not tested in the baseline

- Real email, Google sign-in, R2 and Cloudinary.
- Losing the connection while studying, an expired token, two tabs: the scripts gave no conclusion. Later results are in `qa-report.md`.
- Changing language and theme in Settings, the daily goal dialog, deleting a set in the web app, notification contents.
- Pronunciation audio: requests to dictionaryapi.dev failed in the test browser; whether the network or the source is at fault is unknown.
- The baseline web ran in development mode; the production build was not tested.
