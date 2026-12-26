# Lumen completion backlog

Code baseline: root `54168d1`, backend `0cebe0b`, frontend `e417bc4`.
Current state (2026-12-25): root `9f6eee9`, backend `181eb07`, frontend `86ea2c4`. Active roles (BA, BE, FE, DATA, QA) migrated from Claude to Antigravity per owner directive 2026-12-25.
BA decisions are in `decisions.md`.

**Order since 2026-12-24, after the owner widened the scope:**

1. RBAC (`RBAC-*`) and the memory algorithm (`MEM-*`), in "Permissions and memory" under P1.
2. The Content part of the admin app (`ADMIN-01`, `ADMIN-02`, section "Admin app"), to review the seed data.
3. The other admin parts and the learner experience (`EXP-*`).

Bug fixes, seed data, interface work and the P2 items already under way continue in parallel.

**Replaced, do not build:** the wrong-answer counter column of BUG-05; the old version of ENG-FE-01 (merged into MEM-05); any further change to the current level formula and due times. ENG-BE-01 stays as the baseline for converting progress and going back.

Status: `ready` (can start now), `waiting` (waits for the item in the dependency column), `outline` (not enough detail to assign), `in progress`, `waiting for QA` (committed, not confirmed by QA), `done` (confirmed by QA).
An item in `waiting for QA` is enough for its dependents to start. If QA finds a bug, it follows the table in "Bugs reported by QA".

Paths: `WEB/` = `frontend/apps/web/src/`, `API/` = `frontend/packages/shared-api/src/`, `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`.

## Definition of done

Lumen is complete when all of the following are true, measured on a clean checkout with a local Postgres:

1. Following the README from start to end installs, migrates, builds and opens both FE and BE, with no step outside the documentation.
2. Lint, format, typecheck and all FE and BE tests pass; no test is skipped or loosened. Starting point in the project records: FE 168 tests, BE 67 tests.
3. Every item from P0 to P3, including `MEM-*`, `RBAC-*`, `ADMIN-*` and `EXP-*`, except `SEED-11` and the images beyond 300 words in `IMG-03`, is `done`, and QA has confirmed each AC, including error and no-permission cases.
4. The seed data meets every AC from `SEED-03` to `SEED-08`, and the sample check in `SEED-10` passes (`D-96`); running the seed again creates no duplicates and does not change user data. `SEED-11` does not block this gate.
5. The main flows run from start to end in the browser at 375 px and 1440 px, in Vietnamese and English, with no new console or server errors:
   - Learner: sign up, get started, choose a goal, learn new words, review on time, see progress, get reminded, dictation, manage folders, profile, export and delete personal data.
   - Admin: each of the roles Admin, CS, Content and Marketing completes its own work and is blocked from what it has no permission for, also when calling the API directly.
6. No fake data and no unrecorded TODO remain. Every Blocker, Major and Medium bug is closed; remaining Minor bugs are listed. Anything stuck is stated clearly, and the project is not reported as complete until then.
7. The review schedule matches the original `ts-fsrs` library step by step; converting old progress loses nothing and going back has been tried; the midnight and time zone change checks pass.
8. Every endpoint declares its permission; nobody can raise their own permissions or remove the last administrator; every admin write is logged.
9. There is a guide for learners and one for each admin role.

## Current state against the documents

| Feature in README/documents | State |
| --- | --- |
| Sign-in by OTP and Google, sessions | Present. Saving the profile is broken |
| Word library, folders, quick search | Present. No interface to edit a folder or remove a word; private folders are exposed |
| Learning and reviewing with SRS | Present, with home-made level rules. FSRS will replace them (`MEM-*`) |
| Admin app, fine-grained permissions | Missing. Only the roles `USER` and `ADMIN` exist |
| Streak, daily goal, activity heatmap | Present. Reviewing many cards can lose XP; the heatmap query uses a wrong column name |
| Leaderboard, badges, recent activity | API exists, no interface |
| Buying streak freezes | API exists, no interface, no maximum enforced |
| Daily Dictation | Basic API exists, FE was removed (`bfb964f`), no page |
| Synonyms, antonyms | Present. No migration for the word relations table |
| Seed data | Unfinished. The main seed wipes existing data; many CEFR levels, topics, phonetics and examples are wrong |

## P0. A foundation that runs

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| BASE-01 | Set up the local environment and record the baseline | QA | None | No code changes | done (`ca8fa59`) |
| BASE-02 | Enough migrations to build an empty DB | BE | Local Postgres from BASE-01 | `backend/migrations`, `BE/shared/infrastructure/database`, `backend/package.json` | done (`1d0a064`) |
| BASE-03 | README, ports and environment variables match the code | BE | BASE-02 | `README.md`, `backend/README.md`, `backend/.env.example`, `frontend/README.md`, `frontend/apps/web/README.md`, `frontend/apps/web/.env.example`, `documents/srs-specification.md`, `backend/Dockerfile`, `backend/package.json`, `validation.schema.ts` | in progress · BE 2 / FE 1 (backend `2014aea` on `lumen-be2`, frontend READMEs `1ca8783` on `lumen-complete`; root `README.md` / `documents/srs-specification.md` check remains) |
| BASE-04 | Clean lint and format | BE, FE | None | BE: `learning-profile.aggregate.ts`, `seed-word-relations.ts`; FE: the 5 files Prettier reports | done (BE `bbf2b5c`, FE `5d579bf`) |

**BASE-01**
- When running the README commands exactly on a local machine, then every failing step is recorded with its command and message.
- When the baseline is recorded, then it has real results of lint, typecheck, test and build for both FE and BE.

**BASE-02**
- When running `pnpm db:migrate` on an empty Postgres, then every table the entities need exists, including `vocab_topics`, `vocab_word_relations`, the daily goal history table, and the `pg_trgm` extension.
- When running it a second time, then no file runs again and nothing changes.
- When a file fails, then that file's changes are rolled back, the command stops with a non-zero exit code, and earlier files stay recorded as run.
- When a file that has run is edited, then the command stops and names the file.
- When the DB has tables but no migration table, then the command stops, changes nothing and explains two ways: rebuild the local DB, or use `--baseline` to mark `0000` as run.
- When comparing the new DB with the entities, then there is no difference.
- When starting the app with any `NODE_ENV`, then the app does not alter tables by itself.
- When searching for an approximate word on the new DB, then there are results and no SQL error.
- When running `pnpm run db:up`, then Postgres and Redis in docker-compose start.
- No new library is added.

**BASE-03**
- When reading the README, then the sign-in part correctly says that tokens are returned in the body and sent in the Bearer header, and no longer says the server sets cookies.
- When reading the README, then the `pnpm db:migrate` step comes before the start step, with a note to run it again after each new migration and how to handle an old local DB.
- When copying the sample env files and following the README, then FE on port 3000 can call BE on port 8080.
- When reading the README, then the review algorithm part says FSRS through `ts-fsrs`; Billing, Grammar, Reading, TOEIC, Quiz, `middleware.ts` and the removed CI are no longer described as if they existed; the Swagger path is `/api/docs`.
- When building the image from `backend/Dockerfile`, then the image contains the `migrations` folder, and migrations run on an empty DB with one command written in the README and nothing more to install. Copying the folder is not enough: `db:migrate` uses `ts-node`, which `pnpm prune --prod` removes, so the image must run the compiled version in `dist`.
- When the container starts, then it does not run migrations by itself.
- When building the image, then both stages use Node 24, and `package.json` has `engines.node` set to `>=24`. `ts-fsrs` 6.0.1 requires Node 24 or later; the Dockerfile uses Node 20 today.
- When `PORT` is not set, then the app runs on 8080; the default in `validation.schema.ts` (3000 today) and `EXPOSE` in the Dockerfile are both 8080.
- When following the README from a clean checkout, then there is a step to build `shared-api` and a step to create the web environment file before running or checking FE.
- When following the README without a Resend account, then local sign-in still works as in AC-126.

**BASE-04**
- When running lint and the format check, then there are no errors. No rule is turned off.

## P1. Seed data and bug fixes

Seed data and bug fixes run in parallel.

### Seed data

Sources, measurements and validation rules: Research's report `lumen-seed-and-style.md`, called "the report". Related decisions: `D-18`, `D-19`, `D-29` to `D-36`.

> **Nobody runs `pnpm seed`, `seed:ngsl` or `seed:enrich` of the current version, not even locally, until SEED-01 is done.** `seed` deletes users and progress and only then fails; `seed:ngsl` can delete system folders together with progress.

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| SEED-01 | Remove the dangerous parts of the old seed and the API key | DATA | None | `BE/seed.ts`, `BE/scripts/`, `BE/shared/infrastructure/enrichment`, `backend/package.json`, `backend/.env.example` | done (`70d5686`) |
| SEED-02 | New columns for definitions, examples and sources | BE | BASE-02, FIX-BE-03 | `backend/migrations`, `CTX/vocabulary` | done (`ac7116b`) |
| SEED-03 | Data set of 5,693 words, without Vietnamese | DATA | SEED-01 | `BE/seed/`, `BE/scripts/` | waiting for QA (`25d50f1`, manifest v1.0.0: 5,693 words, 14 suites / 108 tests passed) |
| SEED-04 | Vietnamese meanings and translated example sentences | DATA | SEED-03 | `BE/seed/` | waiting for QA (`25d50f1`, manifest v1.0.0: 10,474 definitions, 11,033 Tatoeba examples) |
| SEED-05 | Load the data set into the DB, safe to run again | DATA | SEED-02, SEED-03, FEAT-09, SEED-12-BE | `BE/seed.ts`, `BE/seed/`, `CTX/vocabulary/infrastructure/seed` | ready |
| SEED-06 | US and UK audio | DATA | SEED-03 | `BE/seed/`, `BE/scripts/` | in progress (`25d50f1`, root `40a5fd4`: 100-word + heteronym trial complete — 215 playable MP3s, ~56.7 MiB / ~5.7h estimate, `README.md` committed; `check_audio.py` CPU `ConvInteger(10)` fix and full batch pending) |
| SEED-07 | 30 dictation lessons | DATA | SEED-01 and SEED-06 (voice trial) to write them; FEAT-02 to load them | `BE/seed/`, `frontend/apps/web/public/audio/dictation` | ready |
| SEED-08 | Valid badges and demo data | DATA | SEED-05, FEAT-04 | `BE/seed/` | waiting (waits for SEED-05) |
| SEED-09 | "Data sources" page and credit on each word | FE | SEED-02, SEED-03 | `WEB/app`, `WEB/features/settings`, `WEB/features/vocabulary`, `WEB/services`, `WEB/shared` | ready · FE 2 |
| SEED-10 | Independent sample check | QA | SEED-04, SEED-06 | QA report | waiting (SEED-04 and SEED-12-DATA ready; SEED-06 trial ready, full batch pending) |
| SEED-11 | Extend to about 10,000 words | DATA | SEED-10 passes | `BE/seed/` | waiting |
| SEED-12-DATA | Own pronunciation for meanings that sound different, about 50 words (`D-95`) | DATA | SEED-03 | `BE/seed/` | waiting for QA (`25d50f1`, manifest v1.0.0: 110 sense pronunciations across 80 heteronyms) |
| SEED-12-BE | Migration `0019`, word and study APIs | BE | SEED-02 | `backend/migrations`, `CTX/vocabulary` | done (QA, `b1fdb89`); AC-558 is checked with SEED-05 |
| SEED-12-FE | Pronunciation beside the meaning | FE | SEED-12-BE | `WEB/features/vocabulary`, `WEB/features/study`, `WEB/services`, `WEB/shared/hooks` | waiting for QA (`7873446` on `lumen-fe2`) |

**SEED-01**
- When `NODE_ENV=production`, then every seed command stops before connecting to the DB.
- When running `seed` without flags, then no record is deleted. Deleting data is a separate command that runs only locally and needs a confirmation flag.
- When searching the code, then no hard-coded Pixabay API key remains; the key is read from an environment variable, and `.env.example` has only the variable name. The key value is never printed to logs, reports or documents.
- When searching the code, then no call remains to gstatic audio, Google `gtx`/`clients5`, MyMemory, Oxford or TFLAT data; the commands `seed:enrich` and `seed:toeic` are removed.

