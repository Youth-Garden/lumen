# Feature Plan: Daily Dictation

> **Newer spec:** the current rules are in [spec-dictation.md](../../docs/plans/lumen-complete/spec-dictation.md). Where the two differ, the new document wins.

> **Status**: Approved
> **Author**: BA
> **Date**: 2026-12-24
> **Target Module**: `backend/src/contexts/material`, `backend/src/contexts/progress`, `frontend/apps/web/src/features/dictation`

The product owner approved building this feature without a separate document review.

---

## 1. Overview & Objectives

Daily Dictation trains active listening. A learner plays one English sentence at a time, types what they hear, submits the whole lesson, and sees which words were correct, wrong, missing, or extra.

The README lists dictation as a core feature, but the previous screens were removed and the remaining API exposes the answers, accepts invalid input, and awards no progress. This plan brings the feature back end to end.

---

## 2. Requirements & Scope

### Functional Requirements

- [ ] List audio lessons with CEFR level, sentence count, duration, and the learner's best score. Filter by level.
- [ ] Play, replay, and type one sentence at a time. Submit the whole lesson once.
- [ ] Never return the sentence text before submission when the lesson has an audio file.
- [ ] Grade by word, in order, ignoring case, punctuation, apostrophes, and extra spaces.
- [ ] Show the score, a word-by-word comparison, the original sentence, and its translation.
- [ ] Award 1 XP per fully correct sentence and 1 study minute per answered sentence, once per lesson per day.
- [ ] Fall back to browser speech when a lesson has no audio file.
- [ ] Ship 30 lessons: five per CEFR level, each with 5 to 8 sentences.

### Non-Functional Requirements

- **Offline assets**: Lesson audio is served from the web app. No external service is required.
- **Audio size**: Mono MP3, at most 500 KB per lesson and 15 MB in total.
- **Consistency**: Concurrent submissions never award the same lesson twice in one day and never lose XP.
- **Type safety**: No `any` in the backend. Frontend mappers follow the existing service conventions.
- **Accessibility**: The full flow works with a keyboard and at 375 px. Result states do not rely on color alone.

### Out of Scope

- Playback speed control, letter hints, and lesson search.
- Detailed history of past attempts and saving unfinished answers.
- Dedicated badges, video lessons, and reading lessons.
- Admin screens for creating lessons.

---

## 3. UI/UX Specifications (Frontend)

### Routes and Navigation

- `/dictation` shows the lesson list. `/dictation/:id` shows the exercise and its result.
- The main navigation gets a "Dictation" item on desktop and mobile.

### Lesson List

- The level filter is stored in the URL query.
- Each lesson shows its title, level, sentence count, duration, and best score if there is one.

### Exercise

- One sentence is active at a time, with a play button, an input, the position in the lesson, and previous/next actions.
- Playback stops at the end of the active sentence and on navigation, submission, or unmount.
- Enter moves to the next sentence, except while an input method is composing text.
- The input disables autocorrect, autocapitalize, autocomplete, and spell check, because these reveal answers.
- Submitting with blank sentences asks for confirmation. Submitting with every sentence blank is disabled.
- Leaving with unsubmitted answers asks for confirmation.

### Audio Behavior

| Situation | Behavior |
| :--- | :--- |
| Audio file available | Play the segment between `startTime` and `endTime` |
| Lesson has no audio file | Read `speechText` with an `en-US` browser voice and tell the learner |
| No audio file and no browser speech support | Explain that audio is unavailable and disable submission |
| Audio file fails to load | Show an error with a retry action and keep all typed answers |

### Result

- Show the score, correct sentence count, and XP earned. Explain a zero reward when the lesson was already rewarded that day.
- Mark each word as correct, wrong, missing, or extra using a symbol or text in addition to a color token.
- Label AI-written translations that no person has reviewed.

### Design System Alignment

- Use existing UIKit components, variants, and tokens. Do not nest cards.
- Keep all interface copy in `en.json` and `vi.json`, and read dynamic text through `i18nText`.
- Provide loading, empty, filtered-empty, error, and not-found states.

---

## 4. Architecture & Technical Contracts

### API

