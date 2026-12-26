# BA decisions

Decided on 2026-12-24 by BA, with the owner's delegation while the owner is away.

Three items marked "owner must confirm" (`D-29`, `D-31`, `D-37`) are defaults proposed by Research. The team follows them until the owner changes them. The owner should also look at `D-02`, `D-50` and `D-63`.

`D-100` to `D-149` belong to BA-2: RBAC decisions are in `spec-rbac.md`, admin decisions in `spec-admin.md`. BA accepts `D-100` to `D-111` and `D-120` to `D-143` and, for the learner experience in `spec-experience.md`, `D-150` to `D-166`.

## Scope

### D-01. What does a "complete" Lumen include?

- **Choice (changed on 2026-12-24 at the owner's request):** a vocabulary learning platform that people can really use. It has the features named in the root README, the documents in `documents/features/`, and four new parts: the FSRS memory algorithm, RBAC permissions, the admin app, and the whole learner experience from sign-up to exporting and deleting personal data.
- **Left for later:** placement test, grammar, reading, mock exams, separate quizzes, speaking and writing with AI, payment, mobile app.
- **Why:** the owner asked for the four new parts. The README calls Lumen a vocabulary learning platform. The other parts appear only in `01-product-idea.md` or the web README; their old code was removed on purpose (`bfb964f` in the frontend, `a5c74bc` in the backend). Rebuilding them needs licensed content or paid services.
- **To reverse:** add items to the backlog and write separate specs. Nothing is deleted.

### D-02. Rebuild dictation, although FE was removed?

- **Choice:** yes, in P2.
- **Why:** the root README still lists it as a main feature and the backend still has the API. This is the most debatable decision; the owner should look at it on returning.
- **To reverse:** drop FEAT-02, FEAT-03 and SEED-07 and remove this part from the README. Deciding before FEAT-02 starts costs nothing.

### D-03. What is the order of priority?

- **Choice (changed on 2026-12-24):** RBAC and the memory algorithm first, then the Content part of the admin app, then the other admin parts and the experience. Seed data, bug fixes and interface work under way continue in parallel, except the replaced items listed at the top of `backlog.md`.
- **Why:** this is the order the owner gave. The first two parts change data tables and user progress; done later, everything built on them would have to be changed again.
- **To reverse:** change the order in `backlog.md`.

### D-04. Which review algorithm? (replaced by `D-74`)

- **Choice:** the home-made SRS in `documents/srs-specification.md`. Remove `ts-fsrs` from the README.
- **Why:** the code and progress data already follow this spec; `ts-fsrs` is not used anywhere.
- **To reverse:** needs a new spec and a conversion of progress data.

## FE/BE mismatches

### D-05. Does updating the profile use `PUT` or `POST`?

- **Choice:** `PUT`, fixed in FE.
- **Why:** this is an edit, and the backend already publishes `PUT`.
- **To reverse:** change the decorator in the backend and the call in FE.

### D-06. What does an empty photo or phone field mean?

- **Choice:** remove the value; FE sends `null`. An empty string is invalid.
- **Why:** it separates "unchanged" from "removed" and keeps the URL check.
- **To reverse:** let the DTO turn an empty string into `null`.

### D-07. Keep the phone number?

- **Choice:** keep it, return it in the API and let the profile form edit it.
- **Why:** the column, the input DTO and the FE type exist. Backend commit `49835ba` (2026-09-20) removed `phone` from the response on purpose but gave no reason. BA returns it because only the account owner can read their own number, and without it the form would show an empty field after saving. The owner should look at this if there was a special reason.
- **To reverse:** remove the field from the form and the response.

### D-08. Who may edit the shared word library?

**Replaced** by `D-103` (permissions instead of the `ADMIN` role) and `D-123` (words are changed only through `/api/admin/vocabulary/words`). The text below applies until ADM-BE-01 ships.

- **Choice:** only `ADMIN`. With RBAC this becomes a permission per action; `@Roles(ADMIN)` stays until then.
- **Why:** an ordinary user could delete everyone's words.
- **To reverse:** remove `@Roles` from the three APIs.

### D-09. Who may add cards to a folder?

**Partly replaced** by `spec-admin.md`: staff with `folder.*` or `topic.*` edit system folders through the admin APIs, not only the seed. The learner APIs keep this rule for everyone, staff included.

- **Choice:** only the folder's creator. `ADMIN` is no exception; system folders are updated by the seed.
- **Why:** the same rule as removing cards and editing or deleting a folder.
- **To reverse:** add a role condition in the handler.

### D-10. Does someone else's private folder answer 403 or 404?

- **Choice:** 404. A system folder answers 403 when someone tries to edit it, because everyone can see it.
- **Why:** 403 reveals that the folder exists. The folder detail API already answers 404.
- **To reverse:** change the error code in the handler.

### D-11. What happens to the two paths that do not work?

- **Choice:** remove `folders/:id/flashcards` and `flashcards/due`.
- **Why:** they never worked, FE does not call them, and the project rules forbid compatibility aliases.
- **To reverse:** use `@Get([...])` with several paths.

### D-12. What if one card in a review batch fails? (replaced by `D-82`)

- **Choice:** record nothing of the batch.
- **Why:** FE keeps every result and can send again without recording twice.
- **To reverse:** return the list of failed cards and record the rest.

### D-13. What is the maximum `limit`?

- **Choice:** 500.
- **Why:** it is the highest value FE uses today (`topic-detail-page.tsx:129`).
- **To reverse:** change the constant. To lower it, FE must load page by page first.

### D-38. What does an id that is not a uuid answer?

- **Choice:** 400 `VALIDATION_ERROR` in every vocabulary API. FE shows the not-found page when the id is in the page address.
- **Why:** today Postgres raises an error and the API answers 500.
- **To reverse:** remove the check in the DTOs and path parameters.

### D-39. May the creator of a system folder edit it?

**Partly replaced**, same as `D-09`: kept in the learner APIs, while the admin APIs follow permissions.

- **Choice:** no. Everyone gets `isSystem: true` and 403.
- **Why:** it follows D-09. Users cannot set `category` themselves, so nobody loses rights to a private folder.
- **To reverse:** add an exception for the creator in one shared check function.

### D-40. Does adding a word fetch audio from the network?

- **Choice:** no. Remove the call to dictionaryapi.dev; missing fields stay empty.
- **Why:** it follows D-19 and D-32. Adding a word also no longer depends on an outside service.
- **To reverse:** restore the function in `dictionary-audio.helper.ts` after approving the source.

### D-41. What does editing a folder accept?

- **Choice:** `name` 1–100 characters, `description` at most 500 characters, `null` to remove the description. Creating a folder has the same limits.
- **Why:** the same rule as D-06. The create form requires at least 3 characters today, which blocks valid names such as "IT".
- **To reverse:** change the limits in the DTO and the form schema.

### D-58. Where is BUG-01 fixed?

- **Choice:** only in the backend: stop reading the cookies `jwta` and `jwtr`. The frontend keeps the flag cookie `jwta`.
- **Why:** it follows D-27. The backend no longer writes these two cookies, so reading them is leftover code. Changing only the reading order is not enough, because a junk cookie would still be used when there is no Bearer. Renaming the cookie in the frontend does not fix the cause and signs everyone out.
- **To reverse:** if HttpOnly cookies are adopted later, do both sides completely, with CSRF protection, and use a name different from the flag cookie.

## Learning core

### D-14. How does a correct review before the due time count? (replaced by `D-74`)

- **Choice:** it still counts as activity and gives XP, but does not change level, score or due time. A wrong answer always lowers the score.
- **Why:** the SRS spec only accepts a review once it is due, but does not say what an early review does.
- **To reverse:** remove the condition in `user-progress.aggregate.ts`.

### D-15. When is the next review after a correct one on time that is not enough to level up? (replaced by `D-74`)

- **Choice:** now plus the interval of the current level.
- **Why:** the code does not move the due time today, so a word still shows as due right after a correct review. The spec does not say.
- **To reverse:** change it in the same place as D-14.

### D-16. When does a word count as "learned"? (replaced by `D-77`)

- **Choice:** from level 1.
- **Why:** the spec needs 6 correct answers for level 1, while the queries count from 5. The "learned" number of some users may drop slightly.
- **To reverse:** put the condition back in the four queries.

### D-17. What is the maximum number of streak freezes?

- **Choice:** 5, at 500 XP each, also enforced when buying.
- **Why:** from the feature document. Users who have more than 5 keep them.
- **To reverse:** change the constant.

## Memory algorithm

Full rules: `spec-memory.md`.

### D-74. Which review algorithm? (replaces D-04, D-14, D-15)

- **Choice:** FSRS-7 through `ts-fsrs` 6.0.1, pinned, default parameters, desired retention 90%, one 10-minute learning step, longest interval 365 days, fuzz on. Calculated in the backend only.
- **Why:** the owner chose FSRS from an open-source library. FSRS-7 is the library default and models several reviews in one day, which every Lumen session has.
- **To reverse:** add a new configuration id. Moving to FSRS-6 means replaying the log, because the two store different states.

### D-75. Does progress belong to a flashcard or a word?

- **Choice:** to a word. One schedule per learner and word, across all folders.
- **Why:** people remember words, not cards. Today the same word in two folders is learned twice, and deleting a folder deletes the progress.
- **To reverse:** hard after release; states would have to be copied back to each flashcard.

### D-76. How do exercises become ratings?

- **Choice:** any wrong exercise is Again; passing typing is Good; passing with a hint is Hard in the review stage. "Already known" is Easy. "Learn this word" is Again. Flashcards let the learner choose among four. The backend decides, not the web app. "Temporary memory" is removed.
- **Why:** multiple choice can be guessed, and an exercise cannot show that a word was easy. Rating a word the learner has just been shown as Good would schedule it as if they already knew it.
- **To reverse:** change one mapping function. The log keeps the evidence, so past reviews can be graded again.

### D-77. What do levels and "learned" mean now? (replaces D-16)

- **Choice:** levels 0 to 5 come from the stage and the scheduled interval, with the old interval bounds. Learned means level 1 or higher.
- **Why:** plants and statistics keep working, and converted words keep their level.
- **Downside:** a wrong answer drops a word to level 1 at once, where the old rules dropped one level. After it is relearned, the level climbs with the interval.
- **To reverse:** change one domain function and recalculate the stored level.

### D-78. How is old progress converted?

- **Choice:** by a command, not in the SQL migration. Due times stay. The memory state is one the library produces after a fixed number of Good ratings per old level. The old table is kept as a backup, with a command to go back.
- **Why:** no review history exists, and the library's guide warns against inventing state values by formula.
- **To reverse:** `pnpm memory:restore-legacy`.

### D-79. Which day is "today"? (changes D-62 for everything except the leaderboard)

- **Choice:** midnight to midnight in the learner's time zone, updated from the device unless set by hand. The leaderboard week stays on the server's day.
- **Why:** a server in UTC would start the day at 07:00 in Vietnam.
- **To reverse:** force one time zone for all accounts.

### D-80. What are the daily limits?

- **Choice:** 10 new words and 100 reviews per day, editable by the learner. Limits control what is offered, never what is recorded. "Study more" adds up to 20 due words, or 10 new words when none is due, each time it is chosen.
- **Why:** 10 new words fill the default goal of 10 minutes for new accounts (`D-154`); unlimited reviews after a break make people quit. The numbers are a BA choice; `D-94` keeps them after a simulation.
- **To reverse:** change two constants.

### D-81. What happens after a long break?

- **Choice:** spread overdue words by the daily limit, highest chance of recall first, and pause new words until the backlog is within the limit. Never reset progress.
- **Why:** it saves words that are still remembered. Not measured on Lumen learners.
- **To reverse:** change the sort order or the pause rule.

### D-94. Do the default limits hold over 180 days?

QA simulated 180 days with `ts-fsrs` 6.0.1, 10 new words and 100 reviews a day:

| Learner | Answers a day: average, highest | New words paused | Remembered at the end |
| --- | --- | --- | --- |
| Always correct | 66, 94 | Never | 93–94% |
| 85% correct | 115, 146 | 39 of 180 days | 93–94% |
| 85% correct, away from day 60 to 119 | — | 17 days after returning with 583 due words | 93–94% |

"Answers" include introductions and words learned again the same day. The rate of correct answers was fixed and did not depend on how hard a word is.

- **Choice:** keep 10 and 100, and keep the pause. Its message is rewritten to say what comes first and that new words return by themselves (AC-543, AC-544).
- **Why:** memory holds in all three cases, and the backlog after two months away clears in about two and a half weeks. For the 85% learner a pause on about one day in five is what keeps the load level. A higher review limit would only move those words to the same day, and fewer new words would slow everyone down.
- **Larger daily choices:** reviews grow with new words, so 20 or 30 new words with 100 reviews would be paused most of the time. Getting started therefore sets the review limit to 10 times the new words, and at least 100 (AC-545). QA then simulated both, for a learner who is right 85% of the time:

  | New words, review limit | Answers a day from the second month | New words paused | Due after 60 days away |
  | --- | ---: | ---: | ---: |
  | 10, 100 | 115 | 39 of 180 days | 583 |
  | 20, 200 | 231 | 44 of 180 days | 1,151 |
  | 30, 300 | 350 | 45 of 180 days | 1,773 |

  The factor of 10 holds: pauses stay at about one day in four or five.
- **Say early that reviews grow:** the step "How much a day?" tells the learner before they choose, with the number for that choice (AC-550). The number for 5 new words, 50, is the same factor; it was not simulated. The first days are short and give no hint of this. All four choices stay, Normal stays the default, and the goal stays a goal: the page does not present its minutes as the time needed (AC-551).
- **No minutes are promised.** 350 answers take 29 minutes at 5 seconds each and 58 at 10 seconds. Both speeds are assumptions, so the text gives a number of reviews instead.
- **Not known:** how long an answer takes, so whether 115 to 350 answers fit the time people have; and how real learners behave.
- **To reverse:** change the constants, the factor or the texts.

### D-82. How are repeats, late reviews and two devices handled? (replaces D-12 for reviews)

- **Choice:** the client gives each review an id, which counts once. Reviews apply in the order they happened, replaying later ones when needed. An item that cannot apply is skipped without rejecting the rest.
- **Why:** results wait on the device when offline. One deleted word must not block them for good.
- **To reverse:** apply in arrival order; simpler, but two devices can end with a wrong schedule.

### D-83. How much XP does a review give?

- **Choice:** 1 XP and 1 minute per word per day.
- **Why:** each word now makes several reviews in one session. Counting them all would reward answering wrong and undoing.
- **To reverse:** change the check in the review command.

### D-93. How old may a review be?

- **Choice:** any age for the schedule. For XP, minutes, streak, heatmap and leaderboard, at most 72 hours between the review and its arrival. Reviews with equal times are ordered by id, and undo counts 24 hours from arrival.
- **Why:** a review done offline is real and must update the memory state. Without a limit, sending old dates could fill last week's missing days. The app cannot be opened offline (`D-91`), so waiting longer than three days is rare. 72 hours is a BA choice, not measured.
- **Limits:** someone who calls the API directly can still fill the last three days, or send false reviews dated today. The limit makes cheating smaller, not impossible.
- **To reverse:** change one constant. Activity already refused is not added later, but the log still has the reviews.

### D-84. How long is the review log kept?

- **Choice:** until the account is deleted. Undone and reset rows are marked, not removed.
- **Why:** training parameters later needs the full history.
- **To reverse:** add a cleanup job.

## Seed and admin edits

### D-89. How does the seed avoid undoing an admin's work on one word?

- **Choice:** two rules added to `spec-admin.md`.
  1. When an admin deletes a definition or example that came from the seed, or rewrites its English, one row with kind `CONTENT` and the lower-cased term goes into `vocab_seed_exclusions`. The seed then adds no definition or example to that word. It may still update the ones left, by the status rules.
  2. When an admin created the word (`created_by` is set), the seed leaves the whole word alone.
- **Why:** the seed finds a definition by `sourceRef`. A deleted one is gone, and rewriting the English empties `sourceRef`, so the next seed would add the old text again. A word created by an admin has no sources, which looks the same as an old word the seed is meant to fix.
- **To reverse:** delete the row, then run the seed again.

## Learner experience

### D-86. How are learners reminded?

- **Choice:** in the app and by email, at an hour the learner picks, only when there is something to review. Email is off until the learner turns it on. No browser push in this phase.
- **Why:** email sending already exists. Push needs keys and a subscription store, and on iPhone it works only after installing the app.
- **To reverse:** add push as a third channel; the schedule is shared.

### D-87. What happens when a learner deletes the account?

- **Choice:** the learner confirms with a new email code. Personal data, private folders, memory states, review log, activity and sessions are deleted at once and cannot be restored. Words and system folders stay. Admin audit entries stay without personal data. The last active admin cannot delete their account.
- **Why:** the owner asked for deletion of personal data. A waiting period would keep data the person asked to remove.
- **To reverse:** add a waiting period before deletion.

### D-88. Who writes the terms and privacy pages? (owner must confirm)

- **Choice:** BA drafts them from what the app really stores and sends. They are marked as a draft until the owner approves.
- **Why:** they are legal commitments made in the owner's name.
- **To reverse:** replace the text.

## Seed data

### D-18. May the seed delete existing data?

- **Choice:** no. The seed only adds or updates system data and refuses to run in production. Running it again does not change users, progress or flashcards. The current seed must not be run until SEED-01 is done.
- **Why:** `seed.ts` deletes all users and progress today.
- **To reverse:** add a separate delete command for local use only.

### D-19. Where does the content come from?

- **Choice:** NGSL, CEFR-J, Octanove, Open English WordNet, CMUdict, Britfone, Tatoeba, and English Wiktionary for the part named in D-29. Source files are locked by version and checksum; the seed reads the data set in the repo and makes no network calls.
- **Not used:** gstatic audio, Google `gtx`, MyMemory, Oxford, TFLAT, Tatoeba audio.
- **Why:** the chosen sources allow commercial use; the rejected ones have no clear licence or forbid it.
- **To reverse:** change the source in the pipeline and rebuild the data set.

### D-29. Where do the Vietnamese meanings come from? (owner must confirm)

- **Choice:** the Vietnamese translations in English Wiktionary; AI writes what is missing, labelled "AI, not reviewed by a person". FVDP and Vietnamese Wiktionary are not loaded.
- **Why:** Vietnamese Wiktionary covers about 98% but takes it from FVDP, which has three licence statements that do not agree. English Wiktionary covers only about 61% of a sample of 150 words, so the AI part will be large.
- **To reverse:** every definition records its source, so it can be filtered and replaced without touching learning progress.

### D-30. Where does the AI label appear?

- **Choice:** stored in the data and shown as a small line in the word details. A sample check by another worker does not remove the label; only a review by a real person can.
- **Why:** learners need to know which part has not been reviewed by a person.
- **To reverse:** hide the line in FE and keep the label in the data.

### D-31. How many words? (owner must confirm)

- **Choice:** the 5,693 words of the 6 NGSL sets first. Only after passing the sample check, extend to about 10,000. The extension does not block reporting completion.
- **Why:** the main problem today is quality, and the work of writing meanings grows with the number of words.
- **To reverse:** put SEED-11 into the definition of done.

### D-32. What happens when data is missing?

- **Choice:** leave it empty and record it in the missing list. No guessed URLs, no American IPA copied to British, no template sentences.
- **Why:** this caused most of the wrong content today.
- **To reverse:** should not be reversed.

### D-95. What about words that sound different in another meaning? (SEED-12)

About 50 words, such as `record`, `object`, `tear` and `separate`, have one pronunciation stored but two in use. The first meaning is right and a later one is wrong.

- **Choice:** a definition may have its own pronunciation: IPA and audio, American and British. It is empty when the definition sounds like the word. The word's own values always belong to the first definition.
- **Not chosen:** two entries for one spelling. The word is the unit of memory and is unique by spelling, so `record` would be learned and counted twice. Hiding the later meanings was not chosen either, because "to record" is as common as "a record".
- **Browser voice:** not used for these words. It reads a single word with one pronunciation of its own choosing, which may be the wrong one. Without a file there is no speaker button.
- **Unknown pronunciation:** when a meaning is known to sound different but no source gives the IPA, nothing is shown beside it. This follows `D-32`.
- **Why:** a wrong sound is learned as easily as a right one. The cost is one nullable column and a small change in word detail and the study card.
- **To reverse:** drop the column of migration `0019`; the word's own values are not touched.

### D-96. When does a batch of words pass the sample check? (SEED-10, replaces the single 3%)

An early read of 300 random words found severe errors in 1.7% and any error in 17.7%. One limit for both would either let wrong meanings through or send back a batch because of a topic.

| Kind | What counts | Limit in a sample of 200 words |
| --- | --- | --- |
| Severe: the learner learns something false | Wrong meaning or translation; IPA or audio of another word or form, wrong main stress, or a lost or wrong sound; wrong part of speech; an example that uses another meaning | At most 2 words (1%) |
| Minor: right, but could be better | Unnatural or slightly loose Vietnamese; a poor English definition; IPA notation; a rare meaning too early or an everyday one missing; an unexpected topic | At most 20 words (10%) |
| Not an error | A level that matches its source; empty data that is in the missing list (`D-32`); an AI label | Not counted |

- **A word counts once,** by its worst error.
- **Repeated errors are fixed everywhere, whatever the rate.** An error is repeated when a rule, script or source causes it, or when the same mistake is in 3 words or more of the sample. The whole set is then searched for it, and the batch does not pass while the search still finds words that are not on a list of checked exceptions.
- **Every single error found is fixed too,** also when the batch passes.
- **Words with two pronunciations are all checked,** outside the sample, and all must be right. They are few and were wrong most often.
- **What a pass means:** a sample cannot prove 1% for the whole set. A set with 3% severe errors would still pass about 6 times in 100, and one with exactly 1% about 68 times in 100. The limit is therefore a filter, not a promise, and the "not reviewed by a person" label stays.
- **Why 10%:** it is a BA choice. Most minor errors found so far come from rules that must be fixed anyway, so a corrected set should be well below 17.7%.
- **To reverse:** change the numbers in the table.

### D-33. Where does the audio come from?

- **Choice:** generated with Kokoro for both voices, kept locally. A word without a file uses the browser's voice, which the app already has. Nothing is uploaded to R2 yet.
- **Why:** the Apache 2.0 licence is clear; uploading to an outside service goes beyond the local scope.
- **Exception:** the audio of the 30 dictation lessons goes into the repo, see `D-53`.
- **To reverse:** with the owner's approval, upload to R2 and change the URLs. If the British voice fails the listening trial, use only the browser's voice.

### D-34. Where do the illustrations come from?

- **Choice:** the team makes them, as the owner allowed on 2026-12-24. Topics and folders first, then 300 concrete words, then empty states and old images of unclear origin. Abstract words need no image.
- **Tool (settled after the trial, where QA passed 19/20 images and 18 were needed):** SVG drawn by Claude is the main way for every kind of image. Copilot has no image tool. Antigravity makes good images but ran out of quota after one.
- **Not verified:** Antigravity's terms for using its images. This must be checked before releasing any image made with it.
- **Fallback:** images whose licence allows reuse.
- **Method:** QA must approve the trial of 20 images before any batch.
- **Storage:** in `frontend/apps/web/public/images/`, at most 40 MB in total, with no outside service.
- **Why:** Pixabay forbids bulk downloads and Unsplash requires using the original URLs. 300 words is BA's choice, to keep the repo small and to be able to look at every image. This decision replaces the goal of "0 words without an image" in the old document.
- **Told to users:** the "Data sources" page says the images were made by AI.
- **To reverse:** remove the image paths from the data set; the interface hides the image part by itself. For more images, move the files to separate storage.

### D-35. What happens to the hard-coded Pixabay API key?

- **Choice:** move it to an environment variable. The value is not written anywhere.
- **The owner must:** revoke the old key on Pixabay, because it is still in the git history.
- **To reverse:** should not be reversed.

### D-36. Is there a page that credits sources?

- **Choice:** yes, opened from Settings. This is the only feature that is not in the old documents.
- **Why:** the chosen licences require credit.
- **To reverse:** only possible if those sources are dropped.

### D-42. How is source information stored and returned?

- **Choice:** store the source of each field as in the "Storage columns" table of `api-contract.md`. The API returns credit only for example sentences, including the author of the translation; the other sources are credited together on the "Data sources" page.
- **Why:** Tatoeba requires crediting the author of each sentence; the other sources are credited per data set. DATA has confirmed the structure is enough.
- **To reverse:** the columns exist, so only the response needs more fields.

### D-43. May estimated CEFR levels be used?

- **Choice:** yes, if they are marked in the data and learners see `~`. This is an exception to D-32.
- **Why:** if they were marked only in the DB, learners would take them for official levels.
- **To reverse:** set the estimated levels to `null`.

### D-44. Does the list of due words return examples?

- **Choice:** yes, all `examples`, as in the folder word API, done in SEED-02.
- **Why:** the flashcard in UI-06 needs examples. The word details opened in a study session use the same data and lack examples today.
- **To reverse:** if the response is too large, return only the first example of the first definition.

## Database

### D-45. What runs the migrations?

- **Choice:** SQL files and the command `pnpm db:migrate`, using the `pg` library already present. Add `0000_baseline_schema.sql`; one transaction per file; a table records the files that ran, with a checksum.
- **DB that already has tables:** the command stops. Rebuild it if it is local, or use `--baseline` to keep the data.
- **Why:** `0001` fails on an empty DB because the table does not exist yet. This keeps the project's SQL convention and adds no library.
- **To reverse:** the SQL files can still be run with `psql`.

### D-46. Does the app alter tables when it runs?

- **Choice:** no, `synchronize` is off in every environment.
- **Why:** automatic changes would bypass migrations, would not create the index against duplicates that differ by case, and could lose data.
- **Effect:** everyone who pulls the new code must run `pnpm db:migrate`. The owner's existing dev DB needs `--baseline` or a rebuild after the branch is merged. With `--baseline`, compare the tables with the entities first, because an old DB may lack columns.
- **To reverse:** turn one line in `database.module.ts` back on.

## Interface

### D-92. Which direction does the new dashboard take? (UI-11)

- **Choice:** direction B, "Today's path", in `dashboard-ui.md` and `dashboard-mockup/direction-b.webp`, with the corrections below.
- **Why:** the owner asked for clean, nicer and still modern, one main task that stands out, and only useful numbers. B has one card and one primary button, and is the only direction that also shows what comes next. A keeps five cards and still looks like a statistics page. C puts minutes and words in one chart, and is almost empty in the first week. B costs one new component, the list of steps.

The page has these blocks and no others (AC-515):

| Block | Question |
| --- | --- |
| Main task | What do I do now? |
| Next step | What comes after that? |
| Goal for today, can be changed here | Have I done enough today? |
| This week | Which days did I meet my goal? |
| Coming up | How much is waiting in the next days? |
| Memory | How well do I remember what I learned? |
| Activity | How regular have I been? |

The streak stays in the header. Pressing it shows the freezes left.

Two smaller choices:

- **Today's bar in "Coming up" has no visible number.** On a normal day it would repeat the main task. Screen readers get the number. The other six days show theirs.
- **The page is called "Hôm nay" / "Today"**, in the menu, page title, tab title and search palette. It says what the page is for. Admin pages keep "Tổng quan" / "Overview". The address does not change.

Corrections to the mockup:

1. **Large backlog:** step 2 still offers 10 new words, but new words are paused then (`D-81`). It shows the AC-543 text instead, with no number or button (AC-546).
2. **Goal met is not the same as done.** With reviews still offered today, reviewing stays the main task and only step 3 is ticked. "Done for today" appears when no review and no new word is offered (AC-547).
3. **Activity** shows the last 5 months and keeps today's choice of year, so older days can still be reached. It also shows when nothing is due, if the learner has any history.
4. **Phone order:** main task, next step, goal, this week, coming up, memory, activity. History is the least urgent, so it goes last.
5. **Gaps:** one value in the main column and one in the side column (20 and 36 px). On phones, one value for the whole page. AC-518 now says so.
6. **Before the study queue and forecast APIs exist:** "Coming up" is left out, not shown empty, and step 2 has no number (AC-548). EXP-05-FE adds both.

- **To reverse:** revert the UI-11 commit; the rename is part of it. Moving to A keeps the same blocks except the next step.

### D-37. In what order is the interface improved? (owner must confirm)

- **Choice:** as in `ui-direction.md`: contrast first, layout later. UI-01 and UI-05 are each split into a and b. The primary button colour (UI-01a) and the status colours (UI-02) are in separate commits, with before and after images.
- **Different from UI's proposal:** UI-08 moves up to right after UI-01a.
- **Colour values:** use table 3.1 of `ui-direction.md` instead of the colours in Research's report, because UI recalculated them and found them not good enough at the bottom edge of buttons and on pale backgrounds.
- **Why:** white text on the primary button reaches only about 2.4:1; the standard needs 4.5:1.
- **To reverse:** revert from the last item to the first.

### D-47. Add UI-08 (phones) and UI-09 (focus, inputs, faint text)?

- **Choice:** both.
- **Why:** at 375 px the sidebar takes almost the whole screen, so the app is hardly usable on a phone. BA read the code and saw no class that hides the sidebar on small screens; the figure of 47 px has not been measured in a browser. UI-09 is needed for keyboard use and readable inputs. These make existing parts usable; they are not new features.
- **To reverse:** revert the matching commit.

### D-48. Keep or delete the 9 unused interface files?

- **Choice:** delete them in a separate commit (UI-10), before changing colours, so no work is wasted on them.
- **Files:** `study-page`, `study-session-action-card`, `review-readiness-chart`, `daily-goal-widget`, `study-goal-consistency-chart`, `neon-gradient-card`, `highlighter`, `flashcard-review`, `flashcard-grade-buttons`.
- **Why:** BA searched all of `frontend/apps` and `frontend/packages`: 7 files are not imported anywhere. `flashcard-review` is used only by `study-page`, and `flashcard-grade-buttons` only by `flashcard-review`. `locale-display-behavior-refinement.md` mentions `flashcard-review.tsx`; the flashcard in use (`study-flashcard.tsx`) shows only one meaning in the chosen language, so no behaviour is lost. BA updates that document in FEAT-10.
- **To reverse:** `git revert` the deletion commit.

### D-49. How is the logo replaced?

- **Choice:** direction B, "Bright page": the letter L is the spine of a book and holds a quarter of a sun. BA chose it on 2026-12-24 after seeing UI's comparison images.
- **By criterion:**

| Criterion, in order | A. Penguin | B. Bright page | C. Sprouting word |
| --- | --- | --- | --- |
| Readable at 16 px | The penguin's face stays, the book is lost | The whole shape stays | The sprout blurs |
| Not like others | A vocabulary app and a book series also use a penguin | Lumen Labs also uses an L and light, with a different shape | Speech bubbles are very common |
| Fits word learning and the name Lumen | Only about reading | Has both book and light | Has learning, no light |
| One colour, two backgrounds | Many small details | Clearest | Recognisable |

- **On keeping the penguin:** direction A keeps what is familiar and friendly but loses on the first two criteria. The owner asked for a new identity, so dropping it is accepted. The illustrations and the plants carry the friendliness.
- **Limits:** the yellow shape alone looks like a pie chart, so it always goes with the letter L. UI only compared by eye and web search; no official trademark search was done.
- **To reverse:** revert the BRAND-02 commit; the old version is in `brand-old/`. Direction A still has all the files needed.

### D-69. What is the display name?

- **Choice:** only "Lumen"; "Lumen Learning" is removed from four places in the app. Done in BRAND-02.
- **Why:** "Lumen Learning" is the name of an active education company, and most of the app already says "Lumen".
- **The owner should know:** many other companies also use "Lumen". A trademark search should be done before a public release; renaming the product is the owner's decision.
- **To reverse:** change those four places.

### D-50. Which "home page" gets the banner?

- **Choice:** the sign-in page and the language page. No public landing page is made. The overview has no banner.
- **Why:** the app has no landing page; a visitor who opens `/` is sent to the language page or sign-in, so that is where they first see Lumen. In the overview, a banner would push today's reviews down, against UI-11.
- **To reverse:** if the owner wants a landing page, add a new item on a public route and reuse this banner.

### D-73. The banner text and the moving Silk background?

- **Choice:** approve UI's three new lines, in Vietnamese and English. The Vietnamese text is: "Học từ mới mỗi ngày. / Ôn đúng lúc sắp quên. / Nhớ được lâu hơn." (learn new words every day, review just before you forget, remember for longer). Remove the Silk background and its effect layers from the sign-in page; remove `three` and `@react-three/fiber` if nothing else uses them.
- **Why:** "Làm Chủ Ngôn Ngữ" ("Master the language") promises more than vocabulary learning; the three new lines say what the app does. Silk is heavy and only decoration.
- **To reverse:** revert the BRAND-03 commit.

### D-51. Which way do bugs found by QA go?

- **Choice:** QA reports to BA, BA classifies and assigns them, Lead passes them to the developer, QA checks again. The owner asked for this. Details are in "Bugs reported by QA" in `backlog.md`.
- **Why:** one place decides priority and corrects the spec, so developers do not guess.
- **To reverse:** let QA assign bugs with clear AC straight to developers.

## Dictation

### D-52. Are the answers hidden before submitting?

- **Choice:** yes, the detail API does not return the sentences. Exception: a lesson without an audio file must send the English sentence so the browser can read it aloud.
- **Why:** the answers are in the public response today. In a lesson without a file, anyone who opens the browser's tools can still see the sentence; this is accepted because it is only a fallback.
- **To reverse:** hide the lessons without files completely.

### D-53. Where is the dictation audio kept?

- **Choice:** 30 MP3 files in the repo, at most 15 MB.
- **Why:** a clean checkout must have working dictation at once, without installing a voice generator or using an outside service.
- **To reverse:** move the files to separate storage and change `mediaUrl`.

### D-54. How is it scored?

- **Choice:** word by word, in order. Capitals, punctuation, apostrophes and spaces are ignored. An empty sentence scores 0.
- **Why:** the goal is to hear the right words. Ignoring apostrophes means `its` and `it's` count as the same; accepted, because they sound the same. The downside is that `were` and `we're` also count as the same.
- **To reverse:** change the clean-up step, in one place.

### D-55. How much XP does dictation give?

- **Choice:** 1 XP per correct sentence, 1 minute per answered sentence, once per lesson per day.
- **Why:** the same level as reviewing cards (1 XP and 1 minute per card). The daily limit stops people from resubmitting a lesson they already know for XP.
- **To reverse:** change the constants or remove the daily condition.

### D-56. Submit sentence by sentence or the whole lesson?

- **Choice:** work sentence by sentence, submit the whole lesson once. Unfinished work is not kept when the page is closed.
- **Why:** it matches the existing API, and the score is written only once.
- **To reverse:** add an API that scores one sentence.

### D-57. Where do the dictation texts come from?

- **Choice:** AI writes both the text and the translation, labelled as not reviewed by a person.
- **Why:** a lesson needs sentences that form one situation; Tatoeba has only separate sentences, and the old data has fake translations and audio that does not match.
- **To reverse:** replace the content by `slug`; old scores are kept.

## Review of finished BE work (backend `d19f5c4`)

### D-59. What if an `ADMIN` edits a field that has a source?

**Extended** by `spec-admin.md` to definitions, examples, folders and topics. The limit below is closed by `D-131`: the editor can confirm an estimated level.

- **Choice:** agree with BE. Changing the CEFR level, IPA or audio drops the old source of exactly that field, and the new level is no longer an estimate. Sending the same value again keeps the source. Running the seed again does not overwrite a value an `ADMIN` edited.
- **Why:** keeping the old source would be wrong credit. When the value has not changed, nobody has confirmed it.
- **Limit:** the API has no way to confirm that an estimated level is right. Not needed yet, because there is no admin screen.
- **To reverse:** record the source as `ADMIN` instead of dropping the key.

### D-60. Are BE's other changes accepted?

| Change | Verdict |
| --- | --- |
| `/due` returns `cefrLevel` with `cefrLevelEstimated` | Agreed. An estimate label without the level is useless; the contract had left it out |
| The unique constraint on `term` replaced by `uq_words_term_lower` | Agreed. The new index blocks both exact duplicates and those that differ by case, so the old constraint is not needed |
| The Docker image needs the `migrations` folder | Agreed, assigned to BASE-03, but copying the folder is not enough to run it: the image has no `ts-node`. AC added |

- **Does the container run migrations by itself?** No. Several copies starting together, or a failing file, would stop the app from starting; whoever deploys runs a separate command first.
- **To reverse:** add the migration step to the container's start command.

### D-67. Where does BUG-04 filter by topic?

- **Choice:** add `topic` to `/due`, accepting an id or name like the folder word API. FE drops its second filter in the study session.
- **Why:** adding only a topic field and filtering in FE would still miss words when a folder has more than 500 cards. Two places filtering by two kinds of value is the root cause.
- **To reverse:** `topic` is optional; removing it does not affect other callers.

## Leaderboard, badges, activity

### D-61. Which XP decides the ranking?

- **Choice:** XP earned, not XP left. Add a column `totalXpEarned`; XP badges use it too.
- **Why:** a streak freeze costs 500 XP. Ranking by XP left would lower people who buy one, and they might never reach the 1,000 XP badge although they earned enough.
- **To reverse:** change the column used for ranking; `totalPoints` is not touched.

### D-62. How is a "week" counted, and what about ties?

- **Choice:** from 00:00 on Monday, by the server's day, the same for everyone. The overview uses the learner's day from MEM-04 on (`D-79`). Equal XP shares a rank and the next one is skipped (1, 1, 3); the streak does not break ties. People with 0 XP have no rank.
- **Why:** the streak stored in the DB may be out of date, so ranking by it would be wrong. If the server runs in UTC, the week starts at 7 a.m. on Monday in Vietnam; accepted, because everyone shares one ranking.
- **To reverse:** change the shared date function.

### D-63. What do others see of me on the leaderboard? (owner must confirm)

- **Choice:** name, avatar, rank and XP. No email; without a name, "Learner" is shown. The profile form has a line saying this in advance. There is no option to hide yet.
- **Why:** a leaderboard needs names to mean anything, and users can change their name. The name of a Google account is taken automatically at sign-up, so people must be told.
- **To reverse:** add an option to hide, or show "Learner" for everyone except oneself.

### D-64. Is recent activity shown line by line or grouped?

- **Choice:** grouped by day and type, in the backend.
- **Why:** each reviewed card is one line, so a session of 20 cards fills the first page. Grouping in FE would break the paging.
- **To reverse:** add a detail API per day; the original data is still there.

### D-65. Where do these three parts go?

- **Choice:** a separate "Achievements" page at `/achievements`, with three tabs.
- **Why:** UI-11 is reducing the overview to one main task; adding three blocks there would go against it. A separate page also does not wait for UI-11.
- **To reverse:** move each tab into the overview; the hooks and APIs can be reused.

### D-66. Which badges are shown?

- **Choice:** the six badges whose unlock condition is in the code, with progress. Once earned, a badge is not lost. `GRAMMAR_MASTER` and `VOCAB_NOVICE` are dropped.
- **Why:** nobody can earn those two; grammar is outside this phase. The date earned is not shown because it is not stored yet.
- **To reverse:** add a condition to the list in the domain and a row of badge data.

## Decisions from QA bugs

### D-68. How do people sign in locally without an email service?

- **Choice:** only when `NODE_ENV=development` and `RESEND_API_KEY` is not set, the sign-in code is written to the server log. Other environments must have the key. When sending fails, the API answers 503 instead of reporting success.
- **Why:** after BUG-06 is fixed, a machine without a key could not sign in, so nobody could complete the README.
- **To reverse:** remove the logging branch; anyone running locally must have a key.

### D-70. How is "Often missed" measured?

- **Choice (changed on 2026-12-24):** counted from the review log of the new algorithm, without a counter column.
- **Why:** a low mastery score may only mean the word is new. The number of wrong answers cannot be recovered from old data.
- **To reverse:** remove the "Often missed" card.

### D-71. Where do the covers of folders users create come from?

- **Choice:** the app draws them from the folder id, with no outside service (IMG-05).
- **Why:** today the folder id is sent to dicebear.com, and the image is lost when the outside network is cut.
- **To reverse:** should not be reversed.

### D-72. How is work split between two BE or two FE developers?

- **Choice:** BE by context, FE by kind of work. FE 1 keeps the shared interface and uikit; FE 2 does logic and new pages. BE 1 keeps `vocabulary`; BE 2 keeps `iam`, `notification`, `progress`, `material` and the foundation. Details in `backlog.md`.
- **Why:** all the work left for BE 1 is in `vocabulary`, so the two hardly share files. What can still conflict is migration numbers, which are reserved. The UI items follow each other in the same files, so they cannot be split between two FE developers.
- **To reverse:** give the items back to one person in the same order.

### D-90. When does a deleted folder leave the list? (changes AC-14)

- **Choice:** after the server confirms. The button waits, then the user returns to a list without the folder.
- **Why:** Delete exists only on the folder page, and the dialog stays open until the answer, so nobody could see the folder leave earlier. For something that cannot be undone, waiting is also more honest. The code stays as it is.
- **To reverse:** add Delete to the folder list; the early removal is already in `useDeleteFolder`.

### D-97. Which topic does a word have in a learner's own folder? (FEAT-09)

- **Choice:** none, unless that folder has its own topic for the card. The API returns `null`, no longer the topic of the shared word, and a study session puts these words in the default group.
- **Why:** a topic now belongs to a folder. The folder page never listed the shared word's topic for private folders, so showing one during study named a topic the learner could not open.
- **Empty topics after migration `0008`:** left as they are. One can appear when one card has only a Vietnamese topic name and another has the same name in both languages. No link is lost, old seed data has both names, and an admin can delete an empty topic. `0008` has already run, so it is not edited.
- **To reverse:** return the shared topic again from the system folder that holds the word.

### D-180. Which item makes the app refuse to start with unconverted progress? (AC-185)

- **Choice:** MEM-02, in the same commit that moves the app to the new states. It is not a fault of MEM-03.
- **Why:** until MEM-02 the app still reads and writes `vocab_user_progress`. Refusing earlier would stop an app that works. After MEM-02, starting without the conversion would show learners as if they had learned nothing.
- **The test is "rows exist and no conversion is recorded"**, not "a word has no state": words that were never started get no state on purpose.
- **To reverse:** remove the check at startup; the command stays.

### D-181. Must two conversions at the same time be prevented?

- **Choice:** no. It is written down as a known limit.
- **Why:** one person runs the command by hand with the app stopped. QA saw one run stop with a duplicate key error while the data stayed correct, and running again is safe.
- **To reverse:** take a Postgres advisory lock at the start of the command, as the migration command does.

### D-182. Is the last active day stored as a day or a moment? (MEM-04)

- **Choice:** as a day. `learning_profiles.lastActivityDate` becomes a `date` in migration `0005`. The dashboard API still returns a moment: the start of that day in the account's time zone.
- **Why:** a stored moment falls on another day after the time zone changes, so one day could count twice in the streak. Keeping the API value a moment does not break the current web app.
- **To reverse:** the SQL at the top of `0005`. The time of day is lost, but nothing uses it.

### D-183. What does "Log out" do when the server cannot be reached? (BUG-27)

- **Choice:** it signs out on this device anyway, after at most 5 seconds. The refresh token is deleted, not kept for a later try.
- **Why:** on a shared machine, staying signed in is the greater risk. Keeping the token to try again would leave on the device the thing that must go.
- **Limit:** the session stays on the server until it expires, but no one has its token. From EXP-04 on, it can be ended from the device list on another device.
- **To reverse:** keep the person signed in and show an error with retry.

### D-184. Does the app store alt text for vocabulary images?

- **Choice:** no. There is no new field and no migration. These images get an empty `alt` wherever the word, name or meaning is written beside them (AC-586). The 336 alt texts stay in `image-sources/manifest.json` as a record.
- **Why:** everywhere the app shows these images today, that text is there, so the image adds nothing a screen reader needs. Reading "watch, a round watch with a strap" would repeat the word. The texts exist only in English, while the app opens in Vietnamese, and images added in the admin app would have none.
- **To reverse:** when a screen needs an image to be understood by itself, add a text in both languages with a migration, and an input in the admin app.

### D-185. What happens to the images of `watch` and `swing`?

- **Choice:** they are not attached, and the order of the definitions stays.
- **Why:** an image belongs to the whole word and appears beside its first definition. For both words that is a verb ("xem", "đu đưa"), while the image shows a wristwatch and a playground swing. The verb is the meaning to learn first, so the order should not follow the image. An image per definition would need a new field for two words.
- **To reverse:** the files and their rows in `curated/images.tsv` stay. Each row names its definition, so the image can be attached if that definition becomes the first.

### D-186. Who translates the errors of the API? (BUG-30)

- **Choice:** the interface, by `code`. The backend keeps one English `message` for developers.
- **Why:** the codes are stable and part of the contract, the texts then sit with all other texts of the interface, and each app can word them for its own readers. Translating in the backend would mean a second dictionary.
- **To reverse:** translate `message` in the exception filter from the `Api-Language` header, which the web app already sends.

### D-187. May the admin app use `@fontsource/be-vietnam-pro`?

- **Choice:** yes, approved by Lead, for the admin app only. Licence: SIL OFL 1.1. The files are served by the app itself; the browser loads nothing from another site.
- **Why:** it is the font of the web app, which gets it through `next/font`. The admin app does not use Next.
- **Condition:** the licence text with the copyright line ships with the app, as `packages/uikit/src/icons/LICENSE-lucide.txt` does for the icons.
- **To reverse:** remove the package and use the font of the device.

### D-188. Does `DELETE /admin/media/:id` return `usages[]` in its 409 response? (AC-306)

- **Choice:** no. `DELETE /admin/media/:id` returns `409 MEDIA_IN_USE` with the standard error shape, and the admin UI lists the file's uses from `GET /admin/media/:id` (`usages[]`, already loaded in the detail panel or fetched on 409).
- **Why:** the API contract table already puts `usages[]` `{ type, id, label }` on `GET /admin/media/:id` and specifies no custom body on `DELETE /admin/media/:id`. Keeping 409 standard avoids ad-hoc error payload parsing while still showing the admin every place the file is used.
- **To reverse:** attach `usages[]` to the `MEDIA_IN_USE` exception details in `DeleteMediaHandler` and read it in `ADM-FE-07`.

### D-189. Does ADM-FE-11 (import and export UI) have acceptance criteria? (BA audit 2026-12-26)

- **Choice:** yes. `spec-admin.md` AC-344 to AC-352 and AC-364 (also listed in the ADM-FE-11 backlog row) are sufficient to assign ADM-FE-11 to FE 2 after ADM-FE-04. No owner clarification is needed.
- **Why:** a `lumen-fe2` handoff note marked ADM-FE-11 "blocked pending owner clarification because this backlog does not define its acceptance criteria". That note refers to an older backlog version on the diverged `lumen-fe2` root branch; the current `spec-admin.md` defines the import preview/commit, export, and invalid-row behaviour.
- **To reverse:** record a spec gap in `spec-admin.md` first, then re-route the item (bug flow, `D-51`).

### D-99. How are the gaps found while writing the privacy page closed?

BA-2 compared the page with the code and found seven gaps (`content/privacy-evidence.md`).

| Gap | Choice | Where |
| --- | --- | --- |
| Google picture stays after deletion, with the Google id in its name | Random names from now on. The account records the key of its own file, and only that file is deleted, when the picture is replaced or removed or the account is deleted | BUG-24, EXP-03-BE, ADM-BE-06 |
| Expired sessions keep the IP address and device for ever | A daily job deletes them | EXP-04-BE |
| Google's script on every page | Only on the sign-in page | BUG-22 |
| Fixed addresses at `lumen.app` | The sender is a setting. No support address in emails until the `supportEmail` setting exists | BUG-21 |
| Whole errors in the log | Only what is needed to find the fault, plus a request id | BUG-23 |
| Export lacks the Google id and lock details | The Google id is added. Lock time and reason are left out: unlocking clears them, so they are always empty for a person who can export. A locked person asks by email | EXP-03-BE |
| "Khiên đóng băng" in the app | Already AC-567 | FEAT-05 |

- **Why the key and not the address:** a person can type any picture address in the profile. Deleting "the file at that address" would let someone delete another person's picture.
- **Why the database message is not logged:** it can hold the value that was refused, such as an email.
- **Existing files:** files already stored keep their old name until they are deleted. No production data was looked at.
- **To reverse:** each item by itself; `0020` only adds a column.

### D-98. Does the account deletion dialog get a Cancel button?

- **Choice:** no. The project rule stays without an exception: a dialog closes with X, `Escape` or a click outside.
- **Why:** the button would protect against a slip, and other steps already do that. Deleting takes a second dialog and a 6-digit code from the learner's email, "Delete for good" works only after six digits, and every way of closing leaves the account unchanged. An exception here would invite the same request for smaller deletions.
- **To reverse:** add the button to both dialogs, and the exception to the frontend rules.

### D-91. What happens to the unused service worker? (BUG-20)

- **Choice:** delete `use-pwa.ts`, `app/sw.js/route.ts` and `offline.html`. Keep the manifest.
- **Why:** nothing registers it, and once registered it breaks `/` and `/login`. The git history shows no call to `usePWA`. If a browser did register it, a 404 at `/sw.js` makes that browser drop it at its next update check.
- **Limits:** opening the app without a connection is not supported. Study results waiting on the device (MEM-05) do not need it.
- **To reverse:** revert the commit, and fix the redirects in the cache before registering.

### D-85. What is a valid word entry? (BUG-13)

- **Choice:** trim both ends, merge several spaces in the middle into one, then check. 1 to 100 characters. Duplicates are checked on the cleaned value.
- **Why:** `uq_words_term_lower` ignores only case, so it does not see extra spaces. 100 characters are enough for phrases and short enough not to break the interface.
- **To reverse:** change the constants in the DTO.

## Technical defaults

BA agrees with the defaults at the end of `projects/lumen.md`.

| Id | Choice | Why | To reverse |
| --- | --- | --- | --- |
| D-20 | Hooks return unwrapped data; services return `BaseResponse` | Components need not know the response structure | Change hook by hook |
| D-21 | `useRouter` comes from `@/shared/i18n/routing` | Keeps the language when changing pages | Change the import |
| D-22 | New FE mappers take `raw: any` like the existing code; no bulk change. This exception does not apply to the backend | Follows the existing pattern and limits changes outside the scope | Make a separate item to clean up types |
| D-23 | New response DTOs follow the style of their context | Each context is consistent within itself | Make a separate item to standardise |
| D-24 | New `progress` handlers go through a port and repository | It is the project's DDD | Should not be reversed |
| D-25 | Local: FE 3000, BE 8080 | Matches both sample env files and avoids a port clash | Change the sample env files and README |
| D-26 | Add the command `db:up` | The README tells people to use it but it did not exist | Change the README instead of adding the command |
| D-27 | Tokens are returned in the body and sent as Bearer. The backend does not read tokens from cookies (`D-58`) | Moving to cookies affects all of sign-in | Make a separate security item |
| D-28 | No migration, seed or deployment on production | The owner asked for local work only | The owner approves and runs it |
