# Lumen test plan

Sources: `spec.md`, `spec-dictation.md`, `spec-progress.md`, `api-contract.md`, `backlog.md`, `ui-direction.md`, `image-style.md`.
Details: `test-plan-rbac.md`, `test-plan-memory.md`, `test-plan-experience.md`.
Results go to `qa-report.md`. The state before any fix is in `baseline.md`.

Items marked stopped in `backlog.md` are not tested. The old review-interval formula is out of scope because FSRS replaces it; only "a partly learned word comes back" and "due counts agree" are checked.

## Rules

1. QA runs every command itself. A result reported by a developer counts as not verified.
2. An item passes only when all its criteria pass, including error and no-permission cases.
3. For a fixed bug: reproduce it on the old commit, confirm it is gone on the new one, and confirm the new test fails on the old code.
4. Every UI item is opened in a browser with both themes, both languages, 1440 px and 375 px, with console and network checked.
5. Every feature gets one free-form breakage pass. The report lists what was tried.
6. Severity follows the table in `backlog.md`. QA does not lower it or drop a case to make an item pass.
7. New bugs go to BA through Lead with steps, actual and expected results, commit, and evidence.

## Environment

| Part | Setting |
| --- | --- |
| Code | Separate clone, detached at the commit under test. Never the team worktree |
| Postgres | `127.0.0.1:55432`, database `lumen_verify`, built with `pnpm db:migrate` |
| Redis | `127.0.0.1:56379`, database 2 |
| API and web | `http://localhost:28080` and `http://localhost:23000`, production builds, same host on purpose (BUG-01) |
| Browser | Aside with its own sub-profile. If Aside has no free slot: headless Chrome with a throwaway profile |
| Accounts | `qa.*@example.com`; a new account for each empty-state or first-use check |
| External services | Fake keys. Real email, Google sign-in and storage are reported as not verified |

Heavy commands run one at a time through the shared queue. Servers are stopped when a batch ends.

## Checks for every commit under test

| Area | Commands | Pass when |
| --- | --- | --- |
| Backend | `tsc`, eslint without `--fix`, Prettier check, build, `pnpm test`, `test:integration`, `test:e2e` | Exit code 0; no skipped or focused test; no rule turned off |
| Frontend | shared-api build, lint, `tsc`, `format:check`, build, `pnpm test` | Same |
| Database | `db:migrate` on an empty database, again, and on a copy with data | Second run changes nothing; user rows unchanged; no difference from the entities |
| Runtime | Server and browser logs during the whole batch | No unexpected 5xx, page error or unhandled rejection |

## Case groups

Each feature is checked against every group that applies.

| Group | What is tried |
| --- | --- |
| Main flow | The steps in the spec, then a reload to prove the data was saved |
| Input | Empty, blank, limits at −1, 0 and +1, wrong type, `null`, emoji, Vietnamese, HTML, control characters, very long text |
| Permission | Guest, owner, another user, ADMIN; direct API calls as well as the UI |
| State | Loading, empty, error with retry, not found, no permission |
| Repeat and concurrency | Double click, the same request in parallel, two tabs, delete while editing |
| Session and network | Expired access token, expired refresh token, offline, slow response, server error |
| Language and theme | `vi` and `en`, light and dark, no untranslated text, `<html lang>` and tab title |
| Layout and access | 375, 768 and 1440 px, long names, keyboard only, visible focus, accessible names |
| Data | Counts agree between screens and the database; time zone and day boundaries |
| Regression | Sign-in, folders, study, overview and settings after every batch |

## Cases by item

### Priority 1: permissions, data loss, XP

| Item | Criteria | Cases beyond the criteria |
| --- | --- | --- |
| FIX-BE-02 | AC-20–22, 30, 32, 34, 35, 37 | ADMIN on another user's folder; six parallel adds; folder that has only `category`; delete the folder while adding |
| FIX-BE-03 | AC-23–25, 31, 33 | Topic search, `/due` with and without `includeNew`, batch with one foreign card, 501 items, the same uuid in another letter case |
| FIX-BE-04 | AC-26–29 | 30 parallel writes by two users; Swagger paths |
| ENG-BE-02 | Backlog criteria | Batch against singles; first writes of a new user in parallel; 20 parallel reviews; reset gives no XP; eight parallel freeze purchases; 499 XP |
| BUG-03 | AC-82 | Failure in the middle of a save leaves word, definitions and examples unchanged |
| SEED-01 | Backlog criteria | `production`, remote host, `host` query parameter, reset without a flag or with another name, seed twice with user data present |
| SEED-05 | Backlog criteria | Row hashes of user data before and after two runs; failure halfway; `--dry-run` |
| BUG-01 | AC-75–79 | Closed. AC-78 is repeated in every regression pass |

