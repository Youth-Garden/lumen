# API contract

Goes with `spec.md` and the other `spec-*.md` files. Common prefix: `/api`.

## Common conventions

- Response: `{ code, message, data, errors? }`. `message` is English, for developers; the interface chooses its text by `code` (`D-186`). `errors` lists errors by input field. A nested field is written with dots, for example `definitions.0.pronunciation`.
- Authentication: `Authorization: Bearer <accessToken>`. Tokens are still returned in the body.
- Bilingual text (`I18nString`): `{ en: string, vi?: string }`.
- Time: ISO 8601, UTC.
- Pagination: `page` starts at 1, default 1; `limit` defaults to 20, **at most 500**. Above that: 400 `VALIDATION_ERROR`. `page` is at most 1,000,000, and both are whole numbers from 1. The highest value FE uses today is 500.
- Every id sent in the path, query or body of the vocabulary API (`:id`, `folderId`, `flashcardId`, `wordId`) must be a uuid. A malformed id answers 400 `VALIDATION_ERROR`, not 500. `topic` accepts an id or a name, so this does not apply to it.
- When a page is opened with a malformed id, FE shows the not-found page, as for 404.
- FE features do not show errors themselves; `CoreService` shows one message.

Common errors for every API that needs sign-in:

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Bad body or query | Error under the field in a form; otherwise a message |
| 401 | `UNAUTHORIZED` or `HTTP_ERROR_401` | Token missing or expired | Refresh the session once; if that fails, go to sign-in |
| 500 | `INTERNAL_ERROR` | Unexpected error | General error message |

---

## GET /api/iam/me

**Access:** signed in.

**Request:** no parameters.

**Response 200**, `data` is `User`:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid | |
| `email` | string | |
| `role` | `ADMIN` or `USER` | |
| `fullName` | string or null | |
| `avatarUrl` | string or null | |
| `phone` | string or null | **New** |
| `createdAt` | datetime | |

The `user` object in sign-in responses has the same fields.

**Errors:** common errors.

## PUT /api/iam/profile

**Access:** signed in, own profile only.

**Request**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `fullName` | string | No | Trimmed, 1–100 characters; `null` is not accepted |
| `avatarUrl` | string or null | No | `http`/`https` URL, at most 2048 characters |
| `phone` | string or null | No | Trimmed; digits only, with an optional leading `+`; 8–15 digits |

- Field not sent: unchanged.
- `null` for `avatarUrl` or `phone`: removes the value.
- FE turns an empty field into `null` before sending. An empty string answers 400.

**Response 200:** `data` is the full `User` after saving. FE must declare a mapper for this API.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | A field breaks its limits | Error under that field, the form stays open |
| 404 | `AUTH_USER_NOT_FOUND` | The account no longer exists | Error message |

---

## POST /api/iam/email-otp/send

**Access:** public.

**Request:** `{ email, language? }`. `language` is `vi` or `en`, the language of the sign-in page; without it the email is Vietnamese. Another value is 400 (BUG-21).

**Response 201:** no data. Returned only after the email service has accepted the message (BUG-06).

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Malformed email | Error under the field |
| 429 | Unchanged | Sent too many times | Message |
| 503 | `AUTH_EMAIL_SEND_FAILED` | The email service fails or takes over 10 seconds | Message, stay on the email step |

---

> The next three endpoints are removed by MEM-02. See "Study and memory".

## POST /api/vocabulary/words/flashcards/review

**Access:** signed in; the card is in a system folder or the caller's own folder.

**Request**

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `flashcardId` | uuid | Yes | The card id, not the word id |
| `isCorrect` | boolean | Yes | Also required in a batch; missing answers 400 |
| `isFastTrackKnown` | boolean | No | Go to level 5 |
| `isFastTrackTempMemory` | boolean | No | Go to level 2 |
| `isResetToUnlearned` | boolean | No | Go to level 0 |

Priority when several flags are set: reset, known, temporary memory, then `isCorrect`. To reset, FE sends `isCorrect: false` and `isResetToUnlearned: true`.

**Response 201:** no data. FE reloads the word list, folders, due words, overview and progress.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 404 | `VOCAB_FLASHCARD_NOT_FOUND` | The card does not exist or is in someone else's private folder | Message, restore the old level |

## POST /api/vocabulary/words/flashcards/review-batch

**Access:** as above, applied to each card.

**Request:** `{ reviews: ReviewItem[] }`, 1 to 500 items. `ReviewItem` has the fields of the single review API. Each `flashcardId` appears once; duplicates answer 400.

**Response 201:** no data. Everything is saved or nothing is.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Empty list, over 500, duplicate card or missing `isCorrect` | Message, keep unsent results |
| 404 | `VOCAB_FLASHCARD_NOT_FOUND` | A card does not exist or is not allowed | Message, keep unsent results |

---

## GET /api/vocabulary/words/due

**Access:** signed in. Returns only cards in system folders or the caller's own folders.

**Request (query)**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `folderId` | uuid | No | A system folder or the caller's own |
| `topic` | string | No | Topic id or name (English or Vietnamese), as in the folder word list. Needs `folderId` |
| `includeNew` | boolean | No | Default `false` |
| `page`, `limit` | integer | No | Common conventions |

**Response 200:** `data` is an array of `DueWord` and keeps the existing fields: `flashcardId`, `wordId`, `term`, `folderId`, `folderName`, `masteryScore`, `level`, `isWilted`, `learningStep`, `reviewCountAtCurrentLevel`, `intervalDays`, `nextReviewAt`, the phonetic and audio fields, `imageUrl`, `definitions`. SEED-02 adds `cefrLevel` (string or null) and `cefrLevelEstimated` (boolean). This API returns an array without a total. From SEED-02, `definitions[]` includes `examples[]`, in the same shape as the folder word list.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | `folderId` does not exist or is someone else's private folder | Not-found page |
| 400 | `VALIDATION_ERROR` | `topic` without `folderId` | Message |

