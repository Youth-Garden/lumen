# Spec: dictation (FEAT-02, FEAT-03)

API contract, scoring and storage columns: "Dictation" in `api-contract.md`.
Feature document: `documents/features/daily-dictation.md`. Decisions: `D-02`, `D-52` to `D-57`.
Code read at backend `cb5ac08`, frontend `336cb12`. Path abbreviations as in `spec.md`.

## Goal

Learners listen to English one sentence at a time, type it, and see at once which words they got wrong. The work counts towards XP, the streak and the daily goal.

## Scope

- Lesson list, filtered by CEFR level.
- Exercise page: listen sentence by sentence, replay, type, submit, see the result, do it again.
- APIs for the list, the detail and submitting. Scoring is done in the backend.
- XP and the day's activity.
- The structure of the 30 lessons loaded by SEED-07.

## Out of scope

- Playback speed, letter-by-letter hints, searching lessons.
- Reviewing earlier attempts in detail. Only the score of each attempt is stored, and the best score is shown.
- Keeping unfinished work when the page is closed.
- Badges for dictation, videos, reading passages.
- An admin screen for entering lessons.

## Roles and access

| Action | Guest | Learners and admins |
| --- | --- | --- |
| See the list, open a lesson | No (401) | Yes |
| Submit, see scores | No (401) | Yes, own scores only |

## Current state

- **Answers are exposed:** `GET /materials/:id` is a public API and returns every `transcripts[].text`.
- **Input checks:** `SubmitDictationDto` has no rules; missing `answers` gives a 500 error.
- **Wrong scoring:** it compares character by character; the partial score only counts words that appear, ignoring order; an empty sentence does not count towards the score if it is not sent.
- **No XP:** it writes only `activity_logs`, not `activities`, so it does not count towards the daily goal.
- **FE:** the old page was removed in `bfb964f`. `WEB/services/material`, `RouteEnum.DICTATION`, metadata and the `Dictation` text group remain. The data types treat bilingual text as `string` and the list as an array, which does not match the API.
- **Data:** 12 lessons share one file, `Example.ogg`, which does not match the text.

## Main flow

1. Open "Nghe chép" in the menu, choose a level (optional), choose a lesson.
2. The exercise page shows one sentence at a time: a listen button, an input, "Câu 3/8", and previous and next buttons.
3. Pressing listen plays exactly that sentence, then stops. Replays are unlimited.
4. Enter goes to the next sentence. On the last sentence, the main button is "Nộp bài".
5. Result: score, number of correct sentences, XP received; for each sentence the comparison, the correct sentence and the translation.
6. Do it again or go back to the list.

## Requirements

### Backend (FEAT-02)

- AC-38: When a guest calls any of the three dictation APIs, then the answer is 401.
- AC-39: When opening a lesson that has an audio file, then no field of the response contains the sentence text or its translation.
- AC-40: When opening a lesson without an audio file, then each sentence has `speechText`; the sentence text appears in no other field.
- AC-41: When viewing the list, then it has the number of sentences, the duration and that person's own best score; lessons without sentences and old lessons without a `slug` are absent. The order does not change between loads.
- AC-42: When the typed text differs from the original only in capitals, punctuation, apostrophes or extra spaces, then the sentence scores 100.
- AC-43: When the original is "Sure, what do you need?" and the learner types "sure what you needs", then the score is 60, "do" is missing and "need" is wrong.
- AC-44: When all words are typed but in a different order, then the score is not 100.
- AC-45: When a sentence is left empty or not sent, then it scores 0 and still counts towards the lesson score.
- AC-46: When even one word is still wrong, then the lesson score is below 100.
- AC-47: When `answers` is missing, all sentences are empty, a sentence is repeated, a text is over 500 characters or a type is wrong, then the answer is 400 and nothing is saved.
- AC-48: When sending a sentence that is not in the lesson, then the answer is 404 `MATERIAL_TRANSCRIPT_NOT_FOUND` and nothing is saved.
- AC-49: When submitting a lesson for the first time that day, then XP equals the number of fully correct sentences, minutes equal the number of answered sentences, and there is exactly one `dictation_completed` activity.
- AC-50: When submitting the same lesson again that day, then the score is saved and the best score is updated if higher, but there is no more XP, minutes or activity. The same holds for two requests arriving together.
- AC-51: When the first lesson of the day is submitted with no correct sentence, then XP is 0 but the streak is still kept.
- AC-52: When submitting dictation and reviewing words at the same time, then no part of the total XP is lost.

### Frontend (FEAT-03)