**SEED-02**
- When running the migration, then all columns in "Storage columns" of `api-contract.md` exist.
- When adding `Apple` while `apple` exists, then it is refused.
- When the DB holds two words that differ only by case, then the migration stops and names them, and deletes nothing.
- When calling the word APIs, including `/due`, then definitions and examples follow `orderIndex` and have the new fields in `api-contract.md`.
- When an example has no source, then `attribution` is `null`.
- When calling `/due` with `limit=500`, then the number of DB queries does not grow with the number of cards.

**SEED-03**
- When building the data set twice from the same locked sources, then the two output files are identical.
- When a download fails, a checksum is wrong or the row count differs by more than 2%, then the command stops and uses no fallback list.
- When counting the result, then all 6 NGSL sets and 5,693 words are there; the NDL set is loaded from the real CSV; `a`, `I`, `café`, `résumé` and `ice cream` are spelled correctly if the source has them.
- When a word is in CEFR-J or Octanove, then its level matches the source. When it is not, then the level is empty, or is an estimate with `sources.cefrLevel.estimated = true`. Levels are not estimated from the rank within each list as before.
- When a word matches no topic, then it is in "Common words". Topics are not assigned by hash.
- When British IPA is missing, then it is left empty, not copied from American. The stress mark stands before the stressed syllable.
- When viewing a word, then it has 1–3 definitions, each with a part of speech; synonyms and antonyms belong to the right definition.
- When viewing any field, then its source and licence can be traced.

**SEED-04**
- When checking the whole set, then each Vietnamese meaning is not empty, is not the same as the English or the word itself, and has at most 60 characters.
- When a meaning or translation was written by AI, then `translationStatus` is `AI_UNREVIEWED`. Only a review by a real person may change it to `HUMAN_REVIEWED`.
- When checking sources, then there is no FVDP or Vietnamese Wiktionary data.
- When counting examples, then each word has 2 sentences of 4–14 words that contain the word or a form of it, with a translation, no duplicates and no template sentences. A word without enough real sentences goes into the missing list; nothing is made up to fill the number.
- When a sentence comes from Tatoeba, then it has the sentence id and author name; sentences without a clear author are dropped.

**SEED-05**
- When loading, then words are found by `lower(term)`, definitions by word and `sourceRef`, and flashcards by folder and word; never by position or generated id.
- When loading again, then word `id`s do not change and no word is deleted, because the memory state hangs on the word and is deleted with it. Seed does not read or write any progress or review log table (list in "Seed data" of `spec-memory.md`).
- When loading twice in a row on a DB with users, progress and private folders, then the row counts, `id`s and content of users, progress and flashcards do not change between the two runs.
- When a flashcard has progress but its word is no longer in the new set, then the flashcard and progress are kept.
- When an old word with broken characters is corrected, then its `id` is kept.
- When an `ADMIN` has edited a word's level, IPA or audio since the last load, then loading again does not overwrite it. It is recognised by: `sources` is not `null` and the field has a value but no source key (`D-59`).
- When it fails partway, then the DB returns to the state before loading.
- When using `--dry-run`, then it prints how many records would be added, changed and kept, and writes nothing.
- When loading, then there is no network call; the version and checksum are recorded in `vocab_seed_versions`.
- When running on a newly migrated DB, then loading finishes without errors.
- When loading, folders and topics have fixed ids that never change between versions of the data.
- Seed rules for admin edits, reviews and deletions: ADM-DATA-01 (AC-300 to AC-302, AC-192, AC-193). They need `vocab_seed_exclusions` and `reviewReason` from migration `0011`.

**SEED-06**
- When the first 100 words have been listened to, then there is a size estimate for the whole set and an opinion on the British voice before generating more.
- When a word has an audio URL, then the file exists, is not empty and plays. When there is no file yet, then the URL is empty and the interface uses the browser's voice as today.
- When building from a clean checkout, then the documentation gives every command needed to recreate the audio. No file is uploaded to an outside service.
- AC-552: When making audio for a word of SEED-12, then each pronunciation and accent has its own file, made from the stored IPA and not from the spelling. Definitions that sound the same share a file. Without IPA for an accent there is no file. Words outside SEED-12 need not wait.

**SEED-07:** AC-70 to AC-74 in `spec-dictation.md`; file structure in the "Dictation" part of `api-contract.md`. Remove the 12 Unsplash image URLs in `material-data.ts`; dictation lessons need no images.

**SEED-08**
- When viewing badges in Vietnamese, then names and descriptions are in Vietnamese.
- When comparing with the enum and the unlock conditions, then no badge is impossible to earn and no code is unknown.
- When viewing demo data, then activities have only the types `flashcard_reviewed` and `dictation_completed`, and `totalXpEarned` equals the sum of their XP.

**SEED-09**
- The page is `/data-sources`. It opens without signing in, in both languages, and is linked from Settings, the terms and the privacy page. Its text is in `content/data-sources.*.md`; `content/README.md` explains the format.
- When opening the page from Settings, then it shows the name, licence, link and required citation of every source in the data set, in both languages.
- When opening a word with `AI_UNREVIEWED` content, then a small line says the translation was written by AI and not yet reviewed by a person. Tatoeba examples show the author of the original, the author of the translation and the licence.
- When a CEFR level is an estimate, then `~` appears before the level everywhere a CEFR label is shown.

**SEED-10**
- When checking a sample, then the checker is not the author, takes 200 random words per batch, and looks at meaning, part of speech, topic, IPA, examples and audio.
- AC-553: When a sample of 200 words has more than 2 words with a severe error, or more than 20 words with only minor errors, then the whole batch goes back, is fixed, and a new sample is taken with another seed. Severe and minor are defined in `D-96`. The 400 words of `content-review.md` are left out of every sample.
- AC-554: When an error is a repeated one as defined in `D-96`, then it is fixed in the whole set, even if the batch is within both limits. The search is run again and finds only words on a list of checked exceptions.
- AC-555: When checking SEED-12, then every word in it is checked, outside the sample, for IPA and audio of each definition. One wrong word sends the list back.
- When reporting, then the report gives the seed, the words read, both counts and each error with its fix.
- This result does not change the "not reviewed by a person" label.

**SEED-11**
- When the extension is done, then there are about 10,000 words and every AC of SEED-03 to SEED-06 is met again.

**SEED-12.** Fields in "Own pronunciation of a definition" of `api-contract.md`. The six words whose first meaning is wrong today (`use`, `close`, `lead`, `read`, `live`, `abuse`) are corrected in SEED-03 and do not wait for this item.
- AC-556 (DATA): When building the set, then every word listed under "Right for the first sense, wrong for a later one" in `content-review.md` either has its own pronunciation on each definition that sounds different, or is on a list with the reason why not. Each IPA names its source; none is written from memory. A definition that sounds like the word has none.
- AC-557 (BE): When running the migration on existing data, then no word, definition or learning state changes. The word list, word detail, folder words, `/due` and study queue all return `definitions[].pronunciation`, as an object or `null`.
- AC-558 (BE, DATA): When an `ADMIN` has changed or removed the pronunciation of a definition, then loading the seed again does not bring the old one back. When the first definition is given its own pronunciation, then the answer is 400 on that field and nothing is saved.
- AC-559 (FE): When viewing `object`, then the word shows the noun's IPA and audio, and the verb meaning shows its own beside it, in word detail and on the study card. Meanings without their own show nothing extra.
- AC-560 (FE): When a word has any definition with its own pronunciation, then the browser voice never reads it. An accent without a file has no speaker button; if a file fails to load, the button says so and nothing is read. This is the exception to AC-542.

### FE/BE fixes

Full AC in `spec.md`; contract in `api-contract.md`.

| Id | Work | Role | AC | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- | --- |
| FIX-BE-01 | Profile: remove values with `null`, return `phone`, limits | BE | 02–03, 05–06, 36 | None | `CTX/iam` | done (`cb5ac08`) |
| FIX-BE-02 | Adding cards and editing shared words with the right permission | BE | 20–22, 30, 32, 34–35, 37 | None | `CTX/vocabulary/application/commands`, `CTX/vocabulary/presentation` | done (`d1011b3`) |
| FIX-BE-03 | Do not expose private folders; cap `limit` | BE | 23–25, 30–31, 33 | FIX-BE-02 | `CTX/vocabulary`, `BE/shared/presentation/dtos` | done (`a488366`) |
| FIX-BE-04 | `createdBy`, `updatedBy`; remove duplicate paths | BE | 26–29 | FIX-BE-02 | `BE/shared`, `CTX/vocabulary/presentation` | done (`d19f5c4`); AC-28 has only a unit test, QA checks it on the DB when SEED-05 runs |
| FIX-FE-01 | Saving the profile | FE | 01–07 | FIX-BE-01 to check the whole flow | `WEB/services/auth`, `WEB/features/settings`, `WEB/features/auth/hooks` | waiting for QA (`ec6b473`): AC-01 to AC-07 passed in English, light, 1440 px |
| FIX-FE-02 | Reset, mark and refresh when reviewing | FE | 08–13 | None | `WEB/services/study`, `WEB/services/vocabulary`, `WEB/features/study/hooks`, `word-detail-sheet.tsx` | waiting for QA (`3fd9de2`): AC-08, AC-10, AC-11 passed in English, light, 1440 px; AC-09, AC-12, AC-13 not checked |
| FIX-FE-03 | Deleting a folder | FE | 14–16 | FIX-FE-02 (shared cache keys) | `WEB/features/vocabulary` | waiting for QA (`91b2de0`): AC-15, AC-16 passed in English, light, 1440 px; AC-14 reworded (`D-90`) |
| FIX-FE-04 | Retry rules; remove unused endpoints | FE | 17–19, 29 | None | `API/`, `WEB/shared/components/providers`, `WEB/shared/constants` | waiting for QA (`336cb12`): AC-17 passed in English, light, 1440 px |

### Learning core fixes

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| ENG-BE-01 | SRS follows `documents/srs-specification.md` | BE | FIX-BE-03 | `CTX/vocabulary` | waiting for QA (`2bdd07e`) |
| ENG-BE-02 | No lost XP; activity heatmap; maximum | BE | BASE-02 | `CTX/progress`, `batch-review-flashcards.handler.ts` | done (`3c0a0cd`) |
| ENG-FE-01 | No lost study results when the network drops | FE | FIX-FE-02 | `WEB/features/study` | replaced by MEM-05 |
| ENG-BE-03 | Close the remaining holes | BE | FIX-BE-03 | `CTX/iam`, `CTX/notification`, `CTX/vocabulary` | done (QA, `60f266d`); one ESLint error left in `email-otp-login.spec.ts` · BE 2 |
| ENG-BE-04 | `backend/.gitattributes`, so files have LF on every machine | BE | None | `backend/.gitattributes`, line endings only | done (QA, `a517134`) |

**ENG-BE-01**
- When a new word was correct 1–5 times and the learner left, then the next "Learn new words" still has that word, with the steps already reached.
- When a word is reset, then it appears again as a new word.
- When a level 1–5 word is answered correctly before it is due, then level, score and due time do not change.
- When it is answered correctly on time but not yet often enough to level up, then the next due time is now plus the interval of that level.
- When answered wrong, then the score always drops and the word returns after 4 hours, even before it was due.
- When marked "Known" or "Temporary memory", then the number of reviews at the current level returns to 0.
- When `nextReviewAt` has passed, then every API counts the word as due.
- When counting learned words, then only words from level 1 count.

**ENG-BE-02**
- When 20 cards are sent in one batch, then the XP equals the total of sending each card alone; two batches sent at the same time lose no XP either.
- When a new user sends the first batch, then exactly one learning profile is created.
- When a word is reset, then no XP is given.
- When there is activity in a day, then the heatmap shows exactly that day; query errors are not swallowed.
- When the user already has 5 freezes, then buying another returns 400 and takes no XP.

**ENG-FE-01** (now checked in MEM-05)
- When sending the results at the end of a session fails, then the results are kept and there is a button to send again; after sending again successfully, nothing is recorded twice.

**ENG-BE-04**
- When cloning the backend on Windows with `core.autocrlf=true`, then `pnpm format:check` and `email.service.spec.ts` pass without any other step.
- When comparing the commit with the one before it, ignoring line endings, then only `.gitattributes` (`* text=auto eol=lf`, as in the frontend) differs. `README.md` and `.env.example` get LF; images and other binary files stay identical byte for byte.
- The commit is made alone, when Lead says both backend worktrees have nothing uncommitted. Existing worktrees keep CRLF files until these are checked out again; each owner does that in a clean worktree.