### Priority 2: main flows

| Item | Criteria | Cases beyond the criteria |
| --- | --- | --- |
| BASE-02, BUG-02 | Backlog criteria, AC-80, 81 | Edited migration, failing migration, CRLF copy, database role without extension rights |
| BASE-03, BASE-04 | Backlog criteria | README followed literally on a clean checkout, without using earlier knowledge |
| FIX-BE-01, FIX-FE-01 | AC-01–07, 36 | `javascript:` and `data:` URLs, phone with 7, 8, 15 and 16 digits, extra `role` field, server error while saving |
| FIX-FE-02 | AC-08–13 | Failure after an optimistic change; word opened through a synonym |
| FIX-FE-03 | AC-14–16 | Slow success, 500, 404, two quick deletes |
| FIX-FE-04 | AC-17–19 | Request count for 400, 401, 404, 429, 500 and offline |
| ENG-BE-01 | Partly learned words, reset, due counts | Same count in overview, `/due` and folder list |
| BUG-04 | AC-117–121 | Three buttons on two topics, topic from quick search, topic behind more than 500 cards, unknown topic |
| SEED-02 | Backlog criteria, AC-83 | Case-only duplicates, four APIs return the same new fields, query count for 500 cards |
| BUG-06 | AC-125–127 | Email service fails, hangs, key missing in each environment |
| BUG-07–12 | AC-128–135 | Encoded and mixed-case redirect URLs; console output on failure |

### Priority 3: new features

| Item | Criteria | Cases beyond the criteria |
| --- | --- | --- |
| FEAT-01 | Backlog criteria | Edit in two tabs; remove the last word |
| FEAT-02, FEAT-03 | AC-38–69 | Answers absent from every response field; Vietnamese keyboard input; leave during playback; submit twice |
| FEAT-04 | AC-84–103 | Ties across a page edge; 23:59 Sunday and 0:00 Monday; page past the end; 1,000 users with 500,000 activities |
| FEAT-05 | AC-104–116 | Name of 100 characters at 375 px; invalid values in the address |
| FEAT-06–FEAT-09 | Backlog criteria | Buy with two tabs open; focus returns after every dialog |

### Priority 4: interface, images, brand

| Item | Criteria | Method |
| --- | --- | --- |
| UI-01a–UI-10 | `ui-direction.md` section 4 | Contrast measured from computed styles, not by eye. Before and after images at the same size |
| UI-08 | Backlog criteria | Measure `scrollWidth` of the document and of `#main-content`; finish one study session at 375 px |
| UI-05a | Backlog criteria | Reduced motion on; one full session |
| IMG-01–IMG-04 | `image-style.md` section 6 | Every trial image; 30 random word images later. Generated images are never used as test evidence |
| BRAND-01–BRAND-04 | Backlog criteria | 16 px favicon, both themes, manifest icon sizes, share image size |

### Learning content

| Item | Method | Pass when |
| --- | --- | --- |
| SEED-03, 04, 06, 07 | Count words, folders, topics, exercises; measure missing fields; find duplicates; check that files exist | Backlog criteria and AC-70–74 |
| SEED-10 | 200 random words per batch with a recorded random seed. Check meaning, part of speech, topic, IPA, CEFR, examples and audio against an independent source | At most 3% of words have an error. Otherwise the whole batch goes back |

The reviewer is not the author. Passing this check does not change the "not reviewed by a person" label.

## Gates

| Gate | Condition |
| --- | --- |
| Close an item | All criteria pass, checks for the commit pass, breakage pass recorded, no open Blocking or Heavy bug on it |
| Close a bug | Old behaviour reproduced or evidenced, gone on the new commit, a test guards it |
| GATE-02 | The six points of the definition of done in `backlog.md`, measured on a clean checkout with a new database |
