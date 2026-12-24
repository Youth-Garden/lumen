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
| FIX-FE-02 | FE `ed15d75` | AC-08, 10, 11 pass; AC-09, 12, 13 not tested yet |
| FIX-FE-03 | FE `ed15d75` | Pass |
| FIX-FE-04 | FE `ed15d75` | Pass |
| RBAC-BE-01 | BE `60f266d` | Pass with a fake Google service |
| ENG-BE-03a, ENG-BE-03b | BE `60f266d` | Pass |
| BUG-06 | BE `60f266d` | API passes with a fake email service; sign-in page not tested yet |
| BUG-13, BUG-15 | BE `60f266d` | Pass |
| BUG-14 | BE `60f266d` | Fail: `/iam/refresh` and `/iam/logout` still answer 500 |
| FEAT-01, backend | BE `60f266d` | Pass |
| FEAT-09 | BE `60f266d` | Pass |
| MEM-01 | BE `b1fdb89` | Pass; AC-147 waits for BASE-03 |
| MEM-03 | BE `b1fdb89` | Fail: BUG-25. AC-185 belongs to MEM-02 (`D-180`) |
| SEED-12-BE | BE `b1fdb89` | Pass; loading the seed again waits for SEED-05 |
| UI-01a | FE `ed15d75` | 1440 px looks right in both themes and languages; contrast in the browser not measured yet |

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

- Real email, Google sign-in, storage and text-to-speech: only fake keys here.
- Remote databases and deployments.
- The first `db:up` with the original container names.