**ENG-BE-03**
Split in two so that the two BE developers do not touch the same files.

ENG-BE-03a, `CTX/iam` and `CTX/notification`:
- When a `USER` calls `POST /notifications/debug`, then the answer is 403.
- When marking as read with an id that is not a uuid, then the answer is 400 `VALIDATION_ERROR`.
- When creating an OTP code, then a secure random generator is used.
- When the code is entered wrong 5 times, then it stops working even if the attempts come from several IPs or at the same moment; the right code on the 6th attempt is still refused. Sending a new code starts the count again.

ENG-BE-03b, `CTX/vocabulary`:
- When `sortBy` is not in the allowed list, then the answer is 400.

### Permissions and memory

Specs: `spec-memory.md` (BA), `spec-rbac.md` (BA-2). Done before any new feature. The admin app is in "Admin app" below.

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| MEM-01 | Add `ts-fsrs`, state and log tables, the scheduler class, and the comparison with the original library | BE | None | `CTX/vocabulary/domain`, `CTX/vocabulary/infrastructure/entities`, `backend/migrations`, `backend/package.json` | done (QA, `b1fdb89`); AC-147 is checked with BASE-03 |
| MEM-02 | APIs for the study queue, recording reviews, undo, reset and daily limits; replace every query on the old levels | BE | MEM-01, MEM-04, FEAT-09 | `CTX/vocabulary` | waiting for QA · BE 1 (`d89957f` merged into `lumen-complete`; unit tests, tsc, build, lint passed; Postgres e2e/int suites wait for local Docker/Postgres) |
| MEM-03 | Command to convert old progress and command to go back | BE | MEM-01 | `CTX/vocabulary`, `BE/scripts` | done (QA, `a517134`) |
| MEM-04 | User time zone; study day, streak and heatmap follow it | BE | FEAT-04, RBAC-BE-02 (both change `iam_users`) | `CTX/iam`, `CTX/progress`, `BE/shared/utils`, `backend/migrations` | waiting for QA (AC-174, AC-176, AC-178 passed on `a517134`, AC-177 on FE `356b7ea`; 3-timezone backend tests for AC-173, AC-175, AC-511 and AC-539 to AC-541 committed at `a7f5ca3` on `lumen-be2`) |
| MEM-05 | Study session with ratings, sending again after a lost connection, undo, daily limit and time zone settings, sending the device time zone (AC-177); remove level calculation from FE | UI, FE | MEM-02 | `WEB/features/study`, `WEB/services/study`, `WEB/features/vocabulary`, `WEB/features/settings` | ready · FE 2 |
| MEM-06 | Independent check of the algorithm, conversion, midnight and time zones | QA | MEM-02, MEM-03 | QA report | waiting |
| RBAC-01 | Spec for permissions, roles and the audit log | BA-2 | None | `spec-rbac.md` | done (`0217859`) |
| RBAC-BE-01 | Check that Google tokens were issued to Lumen, and the token type | BE | None | `google-auth.service.ts`, `google-login.handler.ts`, `jwt.strategy.ts` | done (QA, `60f266d`; Google was simulated, a real Google sign-in is not checked) |
| RBAC-BE-02 | Role and permission tables, permission check on every endpoint, `GET /iam/me/access`, command to grant the first admin | BE | RBAC-BE-01 | `backend/migrations`, `CTX/iam`, `BE/shared`, `app.module.ts`, every controller, `BE/scripts`, `BE/seed` | done (QA, `92a3990`) |
| RBAC-BE-03 | Audit log, connected to the three word APIs | BE | RBAC-BE-02 | `CTX/iam`, `BE/shared`, `CTX/vocabulary` | done (QA, `a517134`), except wrong page sizes (BUG-36) |
| RBAC-BE-04 | APIs for roles and role assignments | BE | RBAC-BE-03 | `CTX/iam` | AC-230 to AC-234 and AC-236 to AC-241 passed (QA, `a517134`); done when BUG-35 is fixed (AC-235) |
| RBAC-FE-01 | Remove `role` from the web app; message for a locked account | FE | RBAC-BE-02 | `WEB/services/auth`, `profile-card.tsx` | done (QA, `356b7ea`) |

AC per item:

| Item | AC |
| --- | --- |
| MEM-01 | AC-141 to AC-147 |
| MEM-02 | AC-148 to AC-172, AC-185 (`D-180`), AC-194, AC-512, AC-534 to AC-538, AC-122, AC-123; the backend part of AC-195, AC-197 and AC-198 |
| MEM-03 | AC-179 to AC-184, AC-577 to AC-579 (BUG-25) |
| MEM-04 | AC-173 to AC-176, AC-178, AC-511, AC-539 to AC-541 |
| MEM-05 | AC-177, AC-186 to AC-191, AC-195 to AC-198, AC-543, AC-544, AC-124; screens in `study-ui.md` |
| MEM-06 | All of the above, following "How QA checks the algorithm" |
| RBAC-BE-01 to RBAC-FE-01 | AC-200 to AC-246 in `spec-rbac.md` |

MEM-04 lets the progress context record an activity on a given past day, with the streak rule for late days. MEM-02 decides which reviews count (72 hours) and passes their time and day.

AC-177 is the first commit of MEM-05 (FE 2). It needs only MEM-04, so it may be merged before the rest: until then every account stays on `Asia/Ho_Chi_Minh`. It changes `use-auth-updater.ts` and `services/auth`.

The rest of MEM-05 is merged at the same time as MEM-02, because the old APIs are removed without aliases. MEM-02 adds endpoints, so it must declare permissions as in `spec-rbac.md` if RBAC-BE-02 was merged first.

### Admin app

Spec: `spec-admin.md` (work, APIs, tables, AC). Screens: `admin-ui.md` and `admin-mockup/`; the spec wins where they differ. Three groups, used by other items as dependencies:

- `ADMIN-01` shell = ADM-FE-01 to 03
- `ADMIN-02` Content = ADM-BE-01, 02, 03, 05, 07, ADM-DATA-01, ADM-FE-04 to 07 and 10
- `ADMIN-03` the rest = ADM-BE-04, 06, 08, 09, ADM-FE-08, 09, 11 to 13, ADM-DOC-01

| Id | Work | Role | Depends on | Folders | AC | Status |
| --- | --- | --- | --- | --- | --- | --- |
| ADM-UI-01 | Mockups: shell, table, states, word editor, review queue, folders, media | UI | None | `admin-mockup/` | | in progress |
| ADM-UI-02 | Mockups: users, marketing, overview, settings, import | UI | ADM-UI-01 | `admin-mockup/` | | waiting |
| ADM-BE-01 | Migration `0011`; shared list, selection and version check; words API; remove the three old word write APIs | BE | RBAC-BE-03, FEAT-02 (`0011` changes its tables), FEAT-09, MEM-02 | `CTX/vocabulary`, `BE/shared`, `backend/migrations` | 260–286, 192 | waiting for QA · BE 1 (`70612cb`, `2b41683`; unit tests, tsc, build, lint passed; Postgres e2e/int suites wait for local Docker/Postgres) |
| ADM-BE-02 | Review API, with `pronunciation` of each definition; hide rejected text from learners; content summary | BE | ADM-BE-01 | `CTX/vocabulary` | 287–291, 294 | waiting for QA · BE 1 (`7c6f3ed` / `5b848a3`: unit/tsc/lint/format/build passed in `974d58a`; DB int/e2e waits for local Postgres) |
| ADM-BE-03 | Folders and topics API; record what the seed must not restore | BE | ADM-BE-01 | `CTX/vocabulary` | 295–299 | waiting for QA · BE 1 (`9a11a10` / `5b848a3`: unit/tsc/lint/format/build passed in `974d58a`; DB int/e2e waits for local Postgres) |
| ADM-BE-04 | Import and export of words; an unknown synonym or antonym makes its row invalid | BE | ADM-BE-01, ADM-BE-05 | `CTX/vocabulary` | 344–352, 364 | waiting for QA · BE 1 (`5b848a3`: unit/tsc/lint/format/build passed in `974d58a`; DB int/e2e waits for local Postgres) |
| ADM-BE-05 | Media API and storage, `local` provider for development | BE | Migration `0011`, RBAC-BE-03 | `CTX/media`, `BE/shared/infrastructure/storage`, `main.ts` | 303–306, 308–310 | waiting for QA (`8d7471d` / `2b41683`: unit/static/code checks passed, AC-306 clarified in `D-188`; DB e2e/int suites wait for local Postgres). AC-307 and AC-360 are in ADM-FE-07 |
| ADM-BE-06 | Users API (`memoryLevels` as in `GET /words/overview`), lock, sign out everywhere | BE | RBAC-BE-04, EXP-04-BE, MEM-02 | `CTX/iam`, `CTX/progress` | 313–322, 573 for removing a picture | waiting for QA · BE 2 (`22edf6d` on `lumen-be2`, root `6000fca`) |
| ADM-BE-07 | Dictation lessons admin API | BE | FEAT-02, ADM-BE-01 | `CTX/material` | 311–312 | waiting for QA · BE 2 (`ebeb027`, `8dd3712` on `lumen-be2`, root `13c71c9` on `be2`) |
| ADM-BE-08 | Migration `0012`; banners count as a use of a file; campaigns, banners, scheduled notifications | BE | ADM-BE-05, ADM-BE-06 | `CTX/marketing`, `CTX/notification` | 327–337 | waiting for QA · BE 2 (`8b55bc2` on `lumen-be2`, root `6000fca`) |
| ADM-BE-09 | Migration `0013`; settings (a notice in both languages or neither), learner numbers (totals of 1 to 4 people are hidden too) | BE | MEM-02, RBAC-BE-03 | `CTX/setting`, `CTX/iam`, `CTX/progress` | 338–343 | waiting for QA · BE 2 (`6b8b7a7` on `lumen-be2`, root `6000fca`) |
| ADM-DATA-01 | Seed rules that respect admin edits, reviews and deletions | DATA | ADM-BE-01; done with SEED-05 | `BE/seed/`, `CTX/vocabulary/infrastructure/seed` | 300–302, 192, 193 | waiting for QA (`b97a304` / `2b41683`: unit/static/code checks passed; DB int suite waits for local Postgres and SEED-05) |
| ADM-FE-01 | Move shared frontend code into packages | FE | BUG-18; agree a time with FE 1 | `frontend/packages`, `WEB/services/core`, imports in `WEB/` | 250–259, for all of ADM-FE-01 and 02 | done (QA, `356b7ea`: the web app works as before) |
| ADM-FE-02 | App shell, sign-in, menu by permission, CI | FE | ADM-FE-01, RBAC-BE-02 | `frontend/apps/admin`, root `package.json`, `ci.yml` | 250–259 | waiting for QA (`84bd80a` on `lumen-fe2`, root `cd69420` on `fe2`) |
| ADM-FE-03 | Data table, filters, bulk bar, conflict and confirm dialogs | FE | ADM-FE-02, ADM-UI-01 | `ADM/shared` | 260–274 | waiting for QA · FE 2 (`2d816d4` on `lumen-fe2`, root `3d02e43` on `fe2`) |
| ADM-FE-04 | Words and word editor | FE | ADM-FE-03, ADM-BE-01 | `ADM/features/vocabulary` | 275–286, 358, 359 | in progress · FE 2 (`80d8408`: reopened by Blocker BUG-44 + Minor BUG-43) |
| ADM-FE-05 | Review queue | FE | ADM-FE-03, ADM-BE-02 | `ADM/features/review` | 287–293 | in progress · FE 2 |
| ADM-FE-06 | Folders and topics | FE | ADM-FE-03, ADM-BE-03 | `ADM/features/folder` | 295–299 | in progress · FE 2 |
| ADM-FE-07 | Media library and file picker | FE | ADM-FE-03, ADM-BE-05 | `ADM/features/media` | 303–310, 360 | in progress · FE 2 (`a236587`: blocked by Blocker BUG-44, Major BUG-41, Medium BUG-42) |
| ADM-FE-08 | Roles, staff, audit log | FE | ADM-FE-03, RBAC-BE-04 | `ADM/features/access` | 323–326, 355, 356, 361 | in progress · FE 2 (`c09f493`: blocked by Blocker BUG-44) |
| ADM-FE-09 | Users | FE | ADM-FE-03, ADM-BE-06 | `ADM/features/user` | 313–322 | ready |
| ADM-FE-10 | Dictation lessons | FE | ADM-FE-03, ADM-BE-07 | `ADM/features/material` | 311–312 | in progress · FE 2 (`01757d7`: blocked by Blocker BUG-44) |
| ADM-FE-11 | Import and export | FE | ADM-FE-04, ADM-BE-04 | `ADM/features/vocabulary-import` | 344–352, 364 | in progress · FE 2 |
| ADM-FE-12 | Marketing screens; banner in the learner app | FE | ADM-FE-07, ADM-BE-08 | `ADM/features/marketing`, `WEB/features/dashboard` | 327–337, 362, 363 | ready |
| ADM-FE-13 | Overview, settings; notice strip and closed registration in the learner app | FE | ADM-BE-09 | `ADM/features/overview`, `ADM/features/setting`, `WEB/` | 338–343 | ready |
| ADM-DOC-01 | One guide per admin role | BA | The screens they describe | `documents/` | 353–354 | waiting |