- AC-53: When opening the menu on a computer or a phone, then it has the item "Nghe chép"; the item is marked as current on both the list and the exercise page.
- AC-54: When choosing a level, then the list is filtered by it and the choice is still in the page address after a reload.
- AC-55: When pressing listen, then it plays the current sentence from start to end, with no sound from the next sentence. Pressing again replays from the start of the sentence.
- AC-56: When changing sentence, submitting or leaving the page, then the audio stops.
- AC-57: When the lesson has no file, then the browser reads `speechText` with an `en-US` voice, and a line says that the browser's computer voice is in use.
- AC-58: When the lesson has no file and the browser cannot read aloud, then a message replaces the listen button and the lesson cannot be submitted.
- AC-59: When there is a file but it fails to load, then an error and a retry button appear; the typed text is kept. It does not switch to the browser voice by itself.
- AC-60: When typing, then the browser does not autocorrect, suggest or underline spelling mistakes.
- AC-61: When pressing Enter while a Vietnamese input method is composing a word, then it does not go to the next sentence.
- AC-62: When going to another sentence and coming back, then the typed text is still there.
- AC-63: When submitting with some sentences empty, then a confirmation states how many are empty. When all are empty, the submit button is disabled.
- AC-64: When submitting is in progress, then the button is locked. When it fails, the answers are kept and can be submitted again.
- AC-65: When leaving the page after typing but before submitting, then a confirmation appears. After submitting it does not.
- AC-66: When viewing the result, then correct, wrong, missing and extra words can be told apart by text or symbols, not only by colour; a screen reader reads each kind.
- AC-67: When 0 XP is received because the lesson was already done that day, then the result screen says why.
- AC-68: When opening the overview after submitting, then XP, streak and minutes are up to date.
- AC-69: When using a 375 px screen or only the keyboard, then a whole lesson can be completed.

### Data (SEED-07)

- AC-70: When counting lessons, then there are 30, with 5 per level and 5–8 sentences each, and no repeated `slug`.
- AC-71: When checking each sentence, then it has no digits, symbols, abbreviations or words spelled differently in British and American English; it has a Vietnamese translation that differs from the English sentence.
- AC-72: When listening from `startTime` to `endTime`, then the whole sentence is heard, and only that sentence.
- AC-73: When the outside network is off on a clean checkout, then all 30 lessons still play.
- AC-74: When loading the data again, then the `id` of lessons and sentences does not change and learners' old scores are intact.

## Interface states

| Place | Loading | Empty | Error | No access |
| --- | --- | --- | --- | --- |
| List | Skeleton with the grid's layout | No lessons: empty-state image and a short sentence. Nothing matches the filter: names the level and offers a clear-filter button | Existing error state with a retry button | 401 leads to sign-in |
| Exercise page | Skeleton of the sentence area | Lesson without sentences: same as not found | 404 or a malformed id: not-found page with a button to the list. Other errors: retry button | 401 leads to sign-in, then back to the same lesson |
| Listen button | Waiting state until the file is ready | As AC-57, AC-58 | As AC-59 | Does not apply |
| Submitting | Button locked, text "Đang chấm" | As AC-63 | `CoreService` shows one message | 401 leads to sign-in |

## Required approach

- BE: scoring is a pure function in `CTX/material/domain`, with unit tests for every example in the contract. Saving goes through the repository; scoring is not in the repository as it is today.
- BE: `material` publishes `DictationCompletedEvent` after saving; `progress` listens and adds XP in the same safe way as ENG-BE-02. The two contexts do not call each other directly.
- BE: change the tables by migration before DATA loads SEED-07.
- FE: put it in `WEB/features/dictation`; use the existing `RouteEnum.DICTATION` and `DICTATION_EXERCISE`; reuse the `Dictation` text group and delete keys no longer used.
- FE: share the browser reading code with `use-pronunciation.ts`; do not write a second version. Reuse the leave-page confirmation and the back-button hook of the study session; move them to `shared` if needed.
- FE: change `WEB/services/material` to the new contract: bilingual text through `toI18nString`, the list through `pagingMapper`. The sentence input does not need `useZodForm`, because it is a single field with no input errors.
- UI: the exercise page has one main action and no nested cards. Result colours use the tokens from UI-02.

## Effect on existing features

- `GET /materials` and `GET /materials/:id` are no longer public and change structure. No FE screen calls them today.
- The overview, heatmap and streak also include dictation activity.
- FE shows every unknown activity type as dictation (`WEB/services/progress/progress.mappers.ts:15`). FEAT-05 fixes this.
- Old lessons without a `slug` are hidden from the list but not deleted.

## Decisions

Settled by BA on 2026-12-24: `D-52` to `D-57` in `decisions.md`. The owner has allowed work to go ahead without waiting for approval of the feature document.