A topic that is not in the folder returns an empty array.

`GET /api/vocabulary/words/flashcards/due` is removed from the code; that path never worked.

## GET /api/vocabulary/words/overview

**Access:** signed in.

**Request:** no parameters.

**Response 200:** same shape. Every number and the often-missed list count only cards in system folders or the caller's own folders, under the same condition as `/due`. Old progress on cards the caller can no longer see stays in the database but is not counted.

From BUG-05, `frequentlyMissedWords` contains only words answered wrong at least once. `errorRate` is an integer from 1 to 100: wrong answers divided by answers. With no such word it returns `[]`.

**Errors:** common errors.

## GET /api/vocabulary/words/folders/:id

**Access:** signed in; a system folder or the caller's own.

**Request:** `id` is a uuid in the path.

**Response 200:** `data` is the folder detail, same shape. `isSystem` is `true` for everyone, including the creator, when the folder has `isSystem` or a `category`. The folder list uses the same rule.

**Errors:** 404 `VOCAB_FOLDER_NOT_FOUND` when it does not exist or is someone else's private folder. FE shows the not-found page.

## GET /api/vocabulary/words/folders/:id/topics

**Access:** signed in; a system folder or the caller's own.

**Request:** `id` is a uuid in the path.

**Response 200:** `data` is an array of topics, same shape.

**Errors:** 404 `VOCAB_FOLDER_NOT_FOUND`, as for folder detail.

## GET /api/vocabulary/words/folders/:id/words

**Access:** signed in; a system folder or the caller's own.

**Request (query):** `topic` (string, optional, topic id or name), `page`, `limit`.

**Response 200:** `data` is a page in the existing pagination shape. In each item, `id` is the **card id** and `wordId` is the word id. `topic` is the topic of this folder, or `null` when the card has none (`D-97`); the same holds wherever a card is returned.

**Errors:** 404 `VOCAB_FOLDER_NOT_FOUND`, as above.

`GET .../folders/:id/flashcards` is removed from the code; that path never worked.

## GET /api/vocabulary/words/topics

**Access:** signed in. Returns only topics in system folders or the caller's own folders.

**Request (query):** `search` (string, optional), `page`, `limit`.

**Response 200:** `data` is an array of topics, same shape.

**Errors:** common errors.

---

## DELETE /api/vocabulary/words/folders/:id

**Access:** the folder's creator.

**Request:** `id` is a uuid in the path.

**Response 200:** no data. FE reloads folders, overview and due words.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 403 | `VOCAB_NOT_FOLDER_OWNER` | System folder | Message, the folder reappears |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Does not exist, or belongs to someone else | Message, reload the list |

The 403 also applies to the account that created that system folder.

`DELETE /api/vocabulary/words/flashcards/:id` uses the same 403 and 404 rules. For a card in someone else's private folder the code is `VOCAB_FLASHCARD_NOT_FOUND`.

## PUT /api/vocabulary/words/folders/:id

Access is done in FIX-BE-02; the request part in FEAT-01.

**Access:** the folder's creator; nobody can edit a system folder through this API.

**Request**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `name` | string | No | Trimmed, 1–100 characters; `null` is not accepted |
| `description` | string or null | No | Trimmed, 1–500 characters; `null` removes the description |

- Field not sent: unchanged. Empty body: 200, nothing changes.
- FE turns an empty description into `null`. An empty string answers 400.
- Send plain text as when creating a folder, not `I18nString`. Folder names may repeat.
- These limits also apply to `POST /api/vocabulary/words/folders`, where `name` is required.

**Response 200:** no data. FE reloads the folder list and detail.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | A field breaks its limits | Error under the field, the form stays open |
| 403 | `VOCAB_NOT_FOLDER_OWNER` | System folder | Message |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Does not exist, or belongs to someone else | Message, reload the list |

## POST /api/vocabulary/words/flashcards

**Access:** the folder's creator.

**Request**

| Field | Type | Required |
| --- | --- | --- |
| `folderId` | uuid | Yes |
| `wordId` | uuid | Yes |