`ADM/` = `frontend/apps/admin/src/`.

- The admin mockups differ from the spec in 18 places, listed in `admin-review.md`. Read it before each ADM-FE item; where a mockup and `spec-admin.md` differ, the spec wins.
- **Fastest way to review the seed data:** ADM-BE-01 → 02 on one side, ADM-FE-01 → 02 → 03 → 05 on the other, with SEED-05. The review queue does not need the word editor.
- Migration `0011` is its own first commit of ADM-BE-01, so ADM-BE-05 can start. It does not need MEM-02.
- If MEM-02 is late, ship ADM-BE-01 without the delete and impact APIs, and keep the old `DELETE` API until they are in.
- If SEED-05 is ready before ADM-BE-01, load the data first and do ADM-DATA-01 as a second step. Nobody may delete or edit content in the admin app before ADM-DATA-01 is in.
- RBAC-BE-03 also logs the three old word APIs, which ADM-BE-01 removes. Keep that part small.

Two criteria added by BA (`D-89`):

- AC-192: When an admin deletes a definition or example that came from the seed, or rewrites its English, then running the seed again does not bring the old text back and does not add other definitions or examples to that word.
- AC-193: When an admin adds a word that is also in the seed data, then running the seed changes nothing in that word.

### Learner experience

Spec: `spec-experience.md` (flow, APIs, tables, AC). The loop: sign up, get started, choose a goal, study, review on time, see progress, get reminded, manage the profile, export and delete personal data. The table is in priority order; `EXP-03` and `EXP-06` are required before real users.

| Id | Work | Role | Depends on | AC | Status |
| --- | --- | --- | --- | --- | --- |
| EXP-11 | Return to the right page after sign-in; remove the card that falsely says notifications are on | FE | None; same code as BUG-12 | 400–403 | AC-400 to AC-402 passed (QA, `356b7ea`); AC-403 (`0a66607`) to be checked |
| EXP-05-BE | Forecast of reviews for 7 days | BE | MEM-02 | 423–425, 428 | waiting for QA · BE 1 (`8ea10a3` / `5b848a3`: unit/tsc/lint/format/build passed in `974d58a`; DB int/e2e waits for local Postgres) |
| EXP-10 | End of session: what was done, when words return, what to do next | UI, FE | MEM-05, EXP-05-BE | 404–410 | waiting · FE 2 |
| EXP-01-BE | Migration `0014`; level, set in use, suggestions, onboarding, order of new words, account language | BE | MEM-02, SEED-05 | 411–420, 422, 545 | in progress · BE 1 / BE 2 (migration `0014` and `CTX/vocabulary` waiting for QA at `556851c`; `CTX/iam` and `CTX/progress` hooks dispatched to BE 2) |
| EXP-01-FE | Getting started page `/start` | UI, FE | EXP-01-BE, MEM-05, UI-08 | 411–422, 550, 551, 561 | waiting · FE 2 |
| EXP-05-FE | Upcoming reviews and the main review card in the overview | FE | EXP-05-BE, UI-11 | 423, 426, 427 | ready · FE 1 |
| EXP-02-BE | Migration `0017`; reminder settings, job, email, unsubscribe (`D-86`) | BE | MEM-02, MEM-04, BUG-06, migration `0014` | 429–439 | in progress · BE 2 (migration `0014` ready at `556851c`; omit `notifications.path` since `0012` added it) |
| EXP-02-FE | Reminder settings, invitation, unsubscribe page | FE | EXP-02-BE, EXP-10, EXP-11 | 435, 439, 440 | waiting · FE 2 |
| EXP-03-BE | Migration `0015`; export and account deletion (`D-87`) | BE | MEM-02, RBAC-BE-04, BUG-06, BUG-24, ADM-BE-05 (deleting a stored file) | 441–451, 453, 454, 573 | waiting for QA · BE 2 (`2efee55` on `lumen-be2`, root `6000fca`) |
| EXP-03-FE | "Your data"; clearing the device | FE | EXP-03-BE, MEM-05 | 444, 447, 452, 454, 566 | waiting · FE 2 |
| EXP-06 | Terms and privacy, texts in `content/`, draft until the owner approves (`D-88`) | BA, FE | EXP-02, EXP-03, EXP-04 and EXP-07, BE and FE; then every other item marked Spec in `content/privacy-evidence.md`. Terms also FEAT-03 | 473–476, 575, 576 | waiting |
| EXP-04-BE | Migration `0016`; session id in the access token, device APIs | BE | RBAC-BE-02 | 455–463, 574 | done (QA, `a517134`) |
| EXP-04-FE | Device list. One refresh across tabs is done earlier, in BUG-18 | FE | EXP-04-BE | 456, 458, 461, 463 | ready |
| EXP-07-BE | Migration `0018`; reports of wrong words | BE | MEM-02, RBAC-BE-03; ADM-BE-01 for the admin list | 465–470 | waiting for QA · BE 1 (`4811b5e`, `59f9699`) |
| EXP-07-FE | Report form, admin list, contact link (an email address, not tickets: `D-162`) | FE | EXP-07-BE, ADM-FE-04; ADM-BE-09 for the address | 464–472 | waiting · FE 2 |
| EXP-08 | Help for learners. Guides for admin roles: ADM-DOC-01 | BA, FE | MEM-05 and the items it describes | 477–479 | waiting |
| EXP-09 | QA runs the whole loop with new accounts | QA | All above | 480, 481 | waiting |

- EXP-04-BE goes earlier than its place in the table, because ADM-BE-06 needs the session id.
- Several FE items change the settings page. One person does them in turn, each in its own section file.
- MEM-05 builds the session; EXP-10 then replaces only the content of the finished screen.

## P2. Unfinished features

| Id | Work | Source | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- | --- |
| FEAT-01 | Edit a folder, remove a word from a folder | `vocabulary-and-folder-management.md`, `delete-custom-folder-and-empty-state.md` | BE, FE | FIX-FE-03, FIX-BE-03 | `CTX/vocabulary`, `WEB/features/vocabulary`, `WEB/services/vocabulary` | done (QA: BE `60f266d`, FE `356b7ea`) |
| FEAT-02 | Dictation: API | README section 3 | BE | FEAT-04 (both change `CTX/progress`) | `CTX/material`, `CTX/progress`, `BE/shared/domain/events`, `backend/migrations` | done (QA, `a517134`, with a fake storage) |
| FEAT-03 | Dictation: list and exercise | README section 3 | UI, FE | FEAT-02, UI-08 to start; SEED-07 to check fully | `WEB/features/dictation`, `WEB/services/material`, `WEB/app`, `sidebar-nav.tsx` | waiting · FE 2 |
| FEAT-04 | API for ranking by period, badges with progress, activity grouped by day | README section 4 | BE | ENG-BE-02 | `CTX/progress`, `backend/migrations` | done (`41218bf`) |
| FEAT-05 | "Achievements" page: leaderboard, badges, activity | README section 4, `gamification-and-progress-tracking.md` | UI, FE | FEAT-04, UI-08 to start; SEED-08 to check fully | `WEB/features/achievements`, `WEB/services/progress`, `WEB/features/settings`, `WEB/app`, `WEB/shared`, `sidebar-nav.tsx` | waiting · FE 2; includes AC-567 |
| FEAT-06 | Buy streak freezes | `gamification-and-progress-tracking.md` | FE | ENG-BE-02 | `WEB/features/settings`, `WEB/services/progress` | waiting for QA (`c995d9f` on `lumen-fe2`) |
| FEAT-07 | Remaining forms use `useZodForm` | `form-management-and-zod-integration.md` | FE | FIX-FE-01 | `WEB/features/*/components` | waiting · FE 2 |
| FEAT-08 | Correct focus when dialogs open and close | `modal-auto-focus-management.md` | FE | FEAT-01 | `frontend/packages/uikit`, `WEB/features` | waiting |
| FEAT-09 | One source of topics for words and cards | `vocabulary-topic-deduplication-and-enrichment.md` | BE | None; before SEED-05 and MEM-02 | `CTX/vocabulary`, `backend/migrations` | done (QA, `60f266d`); `D-97` |
| FEAT-10 | Check and settle the status of the feature documents | `documents/features/` | BA | The items above | `documents/features` | waiting |

FEAT-02 and FEAT-03 are specified in `spec-dictation.md`; FEAT-04 and FEAT-05 in `spec-progress.md`.

FEAT-04 and FEAT-02 both change how XP is written, so one person does them in turn: BE 2 if there is one, otherwise BE 1 after BUG-04. FEAT-03 and FEAT-05 both change `sidebar-nav.tsx` and are done in turn.

**FEAT-01**
- When the description is cleared and saved, then it is removed. When only the name changes, then the description stays.
- When the name is empty or over 100 characters, or the description over 500, then the error shows under the field in the chosen language; the create and edit forms share the rules.
- When renaming or describing one's own folder, then the new value shows at once and remains after reloading.
- When removing a word, then it leaves the folder, the word count drops by one and the word stays in the shared library.
- When opening a system folder, then there is no edit or remove button.
- When one's own folder is empty, then there is an "Add words" button.

**FEAT-02:** AC-38 to AC-52 in `spec-dictation.md`.

**FEAT-03:** AC-53 to AC-69 in `spec-dictation.md`.

**FEAT-04:** AC-84 to AC-103 in `spec-progress.md`.

**FEAT-05:** AC-104 to AC-116 in `spec-progress.md`.

**FEAT-06**
- When the user has 500 XP and fewer than 5 freezes, then buying works, and XP and the number of freezes update at once.
- When XP is too low or there are already 5 freezes, then the button is disabled with the reason.

**FEAT-07**
- When searching `WEB/features`, then no form calls `useForm` directly; input errors show in the chosen language.

**FEAT-08**
- When a dialog with a field opens, then the cursor is in the first field; when it closes, then focus returns to the button that opened it.

**FEAT-09**
- When a topic is renamed, then the new name shows everywhere; no duplicate topic column remains and no link is lost after the migration.

**FEAT-10**
- When reading a feature document, then its status and checkboxes match the code.

### Illustrations

The owner allows the team to make its own images. Decision: `D-34`.

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| IMG-01 | List the old images, settle the style, trial of 20 images | UI | None | `docs/plans/lumen-complete` | done (QA: 19/20 images pass) |
| IMG-02 | Topic images and system folder covers | IMAGE draws, DATA attaches them to the data set | IMG-01, SEED-03 | `frontend/apps/web/public/images/vocabulary`, `BE/seed/` | attached (frontend `3ec46b8`, backend `e3c2d5d`); QA looks at them in the app |
| IMG-03 | Images for 300 concrete words | IMAGE draws, DATA attaches them to the data set | IMG-02 | Same as above | 299 attached (frontend `3ec46b8`, backend `e3c2d5d`), `watch` and `swing` left out (`D-185`); QA looks at them in the app |
| IMG-05 | Covers for folders users create, without calling dicebear.com | UI, FE | None | `WEB/features/vocabulary/utils/folder-cover.utils.ts`, `folder-card.tsx`, `save-to-folder-sheet.tsx`, `frontend/packages/utils/src/avatar.ts` | waiting for QA (`1170742`, `d7eca51`, `21e6167` on `lumen-fe2`) |
| IMG-04 | Empty states and old images of unclear origin | UI, FE | IMG-01 | `frontend/apps/web/public/images/common`, `frontend/apps/web/public/images/plants`, places in `WEB/` that use the images | waiting |