All endpoints require authentication.

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/materials` | Paginated lessons, filtered by `type` and `level` |
| `GET` | `/api/materials/:id` | Lesson with `sentences[]`, without answers |
| `POST` | `/api/materials/dictation` | Grade a lesson and return the full result |

- `GET /api/materials/:id` returns `speechText` only when `mediaUrl` is `null`.
- Lessons without a `slug` or without sentences are not listed and return 404.
- Errors: `VALIDATION_ERROR` (400), `MATERIAL_NOT_FOUND` (404), `MATERIAL_TRANSCRIPT_NOT_FOUND` (404).

### Grading Algorithm

1. Normalize both texts: Unicode NFKC, lowercase, remove apostrophes, replace hyphens and other punctuation with spaces, collapse spaces, and split into words.
2. Align the words with a longest common subsequence. Matched words are `CORRECT`. On ties, choose the earliest match in the original sentence.
3. Between matches, pair the remaining words in order as `WRONG`. Unpaired original words are `MISSING`; unpaired typed words are `EXTRA`.
4. Sentence score: `floor(100 * correct / max(originalWords, typedWords))`. A blank sentence scores 0.
5. Lesson score: `floor(sum of sentence scores / number of sentences)`. Omitted sentences count as blank.

Example: for "Sure, what do you need?", the answer `sure what you needs` scores 60. "do" is missing and "need" is wrong.

### Rewards

- The Material context publishes `DictationCompletedEvent` after saving a rewarded attempt.
- The Progress context records one `dictation_completed` activity and updates the learning profile with the same concurrency protection as flashcard reviews.
- `activity_logs.rewardedOn` and a unique index on (`userId`, `materialId`, `rewardedOn`) prevent duplicate rewards. Later attempts that day store `NULL`.

### Database Schema

| Table | Change |
| :--- | :--- |
| `materials` | Add unique `slug`, `sources` (JSONB), and `translationStatus` |
| `transcripts` | Add a unique index on (`materialId`, `sequenceNumber`) |
| `activity_logs` | Add `rewardedOn` and its unique index |

### Frontend

- `services/material` returns typed data through mappers. Lists use the shared paging mapper.
- TanStack Query hooks invalidate material and progress queries after submission.
- Browser speech is shared with the existing pronunciation hook.

---

## 5. File Change Matrix

| Action | File Path | Purpose |
| :--- | :--- | :--- |
| `[NEW]` | `backend/migrations/` | Dictation columns and indexes |
| `[NEW]` | `backend/src/contexts/material/domain/` | Pure grading function and unit tests |
| `[MODIFY]` | `backend/src/contexts/material/application/` | DTO validation, submission handler, responses |
| `[MODIFY]` | `backend/src/contexts/material/infrastructure/` | Entities, list and detail queries, attempt storage |
| `[MODIFY]` | `backend/src/contexts/material/presentation/http/material.controller.ts` | Require authentication, update contracts |
| `[NEW]` | `backend/src/shared/domain/events/dictation-completed.event.ts` | Cross-context event |
| `[NEW]` | `backend/src/contexts/progress/application/event-handlers/dictation-completed.listener.ts` | XP, streak, and activity |
| `[MODIFY]` | `backend/src/seed/` | 30 lessons in the versioned dataset |
| `[NEW]` | `frontend/apps/web/public/audio/dictation/` | Lesson audio |
| `[MODIFY]` | `frontend/apps/web/src/services/material/` | Types, mappers, registry, and service |
| `[NEW]` | `frontend/apps/web/src/features/dictation/` | Pages, components, hooks, and utilities |
| `[NEW]` | `frontend/apps/web/src/app/[locale]/(dashboard)/dictation/` | List and exercise routes |
| `[MODIFY]` | `frontend/apps/web/src/features/dashboard/components/` | Navigation item |
| `[MODIFY]` | `frontend/apps/web/src/shared/i18n/messages/` | Copy in English and Vietnamese |

---

## 6. Implementation & Quality Verification Checklist

- [ ] Backend lint, type check, tests, and build pass.
- [ ] Frontend lint, type check, tests, and build pass.
- [ ] Unit tests cover normalization, alignment, blank answers, repeated words, and word order.
- [ ] Tests confirm that lesson details never expose answers when audio exists.
- [ ] Tests confirm one reward per lesson per day, including concurrent submissions.
- [ ] Running the seed twice keeps lesson and sentence IDs and past scores.
- [ ] Every lesson plays with external network access disabled.
- [ ] No hardcoded interface text, manual button styling, or files over the project line limits.

---

## 7. Risks & Technical Considerations

- **Visible answers in fallback mode**: Browser speech needs the sentence text, so a learner can inspect it. This applies only to lessons without an audio file.
- **Forgiving apostrophes**: Removing apostrophes makes "its" and "it's" equal, and also "were" and "we're". This keeps grading focused on listening.
- **Segment accuracy**: Browser time events are coarse. Lessons need at least 0.6 seconds of silence between sentences.
- **Autoplay rules**: Browsers may block sound before the first interaction, so the first sentence always starts from a button press.
- **Voice quality**: Lesson audio is synthetic. Review sample lessons before generating the full set.
- **Data order**: The migration must run before lessons are loaded.