**Response 201:** `data: { id }`, where `id` is the new card id.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VOCAB_FLASHCARD_ALREADY_EXISTS` | The word is already in the folder, including when two requests arrive together | Message |
| 403 | `VOCAB_NOT_FOLDER_OWNER` | System folder | Message |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | The folder does not exist or belongs to someone else | Message, reload the folder list |
| 404 | `VOCAB_WORD_NOT_FOUND` | The word does not exist | Message |

## POST /api/vocabulary/words

**Access:** `ADMIN`.

**Request:** keep the existing `CreateVocabularyWordDto`. The controller must pass on `phoneticUs`, `phoneticUk`, `audioUsUrl` and `audioUkUrl`; today it drops all four. The API does not call the network to fill gaps: a missing field is saved as `null`.

**Response 201:** `data: { id }`.

**Errors:** 403 `FORBIDDEN` when not `ADMIN`; 400 `VOCAB_WORD_ALREADY_EXISTS` for a duplicate word. No FE screen uses this API yet.

## PUT /api/vocabulary/words/:id

**Access:** `ADMIN`.

**Request:** keep the existing `UpdateVocabularyWordDto`. The controller passes on `phoneticUs`, `phoneticUk`, `audioUsUrl` and `audioUkUrl`. A field not sent is unchanged; `null` for phonetics, audio or `cefrLevel` removes the value.

- Changing `cefrLevel`, `phoneticUs`, `phoneticUk`, `audioUsUrl` or `audioUkUrl` to a different value drops the matching key in `sources`; the new level has `cefrLevelEstimated: false`. Sending the old value again changes nothing (`D-59`).
- Sending `definitions` replaces all old definitions and examples; the new ones have `null` source and `translationStatus`. Not sending it leaves them unchanged.

**Response 200:** unchanged.

**Errors:** 403 `FORBIDDEN`; 404 `VOCAB_WORD_NOT_FOUND`. No FE screen uses this API yet.

## DELETE /api/vocabulary/words/:id

**Access:** `ADMIN`.

**Request:** `id` is a uuid in the path.

**Response 200:** unchanged.

**Errors:** 403 `FORBIDDEN`; 404 `VOCAB_WORD_NOT_FOUND`. No FE screen uses this API yet.

---

## New fields in word data (SEED-02)

Applies to `GET /api/vocabulary/words`, `GET /api/vocabulary/words/:id`, `GET /api/vocabulary/words/folders/:id/words` and `GET /api/vocabulary/words/due`.

**Access, request, errors:** unchanged.

**Response:** adds these fields and removes none.

| Field | Type | Notes |
| --- | --- | --- |
| `cefrLevelEstimated` | boolean | `true` when `cefrLevel` is an estimate; FE shows `~` before the level, with an "estimated" label for screen readers |
| `definitions[].orderIndex` | integer | From 0; the array is already sorted and the first item is the main meaning |
| `definitions[].translationStatus` | enum or null | Status of `definition.vi` |
| `definitions[].examples[]` | array | **New in `/due`**; the other APIs already have it. `[]` when there are no examples |
| `definitions[].examples[].orderIndex` | integer | From 0; the array is already sorted |
| `definitions[].examples[].translationStatus` | enum or null | Status of `sentence.vi` |
| `definitions[].examples[].attribution` | object or null | `null` when `source` is empty |

`attribution`:

| Field | Type | Notes |
| --- | --- | --- |
| `source` | string | For example `Tatoeba` |
| `sourceRef` | string or null | Id of the English sentence |
| `author` | string or null | Author of the English sentence |
| `license` | string or null | If the sentence and its translation have different licences, the one that requires attribution |
| `translationRef` | string or null | Id of the translated sentence; `null` when the translation is not from a source |
| `translationAuthor` | string or null | Author of the translation |

- `translationStatus`: `SOURCED` (from a licensed source), `AI_UNREVIEWED` (written by AI, not yet reviewed by a person), `HUMAN_REVIEWED` (reviewed by a person), or `null` when the origin is unknown, including old data and words an `ADMIN` enters through the API.
- `definition.vi` is a short meaning of at most 60 characters; `definition.en` is an English definition sentence.
- `cefrLevel`, IPA, audio URLs and image may all be `null`. FE hides what is missing; without audio it uses the browser voice.
- FE shows the authors of the sentence and the translation, the source name and the licence in word detail, skipping `null` parts.
- The back of a flashcard uses the first example of the first definition.
- Not returned by the API: `vocab_words.sources`, `vocab_definitions.source`, `sourceRef`, `translationSource`. These sources are credited together on the "Data sources" page.

### Storage columns

| Table | Column | Type | Notes |
| --- | --- | --- | --- |
| `vocab_words` | `term` | existing | Index `uq_words_term_lower` on `lower(term)` replaces the old unique constraint |
| `vocab_words` | `frequencyRank` | integer, nullable | |
| `vocab_words` | `sources` | jsonb, nullable | Keys: `cefrLevel`, `phoneticUs`, `phoneticUk`, `audioUsUrl`, `audioUkUrl`, `relations`. Value: `{ source, license, estimated? }`; `estimated` only on `cefrLevel` |
| `vocab_definitions` | `orderIndex` | integer, default 0 | |
| `vocab_definitions` | `source` | varchar, nullable | Source of the English definition |
| `vocab_definitions` | `sourceRef` | varchar, nullable, indexed, not unique | WordNet sense id; with the word id it is the reload key |
| `vocab_definitions` | `translationSource` | varchar, nullable | Source of the Vietnamese meaning |
| `vocab_definitions` | `translationStatus` | varchar, nullable | Values as above |
| `vocab_definitions` | `pronunciation` | jsonb, nullable | Migration `0019` (SEED-12), see below |
| `vocab_examples` | `orderIndex` | integer, default 0 | |
| `vocab_examples` | `source` | varchar, nullable | |
| `vocab_examples` | `sourceRef` | varchar, nullable, indexed, not unique | English sentence id; with the definition id it is the reload key |
| `vocab_examples` | `attribution` | jsonb, nullable | `{ author, license, translationRef?, translationAuthor? }` |
| `vocab_examples` | `translationStatus` | varchar, nullable | Values as above |

## Own pronunciation of a definition (SEED-12)

`definitions[].pronunciation` is added wherever `definitions[]` is returned: the four APIs of SEED-02, the study queue and the admin word detail. Decision: `D-95`.

| Value | Meaning | FE shows |
| --- | --- | --- |
| `null` | Sounds like the word | Nothing extra |
| Object | Sounds different from the word | Its IPA and speaker buttons beside the meaning |

| Field of the object | Type | Notes |
| --- | --- | --- |
| `phoneticUs`, `phoneticUk` | string or null | At most 100 characters |
| `audioUsUrl`, `audioUkUrl` | string or null | |

- All four fields are always present. `null` inside the object means unknown: FE hides that part and does **not** use the word's value or the browser voice instead. When only one accent differs, the other still gets its value.
- The first definition always has `null`, because the word's own fields belong to it.
- `sources`, stored in the same column with the keys and values of `vocab_words.sources`, is not returned to learners.

**Writing.** `POST` and `PUT /api/vocabulary/words`, and the admin word body, accept `definitions[].pronunciation` with these four fields, `null`, or nothing. In the admin word body, a definition sent with its `id` but without the field keeps its pronunciation; elsewhere, leaving it out means `null`. A changed value loses its source key, as in `D-59`. Audio URLs in the admin body follow the `MEDIA_NOT_ALLOWED` rule. An object on the first definition, also after reordering, is 400 `VALIDATION_ERROR` on `definitions.0.pronunciation`. CSV import has no column for it.

**Loading the seed.** A new definition gets the value from the data set. On an existing one, only fields that still have a source key are updated. If the column is `null` it stays `null`, because an `ADMIN` may have removed it; `--dry-run` lists these definitions.

---

# Dictation (FEAT-02, FEAT-03, SEED-07)

Spec: `spec-dictation.md`.

## GET /api/materials

**Access:** signed in. It used to be public.

**Request (query)**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `type` | enum `AUDIO`, `VIDEO`, `TEXT` | No | The dictation page always sends `AUDIO` |
| `level` | enum `A1`…`C2` | No | |
| `page`, `limit` | integer | No | Common conventions |

Returns only lessons that have a `slug` and at least one sentence. Order: level, then `slug`; lessons without a level come last.

**Response 200:** common pagination shape, each item:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid | |
| `title` | I18nString | |
| `description` | I18nString or null | |
| `type` | enum | |
| `level` | enum or null | |
| `duration` | integer or null | Seconds |
| `thumbnailUrl` | string or null | Relative path or `https` |
| `sentenceCount` | integer | |
| `hasAudio` | boolean | `false` means use the browser voice |
| `bestScore` | integer 0–100 or null | The caller's; `null` when never done |

Does not return sentence text, `tags`, `viewCount`, `slug` or `sources`.

**Errors:** 400 `VALIDATION_ERROR` when `type` or `level` is wrong. FE clears the filter and reloads.

## GET /api/materials/:id

**Access:** signed in. It used to be public.

**Request:** `id` is a uuid in the path.

**Response 200:** the list fields, plus:

| Field | Type | Notes |
| --- | --- | --- |
| `mediaUrl` | string or null | One file for the whole lesson |
| `translationStatus` | enum or null | As in word data; FE shows the AI label for `AI_UNREVIEWED` |
| `sentences[].id` | uuid | Used as `transcriptId` when submitting |
| `sentences[].sequenceNumber` | integer | From 1; the array is already sorted |
| `sentences[].startTime`, `endTime` | number or null | Seconds; `null` when `mediaUrl` is `null` |
| `sentences[].speechText` | string or null | The English sentence, only when `mediaUrl` is `null` |

`sentences` replaces the `transcripts` field.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | `id` is not a uuid | Not-found page |
| 404 | `MATERIAL_NOT_FOUND` | Does not exist, has no `slug` or has no sentences | Not-found page |

## POST /api/materials/dictation

**Access:** signed in.

**Request**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `materialId` | uuid | Yes | An `AUDIO` lesson |
| `answers` | array | Yes | 1–100 items, distinct `transcriptId` |
| `answers[].transcriptId` | uuid | Yes | Belongs to the lesson |
| `answers[].userInput` | string | Yes | At most 500 characters, may be empty |

At least one answer has content after normalising. A sentence that is not sent counts as empty.

**Response 201**

| Field | Type | Notes |
| --- | --- | --- |
| `materialId` | uuid | |
| `score` | integer 0–100 | This attempt |
| `bestScore` | integer 0–100 | Includes this attempt |
| `correctCount` | integer | Sentences scoring 100 |
| `sentenceCount` | integer | |
| `xpEarned` | integer | 0 when already rewarded today or no sentence is correct |
| `alreadyRewardedToday` | boolean | `true` when this lesson was rewarded earlier today |
| `results[]` | array | Every sentence of the lesson, by `sequenceNumber` |
| `results[].transcriptId` | uuid | |
| `results[].sequenceNumber` | integer | |
| `results[].userInput` | string | As typed; empty when not sent |
| `results[].text` | I18nString | The sentence and its translation |
| `results[].score` | integer 0–100 | |
| `results[].isCorrect` | boolean | `true` at 100 |
| `results[].tokens[]` | array | `{ status, expected, typed }`, see below |

The old `correctAnswer` and `diff` are removed.

| `status` | `expected` | `typed` |
| --- | --- | --- |
| `CORRECT` | Original word, punctuation kept | Typed word |
| `WRONG` | Original word | Typed word |
| `MISSING` | Original word | `null` |
| `EXTRA` | `null` | Typed word |

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Limits broken, duplicate sentence, or all empty | Message, keep the answers |
| 404 | `MATERIAL_NOT_FOUND` | The lesson does not exist or is not `AUDIO` | Message, keep the answers |
| 404 | `MATERIAL_TRANSCRIPT_NOT_FOUND` | A sentence is not in the lesson | Message, keep the answers |

## Scoring

1. **Normalise** both the original and the typed sentence: Unicode NFKC, lower case, remove apostrophes (`don't` becomes `dont`), turn hyphens and all other punctuation into spaces, collapse spaces, split into words. A hyphenated original word becomes several words.
2. **Match** with the longest common subsequence. Matched words are `CORRECT`. If several matches are possible, take the earliest in the original sentence.
3. **Between two matched words:** pair original and typed words in order as `WRONG`; what is left over is `MISSING` or `EXTRA`.
4. **Sentence score:** `floor(100 × number of CORRECT / max(original words, typed words))`. Empty is 0.
5. **Lesson score:** `floor(sum of sentence scores / number of sentences in the lesson)`.