**For every image**
- When opening `BE/seed/images/manifest.json`, then each new image has: path, tool, full prompt, creation date, SHA-256 and who looked at it. For an image from an open source, the original address, author and licence replace the prompt. Interface images made by UI and FE are recorded in `docs/plans/lumen-complete/ui-images.json` with the same fields.
- When checking the file, then it is WebP, has the right dimensions and is within the size limit: words 512×512, 40 KB; topics 512×512, 60 KB; folder covers 1200×675, 120 KB; empty states at most 800 px on the long side, 80 KB. New images in the repo total at most 40 MB.
- When the outside network is cut, then images still show. Files are in `frontend/apps/web/public/images/`; the DB stores relative paths such as `/images/vocabulary/words/apple.webp`.
- When looking at each image, then it has no text, brand logo, real person, or violent or sensitive content.
- When an image is missing, then the interface has no broken frame or gap.
- When several tools are used, then images of one kind still follow one style and one prompt template in `image-style.md`.
- When a tool runs out of quota or is not signed in, then the batch stops, finished work is kept, and another way in `D-34` is used. No account is created and nothing is paid.
- When writing prompts, then no name, email or private information of the owner or users is included.

**IMG-01**
- When choosing a tool, then trial images of the same prompt from the available tools have been compared; the result and reason are in `image-style.md`.
- When reading the list, then every image used in the app and in the seed configuration has a source, a licence and a verdict to keep or replace. If the source cannot be found, it is replaced.
- When looking at the trial, then it has 8 topics, 10 concrete words and 2 empty states, in one style, clear at 64 px and suited to light and dark backgrounds.
- When QA looks at the 20 images, then at least 18 pass; each failed image has a reason. Otherwise the prompt is adjusted and the trial repeated before running a batch.

**IMG-02** (6 folder covers and all 35 topic images passed by QA on a mockup: round frames of 96, 64 and 40 px, light and dark. Still to do: look at them in the app)
- When a topic image is shown anywhere, then the topic name is visible as text next to it, at every width. The images for `states`, `qualities`, `adverbs`, `common` and `grammar` cannot be understood without the name.
- When opening the topic grid and the system folder grid, then every tile has an image that fits its content.
- When searching the vocabulary seed configuration, then no Unsplash, Pixabay or Cloudinary URL remains: 98 URLs in `ngsl-datasets.config.ts` and 4 in `ngsl-seeder.service.ts`.

**IMG-03** (all 301 images, `handoff.json` and the 336 alt texts of words and topics passed by QA. Still to do: look at them in the app)
- When a word has an image, then the image shows the first definition of the word. `watch` and `swing` have no image, because their first definition is a verb. The 299 attached images count as the 300 of the completion gate.
- AC-586: When a word, topic or folder image has its word or name as text beside it, or shows the meaning written beside it, then its `alt` is empty, so a screen reader says the word or name once and never reads an image as extra content. This covers the study card, the answer feedback, word detail, "often missed" words, the topic grid, folder cards and the "save to folder" list. If an image ever stands alone, its `alt` is the word or name, except in a question (AC-581). FE 1's non-study parts passed QA (`fb0be53`, `0b16574`); the files in `WEB/features/study` are done by FE 2 with MEM-05 (`D-184`).
- When choosing words, then only words naming a thing, person, place or easily pictured action are taken, A1 and A2 first. Abstract words are left empty.
- When QA takes 30 random images, then at least 29 match the word's first definition.
- When 300 words are done and quota and size allow, then more may be made under the same rules. The extra part does not block the completion gate.

**IMG-04**
- When opening due words, folders, notifications and charts with no data, then there is an image or icon in the same style and one sentence saying what to do next.
- When comparing with the list, then no image with the verdict "replace" is still in use.
- When delivered, then the six images in `images/common` (`completed`, `empty-state`, `error-state`, `streak`, `streak-freeze`, `longest-streak`) and all seven in `images/plants` are replaced together, keeping the idea of a seed growing into a tree.
- When searching the repo, then `home/how-it-works/step1.svg` to `step4.svg` are gone, because nothing uses them.

**IMG-05**
- When viewing a folder card at 375 px (the card is about 165×144), then the main shape of a system cover is still recognisable and not cut in half (QA saw this with the coins, the school bag and the word cards).
- When the folder name is long, including `nawl`, `ndl` and `ngsl`, then the text on the cover still reaches 4.5:1 wherever it lies over the drawing, light and dark (QA measured 2.5 to 3.8:1 on the mockup).
- When a folder has no cover, then one is created in the app from the folder id; the same folder always gets the same cover.
- When opening the folder list and the save-word sheet, then neither the browser nor the web server sends a request to `dicebear.com`; with the outside network cut, covers still show.
- When viewing the folder name on the cover in light and dark mode, then the text reaches 4.5:1 contrast.
- When a user has no avatar, then the first letter or a built-in icon shows, with nothing loaded from outside.
- When searching the code, then `getAvatarUrl` and `getAvatarDataUri` are gone. No library is added.

## P3. Interface improvements

UI proposes, FE builds. **How to do it, the file list and the detailed AC of each item are in section 4 of `ui-direction.md`.** Decisions: `D-37`, `D-47`, `D-48`.

The owner asked for a cleaner dashboard and better icons on 2026-12-24, so UI-11 and UI-12 come right after the status tokens. Their AC are below, not in `ui-direction.md`.

The table is in working order, except that UI-12a and UI-11 come right after UI-02. One FE developer does them in turn, one commit per item.

| Id | Work | Package | Role | Depends on | Status |
| --- | --- | --- | --- | --- | --- |
| UI-01a | Text colour of the primary button, separate commit | 1 | FE | Before images | done (QA, `356b7ea`) |
| UI-08 | Usable on phones | 6 | FE | UI-01a (shared `sidebar.tsx`) | done (QA, `356b7ea`) |
| UI-10 | Delete 9 unused interface files | 11 | FE | None | in progress |
| UI-01b | Primary-coloured text on light backgrounds | 2 | FE | UI-01a, UI-10, FIX-FE-02 (shared `word-detail-sheet.tsx`) | done (QA, `356b7ea`) |
| UI-02 | Status tokens, separate commit | 3 | FE | UI-01b, before images | done (QA, `356b7ea`); the faint text that is left belongs to UI-06, UI-07, UI-09 and UI-11 |
| UI-03 | Right/wrong feedback frame | 4 | FE | UI-02 | done (QA, `86ea2c4`, `8ed4a6d`) |
| UI-09 | Focus, inputs and faint text | 5 | FE | UI-02, UI-08 | done (QA, `fb0be53`, `0b16574`; includes BUG-10 and AC-586 outside `WEB/features/study`) |
| UI-12a | One icon set, drawn behind the wrapper, separate commit | — | UI, FE | UI-10 | done (QA, `86ea2c4` / `9f6eee9`, `8ed4a6d`) |
| UI-11 | New dashboard, separate commit | — | UI, BA, FE | UI-02, UI-08, UI-12a | done (QA, `86ea2c4` / `9f6eee9`, `8ed4a6d`; direction B `D-92`) |
| UI-12b | Icon labels and wrong icons across the app | — | FE | UI-12a, UI-11 | waiting for QA (`6a712de`; `folder-detail-page.tsx` lines 244/215 deferred until BUG-31/32 merge) |
| UI-04 | Overview with one main task | 7 | FE | — | replaced by UI-11 |
| UI-05a | Reduced motion | 8 | FE | UI-02 | waiting for QA (`b058704`) |
| UI-05b | Type scale | 9 | FE | UI-11 | waiting for QA (`7363703`, `ee0d849`) |
| UI-06 | Flashcard and topic path | 10 | FE | UI-05b, SEED-05, MEM-05 | waiting |
| UI-07 | Remaining raw colours | 11 | FE | UI-06 | waiting |
| UI-13 | Daily Goal modal & selectable option cards: concentric border-radius, subtle default / primary selected borders, no premature ellipsis truncation (owner feedback 2026-12-26; AC-603 to AC-605) | — | FE 1 | UI-02, UI-09 | ready · FE 1 |

**For every item**
- When measuring in light and dark mode, then normal text reaches at least 4.5:1; large text, control borders and meaningful icons reach 3:1.
- When viewing at 375 px and 1440 px, in English and Vietnamese, then no text overflows or is cut. Until UI-08 is done, check only at 1440 px.
- When reading the code, then there are no cards inside cards, no extra borders and no CSS classes overriding buttons.
- When delivering UI-01a and UI-02, then there are before and after images as in section 7 of `ui-direction.md`; reverting that commit brings the old interface back.

**UI-08**
- When opening every main page at 375 px, in English and Vietnamese, then the page does not scroll sideways and the content is at least 340 px wide.
- When opening the menu, then it has all the items of the sidebar and marks the current one; choosing an item, tapping outside or pressing Escape closes it and focus returns to the button that opened it.
- When starting a study session at 375 px, then a whole session can be completed; the answer buttons are not covered.
- When viewing at 768 px or more, then the sidebar is as before, including the saved collapsed state.
- Before the fix, QA takes a picture of the overview at 375 px to confirm the bug, because the figure of 47 px was calculated from the code.

**UI-09**
- When moving with Tab through sign-in, sidebar, overview, folders and a study session, then every stop has a visible focus ring in both modes, at least 3:1.
- When viewing inputs, checkboxes and switches that are off, then the border or background reaches at least 3:1; placeholder text reaches 4.5:1.
- When an input has an error, is disabled or has focus, then the three states can be told apart in both modes.

**UI-11. Dashboard**

Build direction B from `dashboard-ui.md` with the corrections in `D-92`; where they differ, `D-92` wins.

Everything may change: layout, order of blocks and component structure. The old layout does not have to be kept, as long as the style stays modern. It replaces UI-04 completely (package 7 of `ui-direction.md`). Still valid from the older work: tokens and variants from UI-01 and UI-02, and the menu from UI-08. EXP-05-FE later adds upcoming reviews and "offered today" to it; until then the main task uses the due count of today's API. The achievements stay on their own page (`D-65`).

Today the same fact appears several times: the streak is passed to four cards, today's minutes to four and the due count to two.

- AC-513: When opening the dashboard, then one task, learning or reviewing today, comes first and has the only primary button. At 1440×900 and 375×812 it is fully visible without scrolling. With words due, the button opens the due words; with none, it leads to learning new words.
- AC-514: When looking at the whole page, then streak, today's minutes, daily goal, due words and learned words each appear as a number once. Chart axes, tooltips and the history of other days do not count.
- AC-515: When comparing with the block list in the decision, then every block answers one named question of the learner, and the page has no other block. The daily goal can still be changed, and the number of streak freezes and the study history can still be reached.
- AC-516: When the account is new, then the page invites the learner to the first session and shows no chart or number that is only zero. When nothing is due, or the goal is reached, then the page says so and still offers one next step.
- AC-517: When loading, then the placeholders have the shape of the final layout and nothing jumps. When one API fails, then only its block shows an error with retry; when all fail, there is one message, not one per block. No error looks like zero.
- AC-518: When reading the code, then there is no card inside a card, no decorative border or glow, no CSS class overriding a uikit component and no raw colour. Gaps between blocks use one value per column, and one value for the whole page on phones; text uses at most four sizes.
- AC-519: When viewing in every theme, both languages, at 375, 768 and 1440 px, then nothing overflows or is cut, also with a streak of 1,000 days and a goal of 180 minutes. Normal text reaches 4.5:1.
- AC-520: When using only the keyboard or a screen reader, then the order follows what is seen, and each chart has its meaning as text.
- AC-521: When delivered, then there are before and after images of every state above, in one commit of its own; reverting it brings the old dashboard back. Components no longer used are deleted.
- AC-546: When new words are paused because of overdue reviews, then the next step shows the AC-543 text, with no number of new words and no button to learn them.
- AC-547: When the daily goal is reached but reviews are still offered today, then reviewing stays the main task and only the goal is ticked. "Done for today" appears only when neither a review nor a new word is offered.
- AC-548: When the study queue and forecast APIs do not exist yet, then "Coming up" is absent and the next step has no number of words. No made-up or zero value takes their place.
- AC-580: When the browser is in another time zone than the account (`Asia/Ho_Chi_Minh` on the account, `America/New_York` in the browser, and the reverse), then today, this week, the heatmap, the study chart, the goal of each day and the last active day are those of the account's `timeZone`. `date` values from the API are shown as they are. The current code uses the browser's day in `streak-tracker.utils.ts`, `weekly-study-chart.utils.ts` and `heatmap-calendar.tsx`.
- AC-549: When opening the page in either language, then the menu, page title, tab title and search palette all say "Hôm nay" / "Today". Admin pages keep their names, and the address is unchanged.

**UI-12a. Icon set**

Changes stay behind the wrapper: `frontend/packages/uikit/src/icons`. The web app and the admin app share it.

- AC-522: When looking at the UI-12a commit, then no file outside `frontend/packages/uikit` changes, except the type of `iconName` in `daily-goal-dialog.tsx` (type only, same icons), and every `<Icons name>` in the web app still draws an icon with the same meaning.
- AC-523: When placing all icons side by side at 16, 20 and 24 px, then they share one 24×24 frame, one stroke width, one style of line ends and corners, and one rule for when a shape is filled. Exceptions: flags, company logos and the illustrated plants.
- AC-524: When choosing what to draw, then common icons stay from Lucide, and Lumen's own icons are exactly four, on the same frame and stroke: `study` (learning), `review`, `flame` (streak) and `memory` (memory level). `review` and `memory` are new names.
- AC-525: When reading `icon-audit.md`, then every name used in the web app is listed with its meaning, where it is used and the verdict keep, redraw or replace with a reason. Icons whose meaning is unclear, or that share a meaning, are named.
- AC-526: When a name does not exist, then the type check fails. Names used today but found only through the Lucide fallback (`x`, `sliders`, `lightbulb`, `coffee`, `rotate-cw`, `alert-triangle`) are registered, and the fallback that imports the whole library is removed. The size of the web bundle is recorded before and after in `icon-audit.md`, section 8: total JavaScript in bytes, the two commits, and the command used to measure.
- AC-527: When QA shows the new icons at 16 px without text to someone who has not seen them, or judges them alone, then learning, reviewing, streak and memory level can be told apart. Icons with meaning reach 3:1 in every theme.
- AC-528: When checking licences, then every icon is Lucide (ISC), drawn by the team, or from a source whose licence allows this use, and the licence text is kept.
- AC-529: When delivered, then there are before and after images of the icon sheet and of five main screens, in `ui-before/` and `ui-after/` as `icons-<sheet or screen>--<theme>--<width>.jpg`; reverting the commit brings the old icons back.

**UI-12b. Labels and wrong icons**

- AC-530: When an icon stands alone in a button or link, then a screen reader reads its name in the chosen language. An icon beside text is hidden from the screen reader. This covers what BUG-10 does not.
- AC-531: When comparing with `icon-audit.md`, then one meaning uses one icon across the app and one icon has one meaning. A call is changed only when it used the wrong icon.
- AC-532: When searching the interface code and both dictionaries, then no emoji is used as an icon and no raw SVG icon is outside uikit. Charts and backgrounds may use SVG.
- AC-533: When searching the registry, then no second name for the same icon and no unused name remains; the names used by the admin app count as used.

**UI-10**
- When deleting, then the commit has only the 9 files listed in `D-48` and the translation keys that only those files use.
- When running lint, typecheck, test and build, then all pass.

### Brand identity

UI draws, BA chooses, FE connects it to the app, QA looks at each image. Decisions: `D-49`, `D-50`. Empty state images are in IMG-04.

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| BRAND-01 | Three logo directions for BA to choose from | UI | None | `docs/plans/lumen-complete` | done (`580ea13`, direction B chosen) |
| BRAND-02 | Logo, favicon and app icons, separate commit | UI, FE | UI-01a | `frontend/packages/uikit/src/components/ui/logo.tsx`, `frontend/apps/web/public`, icon files and `manifest.ts`, `opengraph-image.tsx` in `WEB/app` | waiting for QA (`a53f2f1`; includes BUG-20) |
| BRAND-03 | Banner for the sign-in and language pages, separate commit | UI, FE | BRAND-02, UI-05a | `WEB/features/auth`, `frontend/apps/web/public/images` | ready |
| BRAND-04 | Social sharing image | UI, FE | BRAND-02 | `WEB/app/opengraph-image.tsx`, metadata | ready |

**BRAND-01**
- When looking at the three directions, then they differ in idea, not only in colour; each has a one-sentence explanation.
- When opening the files, then each direction is a hand-made SVG with a full version and a symbol, shown on light and dark, at 16, 32 and 192 px, next to the current logo.
- When viewing at 16 px and in one colour, then the shape is still recognisable.
- When compared with known language learning apps and brands named Lumen, then it is not close enough to confuse; UI records which ones were compared.
- When reading `ui-direction.md`, then there is a short part on personality, colours, drawing style and what to avoid.

**BRAND-02:** built from direction B (`D-49`).
- When searching the app, then the display name is only "Lumen"; "Lumen Learning" is gone from `manifest.ts`, `opengraph-image.tsx`, `en.json` and `vi.json`.
- When using the symbol, then the letter L and the yellow shape always go together, because the yellow shape alone is easily read as a pie chart.
- When replaced, then `logo.png` and the two old icon files of unclear origin are no longer used.
- When checking the set, then there is a full version, a symbol, versions for light and dark backgrounds and a one-colour version, all SVG.
- When switching between light and dark mode, then the logo in the sidebar, sign-in and language pages stays clear.
- When opening the browser tab, then the favicon is readable at 16 px; each icon type has one source, with no static file and generated file of the same name.
- When checking app icons, then the real size matches the declared size (the 192 icon is a 672 px image today); there is a separate `maskable` version with the shape inside the safe area.
- When opening the manifest, then there is only one, every icon loads and `theme_color` matches the brand colour. `site.webmanifest` points to missing files today.
- When delivered, then there are before and after images; the old version is kept in `docs/plans/lumen-complete/brand-old/`; reverting the commit brings back the old logo.

**BRAND-03**
- When opening the sign-in and language pages, then the banner matches the style of the logo. At 375 px the banner is a short strip and the form is visible without scrolling at a height of 812 px.
- When changing the language, then the text on the banner changes. It is real text, not part of the image, and reaches 4.5:1 contrast.
- When measuring the size, then the large version is at most 200 KB and the small one at most 80 KB; the browser loads only the version it needs.
- When reading the content, then there are no invented numbers, ratings or praise.

**BRAND-04**
- When opening the sharing image, then it is 1200×630, at most 300 KB, with the new logo, the name and one sentence that truthfully describes vocabulary learning.
- When viewing the source of the English and Vietnamese pages, then the Open Graph and Twitter tags have the title, description and image in the right language.

## P4. Completion gate

| Id | Work | Role | Depends on | Folders | Status |
| --- | --- | --- | --- | --- | --- |
| GATE-01 | Backend e2e tests for sign-in, permissions and word reviews | BE | a: none; b: MEM-02 | `backend/test` | part a waiting for QA (`2425ed3` on `lumen-be2`); part b waiting for QA (`67fded0` on `lumen-complete`) — both await running Postgres |
| GATE-02 | Full check on a clean checkout | QA | P0–P3, GATE-01 | QA report | waiting |

- **GATE-01a:** e2e for sign-in and permissions. **GATE-01b:** e2e for learning and reviewing words.
- **GATE-01:** When running `pnpm test:e2e` with a local DB, then it passes and Nest's sample test is gone.
- **GATE-02:** When QA runs the whole definition of done, then each point has a real result with its command or image.

## Bugs reported by QA

Every bug goes through BA before it reaches a developer (`D-51`).

1. QA reports to BA: steps to reproduce, actual result, expected result, commit under test, evidence. Private information in images and logs is hidden.
2. BA decides whether it is a bug, a gap in the spec, a duplicate or not a bug. If the spec is missing or wrong, the spec is fixed first.
3. BA adds a row to the table below with severity, who fixes it, AC and order. Lead passes it to the right developer.
4. The developer fixes it, adds a test that catches it and reports the commit. QA checks that AC and the related parts again.
5. If it passes, it is closed. If not, it is reopened under the same id. On the third reopening, BA reviews the spec and the approach before assigning it again.

| Severity | Meaning | Order |
| --- | --- | --- |
| Blocker | Data loss, data exposure, wrong permissions, or a main flow cannot run | At once; that role stops its current work |
| Major | A function is wrong and there is no other way | Before that role's next new item |
| Medium | Wrong but there is another way, or clearly wrong interface | Together with the item touching the same file |
| Minor | Small visual fault | Before the completion gate |