| Original | Typed | Score | Result per word |
| --- | --- | ---: | --- |
| Sure, what do you need? | `sure what do you need` | 100 | All correct |
| Sure, what do you need? | `sure what you needs` | 60 | `do` missing, `need` wrong |
| I don't know. | `i dont know` | 100 | All correct |
| I don't know. | `I do not know` | 50 | `don't` wrong against `do`, `not` extra |
| It is late. | `late is it` | 33 | Only one word matches |
| Good morning. | `good morning everyone` | 66 | `everyone` extra |

## XP and activity

- **XP:** 1 for each fully correct sentence. **Study minutes:** 1 for each answered sentence, as for card reviews.
- Each lesson is rewarded once per day per person. The "day" is cut the same way as in the overview.
- `DictationCompletedEvent` has `userId`, `materialId`, `title` (English), `xpEarned`, `durationMinutes`, `completedAt`, `localDate`; it is published only for the rewarded attempt. `localDate` is the learner's day that got the reward and `completedAt` the time of the attempt. `progress` stores both as they are, so a lesson finished just before midnight cannot be rewarded on one day and counted on the next.
- `progress` writes one `activities` row with `type = 'dictation_completed'` and updates the learning profile. FE names the activity from `type` and does not use the English `title` as a message.

## Storage columns and SEED-07 data

BE adds these with the FEAT-02 migration:

| Table | Column or index | Notes |
| --- | --- | --- |
| `materials` | `slug` varchar(120), nullable, unique | Reload key |
| `materials` | `sources` jsonb, nullable | Keys `text`, `translation`, `audio`; value `{ source, license }` |
| `materials` | `translationStatus` varchar, nullable | |
| `transcripts` | unique (`materialId`, `sequenceNumber`) | Reload key |
| `activity_logs` | `rewardedOn` date, nullable | The day XP was given; `null` for later attempts that day |
| `activity_logs` | unique (`userId`, `materialId`, `rewardedOn`) | Prevents double rewards when requests arrive together |

Each lesson in `BE/seed/`:

```json
{
  "slug": "a2-a-quick-question-at-work",
  "level": "A2",
  "title": { "en": "A Quick Question at Work", "vi": "Hỏi nhanh ở chỗ làm" },
  "description": { "en": "Two colleagues talk about a deadline.", "vi": "Hai đồng nghiệp nói về hạn chót." },
  "duration": 32,
  "mediaUrl": "/audio/dictation/a2-a-quick-question-at-work.mp3",
  "thumbnailUrl": null,
  "translationStatus": "AI_UNREVIEWED",
  "sources": {
    "text": { "source": "AI", "license": "Original content" },
    "translation": { "source": "AI", "license": "Original content" },
    "audio": { "source": "Kokoro-82M", "license": "Apache-2.0" }
  },
  "transcripts": [
    {
      "sequenceNumber": 1,
      "text": { "en": "Sure, what do you need?", "vi": "Được chứ, bạn cần gì?" },
      "startTime": 0.3,
      "endTime": 2.1
    }
  ]
}
```

- `type` is always `AUDIO`. `slug` starts with the level, in lower case without accents.
- Words per sentence: A1–A2 3–8, B1–B2 6–14, C1–C2 8–20. The sentences of a lesson form one situation.
- No digits, symbols, abbreviations, words spelled differently in British and American English, or names that are hard to guess.
- `endTime` is greater than `startTime`; there is at least 0.6 seconds of silence between sentences; marks sit 0.1–0.2 seconds away from the speech at both ends.
- Mono MP3, American voice, at most 500 KB per lesson and 15 MB for the set, stored in `frontend/apps/web/public/audio/dictation/` and committed to the repo.
- When audio cannot be made, leave `mediaUrl`, `startTime` and `endTime` as `null`; the lesson still works with the browser voice.

---

# Achievements (FEAT-04, FEAT-05)

Spec: `spec-progress.md`. The leaderboard week starts at 00:00 on Monday by the **server's** day, the same for everyone (`D-62`). Every other "day" here is the **learner's** day, as in the heatmap (`D-79`), from MEM-04 on; until then it is the server's.

## GET /api/progress/leaderboard

**Access:** signed in.

**Request (query)**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `period` | enum | No | `weekly` or `all-time`, default `all-time`. FE always sends it |
| `page`, `limit` | integer | No | Common conventions |

**Response 200:** `data` is `{ items, meta, currentUser }`. `meta` uses the existing pagination shape: `{ currentPage, perPage, totalItems, totalPages }`. `totalItems` is the number of people with XP in the period.

| Field | Type | Notes |
| --- | --- | --- |
| `items[].rank` | integer | Equal XP shares a rank: 1, 1, 3 |
| `items[].userId` | uuid | FE uses it as the row key |
| `items[].fullName` | string or null | FE shows "Learner" for `null`. The email is never returned instead |
| `items[].avatarUrl` | string or null | |
| `items[].xp` | integer | XP earned in the period, always above 0 |
| `items[].isCurrentUser` | boolean | |
| `currentUser.rank` | integer or null | `null` without XP in the period |
| `currentUser.xp` | integer | 0 when none |

```json
{
  "items": [
    { "rank": 1, "userId": "…", "fullName": "Mai", "avatarUrl": null, "xp": 50, "isCurrentUser": false }
  ],
  "meta": { "currentPage": 1, "perPage": 20, "totalItems": 41, "totalPages": 3 },
  "currentUser": { "rank": 38, "xp": 4 }
}
```

- Order: `xp` descending, then `userId` ascending.
- A page past the last returns `items: []`; `meta` and `currentUser` are still right.
- Removes `topUsers`, `currentUserRank`, `totalPoints`, `streak` and `unlockedBadges` from the old response.

**Errors:** 400 `VALIDATION_ERROR` when `period`, `page` or `limit` is wrong; FE shows the error state with a retry button. Otherwise common errors.

## GET /api/progress/badges

**Access:** signed in; returns only the caller's status.

**Request:** no parameters.

**Response 200:** `data` is an array in the order of the condition table below.

| Field | Type | Notes |
| --- | --- | --- |
| `code` | string | |
| `name`, `description` | `I18nString` | |
| `icon` | string | Icon name; FE uses a general badge icon when it does not have that one |
| `unlocked` | boolean | Saved as reached, or the condition is met now |
| `progress.metric` | enum | `XP` or `STREAK`, so FE can choose the unit |
| `progress.current` | integer | Never above `target`; equals `target` when reached |
| `progress.target` | integer | |

| `code` | `metric` | `target` |
| --- | --- | --- |
| `FIRST_BLOOD` | `XP` | 1 |
| `STREAK_3_DAYS` | `STREAK` | 3 |
| `STREAK_7_DAYS` | `STREAK` | 7 |
| `STREAK_30_DAYS` | `STREAK` | 30 |
| `XP_1000` | `XP` | 1000 |
| `XP_5000` | `XP` | 5000 |

- `XP` is `totalXpEarned`. `STREAK` is the current streak, the same number as in the overview.
- Badges in the database without a condition are not returned. Calling this API writes nothing.

**Errors:** common errors.

## GET /api/progress/activities

**Access:** signed in; returns only the caller's activity.

**Request (query):** `page`, `limit` by the common conventions. FE uses `limit=10`.

**Response 200:** `data` is `{ items, meta }`. Each item is one activity type on one day.

| Field | Type | Notes |
| --- | --- | --- |
| `date` | string | `YYYY-MM-DD`, the learner's day (the server's day until MEM-04). FE formats it directly, without a time zone change |
| `type` | enum | `flashcard_reviewed` or `dictation_completed` |
| `count` | integer | Different words reviewed that day, or dictation lessons that gave XP. It is the number of activity rows: MEM-02 writes one per word per day. Days before MEM-02 keep the number of card reviews. An undone review still counts, like its XP |
| `xpEarned` | integer | Day total |
| `durationMinutes` | integer | Day total |

- Order: `date` descending, then `type` ascending.
- Other types are not returned and do not count in `totalItems`.
- Removes `id`, `title`, `description` and `timestamp` from the old response. FE names items from `type`.

**Errors:** common errors.

## Storage columns for FEAT-04

| Table | Column | Type | Notes |
| --- | --- | --- | --- |
| `learning_profiles` | `totalXpEarned` | integer, not null, default 0 | All XP ever earned; spending does not lower it. Old data: the larger of `totalPoints` and the sum of `activities.xpEarned`. Indexed for ranking |
| `activities` | `timestamp` | existing | Add an index for the weekly filter |

`totalPoints` is still the XP left to spend, used by the overview and for buying streak freezes.

---

# Study and memory (MEM-02, MEM-04)

Rules and reasons: `spec-memory.md`. Every endpoint here is `SignedIn` and touches only the caller's data. Words are limited to those in system folders or the caller's own folders. Common errors apply to all.

When MEM-02 ships, these are **removed**, without aliases: `GET /api/vocabulary/words/due`, `POST /api/vocabulary/words/flashcards/review`, `POST /api/vocabulary/words/flashcards/review-batch`. The backend and web changes are merged together.

### The `memory` object

Returned with every word that belongs to a signed-in learner. A new word has level 0, stage `NEW` and `null` elsewhere.

| Field | Type | Notes |
| --- | --- | --- |
| `stage` | `NEW`, `LEARNING`, `REVIEW`, `RELEARNING` | |
| `level` | integer 0–5 | For the plants |
| `isDue` | boolean | Uses the learner's day |
| `dueAt`, `lastReviewedAt` | ISO datetime or null | |
| `intervalDays` | number or null | May have a fraction |
| `recallPercent` | integer 0–100 or null | Chance of remembering now. `null` at level 0 |

In the folder word list and word detail, `memory` **replaces** `masteryScore`, `level`, `isWilted`, `learningStep`, `reviewCountAtCurrentLevel`, `intervalDays` and `nextReviewAt`.

## GET /api/vocabulary/study/queue

**Request (query)**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `mode` | `LEARN`, `REVIEW`, `NEW`, `AHEAD` | Yes | `LEARN`: due words, then new words. `REVIEW`: due words only. `NEW`: new words only. `AHEAD`: learned words that are not due, soonest first |
| `folderId` | uuid | No | A visible folder |
| `topic` | string | No | Id or name, as in the folder word list. Needs `folderId` |
| `limit` | integer | No | 1–200, default 20 |
| `newLimit` | integer | No | 0–100. Most new words in a `LEARN` session. Default: up to the daily limit. Other modes ignore it |
| `ignoreDailyLimits` | boolean | No | Default `false`. `true` for "Study more" (`REVIEW` with `limit=20` if words are due, otherwise `NEW` with `limit=10`) and "Study new words anyway" (`NEW` with `limit=10`). It also lifts the pause in `newPausedReason` |

**Response 200**

| Field | Type | Notes |
| --- | --- | --- |
| `items` | `StudyWord[]` | In the order to offer. A word appears once |
| `summary.dueCount` | integer | All due words in this scope, before limits |
| `summary.newCount` | integer | New words in this scope, before limits |
| `summary.newToday`, `summary.newPerDay` | integer | Across all folders |
| `summary.reviewsToday`, `summary.reviewsPerDay` | integer | Across all folders |
| `summary.newPausedReason` | `DAILY_LIMIT`, `REVIEW_BACKLOG` or null | Why no new word is offered |
| `summary.isReviewLimitReached` | boolean | |

`StudyWord`: `wordId`, `flashcardId`, `folderId`, `folderName`, `topic`, `term`, phonetics and audio, `imageUrl`, `cefrLevel`, `cefrLevelEstimated`, `definitions[]` with `examples[]` (same shape as the folder word list), `memory`, and `nextIntervals`: `{ again, hard, good, easy }` in seconds, for the flashcard buttons. When the word is in several folders, the requested folder is used; without one, the learner's own folder first.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Bad value, or `topic` without `folderId` | Message |
| 404 | `VOCAB_FOLDER_NOT_FOUND` | Folder missing or someone else's | Not-found page |

An empty list is 200 with `items: []`; the UI explains it from `summary`.

## POST /api/vocabulary/study/reviews

**Request:** `{ sentAt, reviews }`. `sentAt` is the device clock when sending. `reviews` has 1 to 200 items with distinct `id`.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | uuid | Yes | Created by the client. Sending it again is safe |
| `wordId` | uuid | Yes | |
| `reviewedAt` | ISO datetime | Yes | Device clock when graded. Any age is accepted for the schedule; only reviews received within 72 hours count for XP, streak and heatmap, on the day they happened. No error is returned for older ones |
| `kind` | `INTRO`, `EXERCISE`, `SELF_RATING` | Yes | |
| `answer` | `KNOWN`, `LEARN` | With `INTRO` | |
| `result` | `PASSED`, `FAILED` | With `EXERCISE` | |
| `exercises` | (`CHOICE_TERM`, `CHOICE_MEANING`, `TYPING`)[] | With `EXERCISE` | 1–3 items. `PASSED` must include `TYPING` |
| `hintsUsed` | integer | No | 0–50, default 0 |
| `rating` | `AGAIN`, `HARD`, `GOOD`, `EASY` | With `SELF_RATING` | |
| `answerMs` | integer | No | 0–3,600,000. Stored only |

A field that does not belong to the `kind` answers 400. The client never sends a rating for exercises.

**Response 200:** `{ results: { id, wordId, outcome, reason, memory, nextIntervals }[] }` in request order.

| `outcome` | Meaning | Client |
| --- | --- | --- |
| `APPLIED` | Recorded | Remove from the waiting list |
| `DUPLICATE` | This id was recorded before | Same |
| `SKIPPED` | Not applied. `reason`: `WORD_NOT_AVAILABLE` or `ALREADY_STARTED` | Same |

`memory` is the state after the request, or `null` when the word is not available. `nextIntervals` has the same shape as in the queue and is calculated for that state at the server's current time; it is `null` when `memory` is `null`. The interval recorded later can differ a little, because time has passed; show `memory.intervalDays` for what was recorded.

Review ids are compared without regard to case. Reviews of a word are applied by corrected `reviewedAt`, then by id, whatever order they arrive in.

**Errors**

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Malformed request; nothing is recorded | Keep the results, show a message, do not retry by itself |

On a network error, 401 or 5xx, the client keeps the results and sends them again later.

## POST /api/vocabulary/study/reviews/:id/undo

**Request:** no body. **Response 200:** `{ wordId, memory, nextIntervals }`, for the state after undoing. Undoing an undone review also answers 200.

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 404 | `VOCAB_REVIEW_NOT_FOUND` | No such review for the caller | Message |
| 409 | `VOCAB_REVIEW_NOT_UNDOABLE` | Not the latest review of the word, or first received more than 24 hours ago | Message, hide the button |

## POST /api/vocabulary/study/words/:wordId/reset

**Request:** no body. **Response 200:** `{ wordId, memory }`. A new word stays new and answers 200.

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 404 | `VOCAB_WORD_NOT_FOUND` | Word missing or not visible | Message, restore the old level |

## GET and PUT /api/vocabulary/study/settings

**GET response 200:** `{ newPerDay, reviewsPerDay }`, defaults 10 and 100.

**PUT request:** both required. `newPerDay` 0–100, `reviewsPerDay` 10–1,000, integers. **Response 200:** the saved values. **Errors:** 400 `VALIDATION_ERROR`, shown under the field.

## PUT /api/iam/time-zone

**Request:** `timeZone` (IANA name, at most 64 characters; offsets such as `+07:00` are refused), `mode` (`AUTO`, `MANUAL`). **Response 200:** `{ timeZone, mode }`, the saved values. **Errors:** 400 `VALIDATION_ERROR`. **Access:** signed in, own account.

`GET /api/iam/me` also returns `timeZone` and `timeZoneMode`.

## Changes to existing vocabulary and progress APIs

| API | Change |
| --- | --- |
| `GET /words/overview` | `memoryLevels` and learned counts use the new levels and count a word once. `frequentlyMissedWords` comes from the review log |
| `GET /words/folders`, `/folders/:id`, `/folders/:id/topics` | `learnedCount` and `dueCount` keep their names and use the new rules |
| `GET /words/folders/:id/words` | Each word has `memory` instead of the old fields |
| `GET /progress/dashboard`, `/progress/heatmap`, `/progress/activities` | Same shape; days follow the learner's time zone. In the dashboard, `lastActivityDate` is the first moment of the last active day in the account's `timeZone`, or `null`. To get the day, FE converts it with that `timeZone`, not the browser's |

---

# Access control (RBAC)

The full contract is in `spec-rbac.md`, "API contract", and is binding: permissions, roles, role assignments, audit log, `GET /api/iam/me/access`, the new `AUTH_ACCOUNT_LOCKED` error, and the removal of `role` from user data. The access declaration of every existing endpoint is in the same file. In the audit log, `action` is `role.assign` when a role is given to a person and `role.unassign` when it is removed. The study endpoints above are `SignedIn`.

---

# Admin app

The full contract is in `spec-admin.md`, "API contract", and is binding: every `/api/admin/*` endpoint, the shared list, selection and version rules, the banner and settings APIs used by the learner app, and the storage tables. Two additions:

- When ADM-BE-01 ships, `POST`, `PUT` and `DELETE /api/vocabulary/words` are **removed**. The web app does not call them. The admin versions answer 409 `VOCAB_WORD_ALREADY_EXISTS`, not 400.
- `vocab_seed_exclusions.kind` has a fifth value, `CONTENT`, with the lower-cased term as key (`D-89`).

Learner APIs that return definitions or examples hide rejected Vietnamese text from ADM-BE-02 on: a rejected example is left out, and a rejected definition has an empty `vi`.

---

# Learner experience

The full contract is in `spec-experience.md`, "API contract", and is binding: study preferences, suggestions, onboarding, forecast, account language, reminders, export, deletion, sessions and word reports. Changes to APIs that exist today:

- `PUT /api/progress/settings`: `dailyGoalMinutes` must be 5 to 180.
- `GET /api/iam/me` also returns `language`.
- `GET /api/iam/sessions` returns `{ id, userAgent, signedInAt, lastUsedAt, isCurrent }[]`: valid sessions only, the current one first, then the last used first. `userAgent` can be `null`. The IP address is no longer returned.
- `DELETE /api/iam/sessions/:id` signs out another device: 404 `IAM_SESSION_NOT_FOUND`, 409 `IAM_SESSION_CURRENT`. `DELETE /api/iam/sessions` signs out all devices except the current one. A signed-out device gets 401 on its next request.
- A refresh token works once. When two requests send the same one, one gets new tokens and the other 401 `AUTH_INVALID_CREDENTIALS`.
- Expired sessions are deleted every hour.
- Access tokens carry the session id. A token issued before that release answers 401 once, and the web app refreshes it.

---

## Changes (date, reason, who must update)

| Date | Change | Reason | Who updates |
| --- | --- | --- | --- |
| 2026-12-24 | Profile: FE uses `PUT`; `null` removes photo and phone; `phone` is returned; limits added | Saving the profile fails with 404, and would then fail with 400 | FE, BE, QA |
| 2026-12-24 | FE sends `isResetToUnlearned` for one card and for batches | Reset is counted as a wrong answer | FE, QA |
| 2026-12-24 | Batch review: at most 500, no duplicates, all or nothing | Avoid partial saves | BE, FE, QA |
| 2026-12-24 | Adding cards, reading folders, topics and due words: check the owner | Other people's data could be read and changed | BE, QA |
| 2026-12-24 | Someone else's private folder or card answers 404 instead of 403 | Do not reveal that the data exists | BE, FE, QA |
| 2026-12-24 | Adding, editing and deleting shared words is for `ADMIN` only | Ordinary users can delete words | BE, QA |
| 2026-12-24 | Two paths that never worked are removed | The code was misleading | BE, FE |
| 2026-12-24 | `limit` is at most 500 | There was no limit | BE, FE, QA |
| 2026-12-24 | Order, translation status and attribution added to definitions and examples | New data has several meanings, and licences require author credit | BE, DATA, FE, QA |
| 2026-12-24 | A malformed uuid answers 400; `isCorrect` is required in batches | It answered 500 or counted as wrong | BE, FE, QA |
| 2026-12-24 | System folders are `isSystem: true` for the creator too; `/overview` filters like `/due` | Access and numbers must agree | BE, QA |
| 2026-12-24 | Adding and editing words: pass all four US/UK fields, no network calls | Fields were dropped; the outside source has no clear licence | BE, QA |
| 2026-12-24 | `PUT folders/:id` request described, with folder name and description limits | FEAT-01 needs it; the description cannot be removed today | BE, FE, QA |
| 2026-12-24 | `/due` returns `examples`; `cefrLevelEstimated` added; `attribution` extended | Flashcards need examples; translations need credit too | BE, DATA, FE, QA |
| 2026-12-24 | Dictation: three APIs need sign-in, answers are hidden before submitting, scoring by word, XP once per lesson per day | FEAT-02, FEAT-03 | BE, DATA, FE, QA |
| 2026-12-24 | `/due` accepts `topic` | BUG-04 | BE, FE, QA |
| 2026-12-24 | `/due` returns `cefrLevel` | The estimate label needs the level | FE, QA |
| 2026-12-24 | `PUT` word: a changed field loses its source; how `definitions` is replaced is stated | Avoid wrong credit | BE, DATA, QA |
| 2026-12-24 | `term` is unique through `uq_words_term_lower` | Blocks duplicates that differ only in case | DATA, QA |
| 2026-12-24 | Leaderboard, badges, activities: new response shapes; `totalXpEarned` added | FEAT-04, FEAT-05 | BE, DATA, FE, QA |
| 2026-12-24 | Sending a sign-in code answers 503 when the email cannot be sent | BUG-06 | BE, FE, QA |
| 2026-12-24 | `/overview`: "often missed" uses real wrong answers | BUG-05 | BE, FE, QA |
| 2026-12-24 | New study queue, reviews, undo, reset, settings and time zone APIs; `memory` replaces the old progress fields; `/due` and the two review APIs are removed | MEM-02, MEM-04 | BE, FE, QA |
| 2026-12-24 | Sending reviews and undoing also return `nextIntervals`; the queue has a new mode `NEW` | A word graded again in one session needs fresh intervals; during a backlog, due words would fill every place before new words | BE, FE, UI, QA |
| 2026-12-24 | RBAC contract added by reference to `spec-rbac.md`; `role` leaves user data; words need `vocabulary.*` permissions instead of `ADMIN` | RBAC-BE-02 | BE, FE, QA |
| 2026-12-24 | Admin contract added by reference to `spec-admin.md`; the three word write APIs are removed; rejected text is hidden from learners | ADM-BE-01, ADM-BE-02 | BE, FE, DATA, QA |
| 2026-12-24 | Learner experience contract added by reference to `spec-experience.md`; daily goal limited to 5 to 180 minutes; session id in access tokens | `EXP-*` | BE, FE, QA |
| 2026-12-24 | Activity `date` is the learner's day and `count` is different words; the leaderboard week stays on the server's day | Specs disagreed (`D-62`, `D-79`, AC-171) | BE (MEM-02, MEM-04), FE, QA |
| 2026-12-24 | Order of reviews with equal times; undo counts 24 hours from first receipt; reviews older than 72 hours update the schedule but give no XP, streak or heatmap | QA questions in `test-plan-memory.md`, `D-93` | BE (MEM-02, MEM-04), FE, QA |
| 2026-12-24 | Sending a sign-in code accepts `language`; `topic` of a card in a private folder may be `null` | BUG-21, FEAT-09 | BE, FE, QA |
| 2026-12-25 | Shape of the session list, two ways to sign out devices, one use per refresh token, hourly cleanup | EXP-04-BE, AC-574 | BE, FE, QA |
| 2026-12-25 | A body nested more than 32 levels deep answers 400 `VALIDATION_ERROR` on every API | BUG-28 | BE, QA |