| Id | Bug | Severity | Fixed by | AC | Related item | Status |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-01 (QA-B02) | Web and API on the same host: the flag cookie `jwta=true` makes every signed-in API answer 401 | Blocker | BE | AC-75 to AC-79 in `spec.md` | GATE-01, BASE-03 | closed (`428856b`, passed by QA) |
| BUG-02 (QA-N01) | `db:migrate --baseline` reports success but the DB lacks `pg_trgm`, so word search answers 500 | Medium | BE | AC-80, AC-81 in `spec.md` | Before BASE-03 | to be checked (`d6bff78`, `9f88b0e` on `lumen-be2`) |
| BUG-03 (QA-H06) | Adding or editing a word loses its definitions and examples | Major | BE | AC-82 in `spec.md` | FIX-BE-02 | closed (`9aa892f`, QA passed AC-82) |
| BUG-04 | Learning from a topic page says "Session finished" at once, with no word learned | Major | BE first, then FE | BE: AC-117; FE: AC-118 to AC-120; both: AC-121, in `spec.md` | FIX-FE-03, ENG-BE-02 | BE passed AC-117 (`44a2451`); FE (`ed15d75`): all three buttons on two topics and AC-119 passed in English, light, 1440 px; the quick search part of AC-118 waits for BUG-17; AC-120 not checked |
| BUG-05 (QA-L04) | "Often missed" lists words never missed; the error rate is guessed from the mastery score | Medium | BE 1 first, then FE | AC-122 to AC-124 | Done in MEM-02 and MEM-05, not separately | BE part waiting for QA (`d89957f`); FE part waits for MEM-05 |
| BUG-06 (QA-L06) | Sending the sign-in code fails but is reported as sent | Medium | BE 2 | AC-125 to AC-127 | With ENG-BE-03a | closed (QA: API `60f266d`, sign-in page `356b7ea`) |
| BUG-07 (QA-L08) | An account that has not studied still shows "Today's practice is complete" | Minor | FE | AC-128 | With UI-11 | closed (QA, `86ea2c4`, `8ed4a6d`) |
| BUG-08 (QA-L09) | A topic that does not exist shows an empty page | Medium | FE | AC-129 | With BUG-04, shared `topic-detail-page.tsx` | closed (QA, `356b7ea`) |
| BUG-09 (QA-L10) | The tab title is always English | Minor | FE 2 | AC-130 | Before BRAND-04, shared metadata | closed (QA, `356b7ea`) |
| BUG-10 (QA-L11) | The bell button has no name; word set and topic cards cannot be used with a keyboard | Medium | FE | AC-131, AC-132 | With UI-09 | closed (QA, `fb0be53`, `0b16574`) |
| BUG-11 (QA-L12) | The console logs what is sent to the API, including emails and sign-in codes | Medium | FE 2 | AC-133 | With BUG-12 | closed (QA, `356b7ea`) |
| BUG-12 (QA-L14) | After sign-in, the page goes to any address in `callbackUrl` | Medium | FE 2 | AC-134, AC-135 | First work of FE 2; with only one FE, right after BUG-04 | closed (QA, `356b7ea`) |
| BUG-13 (QA-N02) | A word of only spaces, a 300-character word and a duplicate that differs only by spaces can be added | Medium | BE 1 | AC-136 to AC-138 | With ENG-BE-03b | closed (QA, `60f266d`) |
| BUG-14 (QA-N03) | A NUL character in a full name, folder name or word search answers 500 | Minor | BE 1 | AC-139 | With ENG-BE-03b; changes `BE/shared/presentation/pipes`, separate commit | closed (QA, `92a3990`) |
| BUG-15 (QA-N04) | Deleting a folder while a card is being added makes the add request answer 500 | Minor | BE 1 | AC-140 | With the BE part of FEAT-01 | closed (QA, `60f266d`) |
| BUG-16 (QA-N05) | 5 reviews of one card at the same moment count only 2 steps | Medium | BE 1 | Check again on `2bdd07e`; repeated sending: AC in `spec-memory.md` | MEM-02 | QA passed simultaneous reviews (`3c0a0cd`: 2, 5 and 10 parallel requests and 4 batches in reverse order); repeated sending (AC-162, AC-163) to be checked on MEM-02 (`d89957f`) |
| BUG-17 (QA-N06) | Quick search finds nothing once the box has been open for about half a second; the word list search too | Major | FE 1, next | AC-500 to AC-503, AC-542 | QA confirmed three more faults, all given to FE 1: automatic audio plays only on the first card, the replacement voice is called twice, `useContinuousRetry` stops after 2 calls | closed (QA, `356b7ea`); the word list page has no address yet, so its search has unit tests only |
| BUG-18 (QA-N07) | Using a second tab after the token was refreshed signs out both tabs | Major | FE 2, next; FE 1 after BUG-17 if there is no FE 2 | AC-504 to AC-506 | Taken out of EXP-04-FE. Frontend only, no wait for EXP-04-BE. Before ADM-FE-01, which moves the same file | closed (QA, `8eba501`) |
| BUG-19 (QA-N08) | A server or network failure looks like "Page Not Found" or an empty list | Medium | FE 1, right after BUG-17 | AC-507 to AC-509 | Same files as BUG-17. The folder page part is already in `29d65d8` and only needs checking | closed (QA, `356b7ea`) |
| BUG-20 (QA-N09) | The unused service worker would break `/` and `/login` if turned on | Minor | FE 1 | AC-510 | With BRAND-02, which changes the manifest (`D-91`) | to be checked (`a53f2f1`) |
| BUG-21 (QA-N10) | The email with the sign-in code puts the code in a "Verify Email" button and a "copy this link" line. Both are broken links, and nothing says it is a code to type | Medium | BE 2; the page language: FE 2 | AC-562 to AC-565, AC-568 | BE: with the rest of BUG-14, same area. FE: with BUG-18, same sign-in files | closed (QA: BE `92a3990` with a fake mail service, FE `356b7ea`). Sending through Resend is not checked |
| BUG-22 (BA-2) | Google's sign-in script loads on every page, also for people who sign in by email | Medium | FE 2 | AC-569 | With BUG-21, same page | closed (QA, `356b7ea`); a real Google sign-in is not checked |
| BUG-23 (BA-2) | Unexpected errors are written whole to the server log, with values that can be personal data | Medium | BE 2 | AC-570 | Right after BUG-21, separate commit | closed (QA, `a517134`) |
| BUG-24 (BA-2) | The stored copy of a Google picture has the person's Google id in its public address, and nothing records whose file it is | Medium | BE 2 | AC-571, AC-572 | After BUG-23. Migration `0020`. Deleting the file is in EXP-03-BE | closed (QA, `a517134`) |
| BUG-25 (QA-N11) | `memory:convert` stops for a learner with more than about 4,300 words, and nobody after that learner is converted. No data is lost, but running it again stops at the same place. All words of a learner go into one `INSERT`, which passes the Postgres limit of 65,535 parameters | Medium | BE 1 | AC-577 to AC-579 | Now, own commit. Before MEM-02 is done, because the app will then depend on the conversion | closed (QA, `a517134`) |
| BUG-26 (QA-N12) | Signing out does not end the session on the server: the web app sends no refresh token. The old token still gets new ones for up to 30 days | Major | FE 2 | AC-582, AC-583 | Now, before the rest of ADM-FE-02, which needs the same sign-out | closed (QA, `86ea2c4`, `8ed4a6d`) |
| BUG-27 (QA-N13) | When the API cannot be reached, "Log out" only shows "Network Error" and the person stays signed in | Medium | FE 2 | AC-584 | Same commit as BUG-26, same function (`D-183`) | closed (QA, `86ea2c4`, `8ed4a6d`) |
| BUG-28 (QA-N14) | A request body with 200,000 nested levels answers 500, also without signing in. The server keeps running | Minor | BE 2 | AC-585 | Next for BE 2, before BUG-24, own commit | closed (QA, `a517134`) |
| BUG-29 (QA-N15) | When a session expires, "Invalid email or OTP" shows before the session-expired message | Medium | FE 2 | AC-587 | Now, with BUG-30; before the rest of ADM-FE-02, which uses the same code | closed (QA, `86ea2c4`, `8ed4a6d`) |
| BUG-30 (QA-N16) | Errors from the API show in English on Vietnamese pages, such as a wrong sign-in code | Medium | FE 2, no BE work (`D-186`) | AC-588 | Right after BUG-29, own commit | closed (QA, `86ea2c4`, `8ed4a6d`) |
| BUG-31 (QA-N17) | In Settings at 375 px a long email leaves its card and is cut | Minor | FE 2 | AC-589 | After ADM-FE-02, before ADM-FE-03 | to be checked (`e3ad326`, `5bae7e4` on `lumen-fe2`) |
| BUG-32 (QA-N18) | An address with `%25` answers 500, and a topic with `%` in its name cannot be opened from quick search | Minor | FE 2 | AC-590 | With BUG-31, own commit | to be checked (`f974cd2` on `lumen-fe2`) |
| BUG-33 (QA-N19) | At `/overview` the sidebar marks no item | Minor | FE 1 | AC-591 | With UI-11, which changes the same menu item | closed (QA, `86ea2c4`, `8ed4a6d`) |
| BUG-34 (FE 2) | A refused Google sign-in says "The code is wrong or has expired", although no code was typed | Minor | FE 2, no BE work | AC-592 | Next, right after BUG-30, own commit | to be checked (`c74d757` on `lumen-fe2`) |
| BUG-35 (QA-N20) | People can remove their own role by writing their id in capitals. The last admin is still protected | Medium | BE 2 | AC-593 | Now, own commit | to be checked (`c0b8daf` on `lumen-be2`) |
| BUG-36 (QA-N21) | The audit log and the staff list answer 500 to `limit=-1` and accept `limit=0` and `1.5`; `1.5` gives a wrong total | Minor | BE 2 | AC-594 | Right after BUG-35 | to be checked (`c2c0c7d` on `lumen-be2`) |
| BUG-37 (QA-N22) | A very large `page` answers 500 on seven lists | Minor | BE 2, also for the lists of BE 1: the fix is in the shared `pagination.dto.ts` | AC-595 | Same commit as BUG-36 | to be checked (`c2c0c7d` on `lumen-be2`) |
| BUG-38 (QA-N23) | When the server and the database use different time zones, times filled in by the database are wrong by the difference, such as `createdAt` in the audit log | Minor | BE 2 | AC-596 | After ADM-BE-06, before EXP-02-BE and ADM-BE-08, which send at a set time | to be checked (`5b493d8` on `lumen-be2`) |
| BUG-39 (QA-N24) | `tsc --noEmit` fails with `TS2739` in `profile-card.spec.tsx:20` (missing required `UserInfo` fields) | Major | FE 2 | AC-597 | BUG-31 (`e3ad326` on `lumen-fe2`); fix before next FE-2 item | closed (QA, `5bae7e4`, `974d58a`) |
| BUG-40 (QA-N25) | `tsc --noEmit` fails with `TS2345` in `migration-runner.spec.ts:194` (`mockImplementation` return type) | Major | BE 2 | AC-598 | BUG-02 (`d6bff78` on `lumen-be2`); fix before next BE-2 item | to be checked (`9f88b0e` on `lumen-be2`, root `6000fca`) |
| BUG-41 (QA-N26) | `mediaUsageMapper` stringifies `I18nString` `usages[].label` to `[object Object]` in `MediaDetailSheet` | Major | FE 2 | AC-599 | ADM-FE-07 (`a236587` on `lumen-fe2`); fix before next FE-2 item | new |
| BUG-42 (QA-N27) | `mediaService.deleteMedia` passes `DELETE_CONFIG` as 2nd (`params`) arg to `_delete` instead of 3rd (`config`) arg | Medium | FE 2 | AC-600 | ADM-FE-07 (`a236587` on `lumen-fe2`); fix with BUG-41 | new |
| BUG-43 (QA-N28) | Duplicate error toast in `vocabulary-list-page.tsx:189` (`CoreService` already toasts API errors) | Minor | FE 2 | AC-601 | ADM-FE-04 (`80d8408` on `lumen-fe2`) | new |
| BUG-44 (QA-N29) | All `@lumen/admin` service modules (`media`, `vocabulary`, `access`, `material`) register list/paging mappers despite `BaseApiService` mapping per element (mangling list rows/array items) and pre-format `:id` URLs instead of passing `pathParams` (silently skipping detail/impact mappers) | Blocker | FE 2 | AC-602 | ADM-FE-04, ADM-FE-07, ADM-FE-08, ADM-FE-10; stop current work and fix at once across all admin services with real `BaseApiService` mapping tests | new |

The AC of every BUG are in `spec.md`.

**Known and not fixed:** a review batch holding the same card id twice, once in upper case and once in lower case, answers 404 instead of 400 and writes nothing. MEM-02 removes that API; the new one must meet AC-194.

Order for BUG-04: BE does it right after committing ENG-BE-02, before other items. FE does it after FIX-FE-03, before UI-08; if the BE part is not there yet, FE does UI-01a meanwhile. QA repeats the failing steps in the browser with all three buttons.

Status is `new`, `being fixed`, `to be checked`, `closed` or `reopened`.

### Mapping of the bugs in `baseline.md`

"To be checked" means there is a commit and QA has not checked the new code yet.

| Bug | Severity | Role | Item and AC | State |
| --- | --- | --- | --- | --- |
| QA-B01 seed deletes data, then fails | Blocker | DATA | SEED-01; new data loaded in SEED-05 | Dangerous part: closed; no new data yet |
| QA-B02 401 on the same host | Blocker | BE | BUG-01 | Closed |
| QA-B03 word search answers 500 | Blocker | BE | BASE-02; old DB in BUG-02 | Empty DB: closed. Old DB: not fixed |
| QA-H01 profile cannot be saved | Major | FE | FIX-FE-01, AC-01 | To be checked |
| QA-H02 resetting a word does not return it to 0 | Major | FE | FIX-FE-02, AC-08, AC-09 | To be checked |
| QA-H03 adding cards to someone else's set | Blocker | BE | FIX-BE-02, AC-20 | Closed |
| QA-H04 ordinary users edit shared words | Blocker | BE | FIX-BE-02, AC-22 | Closed |
| QA-H05 private word sets exposed | Blocker | BE | FIX-BE-03, AC-23 to AC-25 | Closed |
| QA-H06 adding a word loses definitions and examples | Major | BE | BUG-03, AC-82; US and UK fields in AC-35 | Closed |
| QA-H07 unusable on phones | Major | FE | UI-08, including the `main-layout` frame cut off when the sidebar is collapsed | Closed |
| QA-H08 XP lost when submitting many cards | Blocker | BE | ENG-BE-02 | Closed |
| QA-H09 half-learned words do not come back | Major | BE | ENG-BE-01 | To be checked |
| QA-H10 heatmap on the wrong day | Major | BE | ENG-BE-02 | Closed |
| QA-H11 bad data answers 500 | Medium | BE | Malformed ids: AC-30. Duplicate cards in a batch: batch review contract. Adding cards at the same time: AC-37. `sortBy`: ENG-BE-03b. Malformed notification id: ENG-BE-03a. Dictation: AC-47 | Malformed ids, duplicate cards in a batch, adding cards at the same time: closed. `sortBy` and the notification id: closed (`60f266d`). Dictation: not fixed |
| QA-H12 web calls APIs that do not exist | Medium | FE | FIX-FE-04, AC-29 | To be checked |
| QA-H13 missing `isCorrect` is accepted | Major | BE | FIX-BE-03, AC-31 | Closed |
| QA-L01 missing creator, phone number, empty avatar | Medium | BE | FIX-BE-04, AC-26; FIX-BE-01, AC-02, AC-03, AC-05 | Closed |
| QA-L02 missing length limits | Medium | BE | Full name: AC-06. `limit`: FIX-BE-03. Word set name: FEAT-01 | Closed |
| QA-L03 deleting someone else's set answers 403 | Minor | BE | FIX-BE-02, `D-10` | Closed |
| QA-L04 "Often missed" has wrong numbers | Medium | BE, FE | BUG-05 | New |
| QA-L05 ordinary users can call the debug API | Blocker | BE | ENG-BE-03a | Closed |
| QA-L06 a failed email is reported as sent | Medium | BE | BUG-06 | Closed |
| QA-L07 weak sign-in code, unlimited attempts | Major | BE | ENG-BE-03a | Closed |
| QA-L08 reports practice without study | Minor | FE | BUG-07 | New |
| QA-L09 topic does not exist | Medium | FE | BUG-08 | Closed |
| QA-L10 text always in English | Minor | FE | Tab title: BUG-09. Word set name error: FEAT-01 | Closed |
| QA-L11 screen reader and keyboard | Medium | FE | BUG-10 | New |
| QA-L12 error logs | Medium | FE | BUG-11 | Closed |
| QA-L13 images from dicebear.com | Medium | UI, FE | IMG-05 | New |
| QA-L14 `callbackUrl` is not checked | Medium | FE | BUG-12 | Closed |
| Wrong README and documents | Medium | BE | BASE-03 | Not fixed |

## Working in parallel

### Work for the second BE

The owner allows more people when the machine has room. BE 2 works in a separate worktree, does not change `CTX/vocabulary` and does not wait for BE 1.

| Order | BE 2 work | Files | Notes |
| --- | --- | --- | --- |
| 1 | ENG-BE-03a, BUG-06. Then RBAC-BE-01 → RBAC-BE-02 → MEM-04 → RBAC-BE-03 → RBAC-BE-04, ahead of the rows below | `CTX/iam`, `CTX/notification`, `BE/shared/infrastructure/mail`, `BE/shared/infrastructure/config` | One person, because the code sending is one flow |
| 2 | BUG-02 | `BE/shared/infrastructure/database/migrations` | Do not change existing SQL files |
| 3 | BASE-03 | README, sample env files, `backend/Dockerfile`, `validation.schema.ts` | Changes the root repo and the README of `frontend` too |
| 4 | MEM-04 | `CTX/iam`, `CTX/progress`, `BE/shared/utils/date.util.ts`, migration `0005` | User time zone; MEM-02 needs it |
| 5 | FEAT-02 | `CTX/material`, `CTX/progress`, `BE/shared/domain/events`, migration `0007` | Only add new events; do not change `flashcards-reviewed.event.ts` |
| 6 | EXP-04-BE → ADM-BE-05 → ADM-BE-06 → ADM-BE-07 → EXP-02-BE → EXP-03-BE → ADM-BE-08 → ADM-BE-09 | `CTX/iam`, `CTX/media`, `CTX/material`, `CTX/notification`, `CTX/marketing`, `CTX/setting`, migrations `0012`, `0013`, `0015` to `0017` | EXP-04-BE: after RBAC-BE-02. ADM-BE-05: after migration `0011`, which itself needs FEAT-02. If an item waits, take the next one that is ready |
| 7 | GATE-01a | `backend/test/*.e2e-spec.ts`, `jest-e2e.json` | Reuse `test/integration/support` without changing it |

**Before the next feature:** BE 2 does BUG-35, then BUG-36 with BUG-37. BUG-38 comes after ADM-BE-06.

**BE 1 keeps:** `CTX/vocabulary`, `test/integration`, and the work ENG-BE-03b with BUG-13, BUG-14 → the BE part of FEAT-01 with BUG-15 → FEAT-09 → MEM-01 → MEM-02 → MEM-03 → SEED-12-BE → ADM-BE-01 → ADM-BE-02 → EXP-05-BE → ADM-BE-03 → GATE-01b → EXP-01-BE → EXP-07-BE → ADM-BE-04. MEM-01 may move up to right after the current item.

Rules for both BE developers:

- Reserved migration numbers: `0005` MEM-04 (time zone; once held for BUG-05 but never used), `0006` FEAT-04 (exists), `0007` FEAT-02, `0008` FEAT-09, `0009` RBAC and audit log, `0010` MEM-01, `0011` to `0013` for the admin app (`spec-admin.md`), `0014` to `0018` for the learner experience (`spec-experience.md`), `0019` SEED-12. `0020` BUG-24. The next free number is `0021`. `notifications.path` is in both `0012` and `0017`; whichever is written second leaves it out. Never rename a file that has run anywhere, because the migrate command recognises files by name. No file may rely on a lower-numbered file that is not merged yet.
- `backend/package.json`, `pnpm-lock.yaml`, `app.module.ts` and `BE/shared/utils`: whoever needs a change makes a small separate commit and tells Lead first.
- Each worktree has its own DB, its own Redis DB number and its own API port.
- BE 2 works on a separate local branch of the submodule, taken from `lumen-complete`. Merge each item when it is done, without piling up; Lead decides when. No push.

### Work for the second FE

FE 2 works in a separate worktree on logic and new pages. FE 1 keeps the shared interface, because the UI items follow each other in the same files.

| Order | FE 2 work | Files | Start when |
| --- | --- | --- | --- |
| 0 | BUG-34. After ADM-FE-02: BUG-31 and BUG-32 | `frontend/packages/shared-api`, `services/core`, `vi.json`, `en.json`; `profile-card.tsx`; `topic-detail-page.tsx`, `command-palette.tsx`, `folder-detail-page.tsx` | Now. BUG-26 with BUG-27 (`3f8a57b`), BUG-29 (`e02123b`) and BUG-30 (`74efb87`) are done |
| 1 | BUG-18: `core.service.ts`, `auth.store.ts`. Then BUG-12 with EXP-11, BUG-11 | `login-page.tsx`, `proxy.ts`, `API/base-api.service.ts`, `use-session-expired-listener.ts`, `folder-list-page.tsx` | Now. One shared function checks the return address for both |
| 2 | FEAT-06 | `WEB/features/settings`, `WEB/services/progress` | Now; ENG-BE-02 is committed |
| 3 | IMG-05 | `folder-cover.utils.ts`, `folder-card.tsx`, `save-to-folder-sheet.tsx`, `frontend/packages/utils/src/avatar.ts` | Now |
| 4 | BUG-09 | `WEB/shared/constants/metadata.ts`, `page.tsx` in `WEB/app` | Now |
| 5 | ADM-FE-01 → ADM-FE-02 → ADM-FE-03 | `frontend/packages`, `frontend/apps/admin` | ADM-FE-01: after BUG-18, agree a time with FE 1; ADM-FE-02: RBAC-BE-02 done |
| 6 | MEM-05, then EXP-10 | `WEB/features/study`, `WEB/services/study`, the parts of `WEB/features/vocabulary` that use levels | MEM-02 done; EXP-10: EXP-05-BE done |
| 7 | The FE part of FEAT-01, then FEAT-07 | Dialogs and hooks in `WEB/features/vocabulary` | The BE part of FEAT-01 done; FEAT-07 follows |
| 8 | Content screens: ADM-FE-05, then 04, 06, 07, 10 | `frontend/apps/admin` | Their APIs exist |
| 9 | FEAT-05, FEAT-03 | `WEB/features/achievements`, `WEB/features/dictation` and their services | UI-08 merged and APIs exist |
| 10 | SEED-09, SEED-12-FE | Data sources page, word detail, study card | SEED-03 done; SEED-12-FE: SEED-12-BE done |
| 11 | EXP-01-FE, EXP-02-FE, EXP-03-FE, EXP-06, EXP-04-FE, EXP-07-FE, EXP-08 | `WEB/features/onboarding`, `WEB/features/settings`, `WEB/features/legal`, `WEB/features/help` | Their APIs exist. The remaining admin screens fill the gaps |

**FE 1 keeps:** UI-10 → BUG-17 → BUG-19 → UI-01b → UI-02 → UI-12a → UI-11 with BUG-07 → UI-03 → UI-09 and BUG-10 → UI-12b → EXP-05-FE, the FE part of BUG-05 → UI-05a → UI-05b → UI-06 → UI-07, with BRAND-02 to BRAND-04, IMG-04 and FEAT-08. Own area: `frontend/packages/uikit`, `sidebar.tsx`, `sidebar-nav.tsx`, `header.tsx`, `layout.tsx`, the overview page.

Rules for both FE developers:

- `en.json` and `vi.json`: each person only adds or changes the keys of their own item and does not reorder the file. UI-10 deletes only the keys of its 9 deleted files.
- Items that change colours in bulk (UI-01b, UI-02, UI-07) start only when FE 2's work in the same folders is merged. Lead tells FE 2 to merge before that.
- Row 9 needs new entries in `sidebar-nav.tsx`: FE 2 tells Lead and makes a separate one-line commit.
- Put worktrees in a short path. QA met an FE build failure when real paths were 257–272 characters long; the fix is in `baseline.md`.
- Each worktree has its own web port. Separate branches come from `lumen-complete`, are merged item by item, and are not pushed.

### First group

These roles do not change the same files:

| Role | Work | Own area |
| --- | --- | --- |
| QA | BASE-01, write the test plan from `spec.md` | No code changes |
| BE | FIX-BE-01 → FIX-BE-02 → FIX-BE-03 → FIX-BE-04 | `CTX/iam`, `CTX/vocabulary`, `BE/shared` |
| FE | FIX-FE-04 → FIX-FE-01 → FIX-FE-02 → FIX-FE-03 → UI-01a → BUG-04 and BUG-08 → UI-08. Later items: see "Work for the second FE" | `frontend/` |
| DATA | SEED-01 → SEED-03 → SEED-04 | `BE/seed.ts`, `BE/seed/`, `BE/scripts/`, `BE/shared/infrastructure/enrichment`, NGSL seeder |
| UI | BRAND-01, IMG-01, before images for UI-01a, UI-02 and BRAND-02 | Documents; FE changes interface code |

With only one BE developer, move BASE-02 before FIX-BE-03, then SEED-02 right after FIX-BE-03. SEED-03 and SEED-04 build files and need no DB, so DATA does not wait.

When sharing work:

- After BASE-02, QA and DATA run `pnpm db:migrate` whenever there is a new migration. A local DB built the old way must be rebuilt.
- Only BE creates files in `backend/migrations`. If DATA needs a table change, it asks BE.
- Only BE changes `CTX/vocabulary`, except `infrastructure/seed`, which belongs to DATA.
- Only FE changes `en.json` and `vi.json`, following the rules in "Work for the second FE".
- Only one person at a time changes uikit's `globals.css` and `badge.tsx`.
- DATA only adds files to `frontend/apps/web/public/images/vocabulary` and `frontend/apps/web/public/audio/dictation` and changes nothing else in `frontend/`.
- Both BE (BASE-02) and DATA (SEED-01) change `backend/package.json`: commit each small change separately.

## Left for later

Not part of this phase; reasons in `D-01`: placement test, grammar, reading, mock exams, separate quizzes, speaking and writing with AI, payment, mobile app.

**Questions that use word images.** Today images appear only on the word card and in the answer feedback, and multiple-choice questions use text only, so no question has two right answers because of an image. The wrong options come at random from the same topic (`quiz-generator.ts`), which is not safe once a question or its options are images. Before building such a question:

- Words whose images are easily confused never appear in the same question, neither as the answer nor as wrong options. Examples: `hand`/`finger`/`thumb`/`arm`, `coffee`/`tea`/`cup`, `clock`/`watch`, `boat`/`ship`/`ferry`, `sea`/`ocean`, `coat`/`jacket`/`raincoat`, `ball`/`football`, `castle`/`tower`.
- The groups are kept as data, not in the question code. QA's full list from the image check belongs in `qa-report.md`; new images are checked against it.
- When too few safe wrong options remain in the topic, the question uses text instead.
- AC-581: When a question asks which word an image shows, then the image's stored alt text is not used before the answer, neither in `alt` nor in a label, title or file address read out by a screen reader, because 285 of the 301 alt texts contain the word. The image gets a neutral text that does not give the answer, and the same question can be answered from a text clue, such as the definition. After the answer, the stored alt text may be used.
