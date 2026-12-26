# Spec: fixing mismatches between frontend and backend

Work items: `FIX-BE-01..04`, `FIX-FE-01..04` in `backlog.md`. API contract: `api-contract.md`.
Code read at root `54168d1`, backend `0cebe0b`, frontend `e417bc4`.

Path shorthand:

- `WEB/` = `frontend/apps/web/src/`
- `API/` = `frontend/packages/shared-api/src/`
- `BE/` = `backend/src/`
- `CTX/` = `backend/src/contexts/`

## Goal

Every action already in the interface saves correctly in the backend and shows the right result straight after saving. Nobody can read or change another person's private data.

## Scope

- Updating the profile: full name, photo, phone.
- Resetting a word to unlearned.
- Deleting a folder and refreshing data afterwards.
- Retry rules when an API call fails.
- Refreshing the due word list after a review.
- Access to add cards to folders, read private folders and edit shared words.
- Recording `createdBy` and `updatedBy`.
- Removing duplicate paths that have no effect.

## Out of scope

- SRS formulas and the list of half-learned words: `ENG-BE-01`.
- XP lost when sending many reviews: `ENG-BE-02`.
- Screens to edit a folder or remove a word from it: `FEAT-01`.
- An admin page for words. This round only locks access in the API.
- Visual changes. Use existing components and variants.

## Roles and access

| Action | Guest | User (`USER`) | Admin (`ADMIN`) |
| --- | --- | --- | --- |
| View shared words | Yes | Yes | Yes |
| Add, edit, delete shared words | No (401) | No (403) | Yes |
| View system folders | No (401) | Yes | Yes |
| View private folders | No (401) | Own only; others' answer 404 | Same as a user |
| Add a card to a folder | No (401) | Only folders they created; system folders answer 403 | Same as a user |
| Review a card | No (401) | Cards in system folders or own folders | Same as a user |
| Edit a profile | No (401) | Own only | Own only |

A "system folder" has `isSystem = true` or a `category`, the same condition used in `findFolderByIdAndUserId`. This holds for everyone, including the account that created the folder. Every API in the table uses this one definition.

## Current state

All 7 suspected bugs in section 9 of the project profile are real.

| # | Bug | Evidence | Consequence |
| --- | --- | --- | --- |
| 1 | Profile update uses the wrong method | `updateProfile` in `WEB/services/auth/auth.service.ts` calls `_post`; `CTX/iam/presentation/http/iam.controller.ts:200` is `@Put('profile')` | Saving the profile always answers 404 |
| 1b | An empty photo is refused | `WEB/features/settings/components/profile-card.tsx` sends `avatarUrl: ''`; `CTX/iam/application/dtos/update-profile.dto.ts` has `@IsUrl`. Tried with class-validator: `''` fails, `null` passes | After fixing the method, people without a photo still get 400 |
| 1c | The phone number is not returned | `CTX/iam/application/responses/user.response.dto.ts` lacks `phone`; FE reads it at `WEB/services/auth/auth.mappers.ts:13,25` | A saved number never shows again |
| 2 | The reset flag is not sent | `WEB/services/study/study.service.ts` leaves `isResetToUnlearned` out of the body; called from `WEB/features/vocabulary/components/folder-detail/word-detail-sheet.tsx:151` | "Reset to unlearned" counts as a wrong answer |
| 3 | The cache is read with the wrong type | `WEB/features/vocabulary/hooks/use-vocabulary.ts:36-43` treats the data as `Folder[]`, while lines 107-114 store `BaseResponse<Folder[]>` | A deleted folder does not disappear at once |
| 4 | The HTTP code is not visible when deciding to retry | `WEB/shared/components/providers/query-provider.tsx:15-21` reads `error.response.status`; `API/types.ts:44-54` has no such field | 4xx errors are still retried |
| 5a | Adding a card does not check the folder owner | `CTX/vocabulary/application/commands/create-flashcard.handler.ts:28-53`; the controller does not pass `userId` | Anyone signed in can add cards to another person's folder |
| 5b | Editing words does not check the role | `CTX/vocabulary/presentation/http/vocabulary.controller.ts:74,112,133`; `RolesGuard` exists but is unused | An ordinary user can delete words for everyone |
| 6 | `createdBy` and `updatedBy` are always empty | `BE/shared/infrastructure/database/request-context.middleware.ts:12-17` reads `req.user` before the guard runs | Nobody knows who created or edited a record |
| 7 | Two stacked `@Get` decorators | `vocabulary.controller.ts:211-212` and `329-330`. Tried with Nest: only the upper path works | `folders/:id/flashcards` and `flashcards/due` do not exist |

Bugs in the same flows, found while checking:

| # | Bug | Evidence | Consequence |
| --- | --- | --- | --- |
| 8 | The refresh key does not match | `WEB/services/study/study.keys.ts` builds a key ending in `undefined`. Tried with TanStack Query: it does not match the key with `{limit:100}` | The due page keeps old data for up to 5 minutes |
| 9 | The optimistic review result is wrong | `WEB/features/study/hooks/use-study.ts:22-73` sets "known" to level 6 (should be 5) and "temporary memory" to level 3 (should be 2); reads the wrong type; does not restore on error | The level jumps wrongly, then changes back |
| 10 | The word id is sent instead of the card id | `word-detail-sheet.tsx` uses `flashcardId ?? id` for a word opened from a synonym; `wordMapper` in `WEB/services/vocabulary/vocabulary.mappers.ts` also sets `flashcardId` to `id` | Pressing "known" answers 404 |
| 11 | Private folders leak | `CTX/vocabulary/infrastructure/repositories/vocabulary-query.repository.ts`: `findFolderTopics`, `findAllTopics`, `findFlashcardsByFolderAndTopic`, `findDueWords` do not filter by owner | Words and names of other people's private folders can be read |

## Requirements

### Profile (FIX-BE-01, FIX-FE-01)

- AC-01: When a user changes their name and presses Save, then the request is `PUT /api/iam/profile`, a success message appears, the new name shows at once in Settings and the account menu, and it is still there after a reload.
- AC-02: When a user without a photo changes only their name, then it saves.
- AC-03: When a user clears the photo field and saves, then the old photo is removed and the placeholder shows.
- AC-04: When the photo address is not an `http` or `https` URL, then an error shows under the field and the API is not called.
- AC-05: When a user saves a valid phone number, then it still shows after a reload. When it is cleared and saved, then it is removed.
- AC-06: When the name is empty, only spaces or over 100 characters, then the form shows an error under the field; calling the API directly answers 400 `VALIDATION_ERROR`.
- AC-07: When the API fails while saving, then the form stays open, keeps what was typed, and there is exactly one error message.

### Resetting and reviewing words (FIX-FE-02)

- AC-08: When pressing "Reset to unlearned", then the body has `isResetToUnlearned: true`, and after a reload the word is at level 0, step 0, 0%.
- AC-09: When several results are sent together and a card has the reset flag, then that flag is in the body too.
- AC-10: When pressing "Known", then the interface shows level 5 at once. When pressing "Temporary memory", then it shows level 2. The same level shows after a reload.
- AC-11: When the review API fails, then the level in the interface returns to its value before the press.
- AC-12: When the learner finishes a review and opens the due page, then the list is reloaded and no longer has the word just answered correctly.
- AC-13: When a word is opened from a synonym or antonym and has no card id, then the study buttons are hidden and no review request is sent.

### Deleting a folder (FIX-FE-03)

- AC-14: When the user confirms deleting their own folder, then Delete waits for the answer and cannot be pressed twice; after success the folder is missing from the list the first time the list shows, without a reload. (Changed on 2026-12-24, `D-90`.)
- AC-15: When the delete API fails, then the dialog closes, the user stays on the folder page, the folder is still in its place in the list, there is exactly one error message, and the console has no `unhandled rejection`.
- AC-16: When deletion succeeds, then the overview numbers and the due list are reloaded and no longer count the words of the deleted folder.

### Retrying on errors (FIX-FE-04)

- AC-17: When a read query answers 400–499, then the browser sends exactly one request, except for the session refresh after a 401.
- AC-18: When a read query answers 5xx or the network is lost, then it retries as many times as configured today before reporting the error.
- AC-19: When the option to silence error messages is used, then AC-17 and AC-18 still hold.

### Access (FIX-BE-02, FIX-BE-03)

- AC-20: When user A adds a card to B's folder, then the answer is 404 `VOCAB_FOLDER_NOT_FOUND` and there is no new card.
- AC-21: When a user adds a card to a system folder, then the answer is 403 `VOCAB_NOT_FOLDER_OWNER`.
- AC-22: When a `USER` calls the API to add, edit or delete a word, then the answer is 403 `FORBIDDEN` and data does not change. When an `ADMIN` calls it, then it succeeds.
- AC-23: When A reads the detail, topics or word list of B's private folder, then the answer is 404 `VOCAB_FOLDER_NOT_FOUND`.
- AC-24: When A searches topics or gets due words (with or without `includeNew`), then the result has no card, topic or name from B's private folders.
- AC-25: When A reviews a card in B's private folder, then the answer is 404 `VOCAB_FLASHCARD_NOT_FOUND`. In a batch, one such card means nothing in the batch is saved.

### Traces and paths (FIX-BE-04)

- AC-26: When a signed-in user creates a folder, then `createdBy` and `updatedBy` equal their id. When it is edited, then `updatedBy` is the editor's id.
- AC-27: When two people send requests at the same time, then each record has the id of its own sender.
- AC-28: When a write runs outside an HTTP request (for example seed), then it still saves and both columns are empty.
- AC-29: When opening Swagger, then only `folders/{id}/words` and `due` appear; the FE code no longer has `VOCABULARY_FOLDER_FLASHCARDS`.

### Added after BE's questions

- AC-30 (FIX-BE-02, FIX-BE-03): When the vocabulary API is called with an id that is not a uuid, then the answer is 400 `VALIDATION_ERROR` and the server logs no system error. When a folder page is opened with such an id, then the not-found page shows.
- AC-31 (FIX-BE-03): When an item in a review batch lacks `isCorrect`, then the answer is 400 and no card is saved.
- AC-32 (FIX-BE-02): When the account that created a system folder edits or deletes it, or adds or removes a card there, then the answer is 403. The list and detail return `isSystem: true` for this account.
- AC-33 (FIX-BE-03): When a user has progress on a card in another person's private folder, then `/overview` neither counts nor lists it; the due count equals the number of cards `/due` returns across all pages.
- AC-34 (FIX-BE-02): When an `ADMIN` adds a word without phonetics or audio, then it is saved with `null` and the server makes no outside network call.
- AC-35 (FIX-BE-02): When an `ADMIN` adds or edits a word with `phoneticUs`, `phoneticUk`, `audioUsUrl`, `audioUkUrl`, then reading it back shows all four values.
- AC-36 (FIX-BE-01): When the profile is saved and `GET /api/iam/me` is called straight after, then it returns the new values, not a cached copy.
- AC-37 (FIX-BE-02): When two requests add the same word to the same folder at once, then there is only one card and the other request answers 400 `VOCAB_FLASHCARD_ALREADY_EXISTS`.

### BUG-01: the `jwta` cookie breaks sign-in

Cause: FE sets a flag cookie `jwta=true` so `proxy.ts` knows the person is signed in. When web and API share a host, the browser sends this cookie to the API, and `jwt.strategy.ts` reads it before the Bearer header. The backend writes neither `jwta` nor `jwtr` anywhere, so no longer reading them signs nobody out.

- AC-75: When a valid Bearer is sent with the cookie `jwta=true` or any value, then the API answers 200 for the person in the Bearer.
- AC-76: When there is only a `jwta` cookie, even one holding a valid JWT, or a wrong Bearer with that cookie, then the answer is 401.
- AC-77: When refreshing a session or signing out, then the refresh token comes only from the body or the `x-refresh-token` header; a `jwtr` cookie alone counts as no token.
- AC-78: When web and API run on the same host `localhost`, and the person signs in, opens the overview and reloads, then the APIs answer 200 with data. When the token expires, then the session is refreshed and the person is not sent to sign-in.
- AC-79: When running `pnpm test`, then permanent tests cover AC-75, AC-76 and AC-77 through the real guard with the cookie plugin and without a database. They must fail when the old code is restored.

### BUG-02: `--baseline` misses `pg_trgm`

Cause: `--baseline` only records `0000` as run, so the extensions that file creates are not installed on an old database.

- AC-80: When running `pnpm db:migrate --baseline` on an old database without `pg_trgm`, then the command installs the extensions `0000` needs, data is unchanged, and fuzzy word search returns results.
- AC-81: When the database account may not install extensions, then the command stops with a non-zero code, names the missing extension and records no file as run.

### BUG-03: adding a word loses its definitions and examples

- AC-82: When an `ADMIN` adds a word, or edits one and sends `definitions`, then reading it back shows all definitions and examples in order. On an error partway, the word, definitions and examples all stay unchanged.

### BUG-04: studying from a topic page ends at once

Cause, from reading frontend `3fd9de2` and backend `d19f5c4`:

- `resolveStudyPool` filters cards again by the English topic name, but the topic page passes the topic id from the address. The two never match.
- For "Learn new words" and "Practice", `/due` does not return the topic, so fixing the FE mapper is not enough. "Flashcards" has the topic name but is still filtered out because it is compared with the id.
- When no card is left after filtering, the study screen falls into the "completed" branch.
- The page takes only the first 500 cards of the whole folder before filtering, so later topics in a large folder can miss words.

Fix (`D-67`): the backend filters by topic and FE does not filter again.

- AC-117 (BE): When calling `/due` with `folderId` and a `topic` that is an id or an English or Vietnamese name, then only cards of that topic are returned, even when more than 500 cards to study come before them in the folder. Without `topic` the result is as before.
- AC-118 (FE): When a topic is opened from the folder grid or quick search and the learner presses "Learn new words", "Practice" or "Flashcards", then the session opens with the words of that topic.
- AC-119 (FE): When there is nothing to study, then no session opens and "Session completed" does not show; a message gives the right reason. It does not say "switching to Practice" when the app does not switch.
- AC-120 (FE): When studying from a folder page, the folder list or the due list, then it works as before.
- AC-121: When running the tests, then there are tests that catch the old bug: BE for AC-117; FE for AC-118 with a uuid topic id, and for AC-119.

### BUG-05: "Often missed" is not based on wrong answers

Cause: the error rate is 100 minus the mastery score, because the number of wrong answers is not stored. A new word answered correctly once therefore counts as 95% wrong.

- AC-122 (BE): When a word was never answered wrong, then it is not in "Often missed". Data from before the fix has no wrong count, so the list starts empty.
- AC-123 (BE): When a word is answered 4 times, once wrong, then `errorRate` is 25. The list is sorted by rate descending, then wrong count descending, at most 3 words. "Known" and "Temporary memory" count as correct; resetting a word sets both counts to 0.
- AC-124 (FE): When there is no often-missed word, then the card is hidden or shows an empty state; FE does not work out a rate from mastery.

### BUG-06: a failed sign-in code email is reported as sent

Cause: `iam-email.service.ts` sends in the background and returns at once; the error is only in the log.

- AC-125: When the email service fails or does not answer within 10 seconds, then the API answers 503 `AUTH_EMAIL_SEND_FAILED` and the new code is cancelled; the sign-in page stays on the email step with exactly one error message and does not say a code was sent.
- AC-126: When `NODE_ENV=development` and `RESEND_API_KEY` is not set, then the API answers 201 and the code is written to the local server log for signing in. In every other environment, a missing key stops the app from starting and the code is never logged.
- AC-127: When the app starts, then there is no warning about a missing email template; templates used nowhere are removed from the configuration. The email log has no full email address.

### BUG-07 to BUG-12: the other FE bugs

- AC-128 (BUG-07): When an account has not studied any word, then the vocabulary and overview pages do not say it has practised or finished today's reviews, but invite it to start. When it has studied and nothing is due, then they say there is nothing to review.
- AC-129 (BUG-08): When opening a topic that is not in the folder, then the not-found page shows with a way back to the folder. When the API fails, then the error state with a retry button shows, not the not-found page.
- AC-130 (BUG-09): When a page is opened in Vietnamese, then the tab title and page description are Vietnamese; they change with the language. Metadata of pages that do not exist in the app is deleted.
- AC-131 (BUG-10): When using a screen reader, then the bell reads its name and the number of unread notifications, and close buttons read their name in the chosen language; uikit has no fixed "Close" text.
- AC-132 (BUG-10): When using only the keyboard, then folder and topic cards open with Enter. A card that leads to another page is a real link, with no button nested inside a link.
- AC-133 (BUG-11): When an API fails, then the console has only the method, the path without parameters, the HTTP code, the error code and the message. No request body, response body, token, email or sign-in code.
- AC-134 (BUG-12): When `callbackUrl` is an outside address, starts with `//`, starts with `\\`, or is a `javascript:` address, also when encoded, then sign-in ends at the overview. This applies to both email codes and Google.
- AC-135 (BUG-12): When opening `/vi/vocabulary/due` while signed out, then sign-in returns to that page, with exactly one language prefix and the address parameters kept.

### BUG-13 to BUG-15: backend bugs from the `d19f5c4` check

- AC-136 (BUG-13): When an `ADMIN` adds or edits a word whose `term` is empty, only spaces, or over 100 characters after cleaning, then the answer is 400 `VALIDATION_ERROR` with an error on `term` and nothing is saved.
- AC-137 (BUG-13): When `qa zebra` exists and ` qa  zebra ` is added, then it is refused as a duplicate. When ` new term ` is added, then `new term` is saved.
- AC-138 (BUG-13): When checking the SEED-03 dataset, then every `term` meets the same rule.
- AC-139 (BUG-14): When any string in the body, query or path has a NUL character (`\u0000`), then every API answers 400 `VALIDATION_ERROR`, not 500. Fix it in one shared place, not in each DTO.
- AC-140 (BUG-15): When a folder is deleted while a card is being added to it, then the add request answers 404 `VOCAB_FOLDER_NOT_FOUND` and no orphan card remains. Only the folder's foreign key error becomes 404; other database errors stay 500.

BUG-16 (reviews at the same moment, repeated submissions): see `spec-memory.md`.

### BUG-17 to BUG-20: browser check of frontend `ed15d75`

- AC-500 (BUG-17): When quick search is opened with Ctrl+K or the search box, the learner waits 5 seconds and then types, then results for the typed text appear, and typing again changes them. Letters typed quickly lead to one request, for the last text. The search box of the word list does the same.
- AC-501 (BUG-17): When two cards of the same kind follow each other in a session with automatic audio on, then each card plays its own word once. (Confirmed by QA: of 4 flashcards in a row, only the first played. `use-study-audio.ts` passes the same delay for every card.)
- AC-502 (BUG-17): When a hook waits for a delay, then the tests cover a value that changes after the first delay has passed, and `useContinuousRetry` with `maxRetries` 5 and a callback that always fails, which must be called 5 times. (QA: it was called twice, and the 74 existing tests of `packages/hooks` passed.) `useTimeout` keeps not restarting when only its callback changes, because the typing exercise relies on that for focus.
- AC-542 (BUG-17): When an audio file cannot be loaded or played, then the browser's voice reads the word exactly once. When the learner has moved to another card or left the session before the failure is reported, then the old word is not read. (QA confirmed the double call. In `use-pronunciation.ts` both `audio.onerror` and the rejected `play()` start the voice; the second part was found by reading code only.)
- AC-503 (BUG-17): When running `pnpm test` in `frontend/`, then the tests of every package run, including `packages/hooks`, and a failing one fails the command.
- AC-504 (BUG-18): When two tabs are open, the access token expires and tab 1 refreshes it, then tab 2 keeps working when used 0, 2 or 12 seconds later, tab 1 stays signed in, and each expiry sends one refresh. Extends AC-459.
- AC-505 (BUG-18): When signing out in one tab, then the other tab does not sign back in with the old token. When another account signs in, then the other tab never sends the old account's token.
- AC-506 (BUG-18): When the refresh token is really invalid, then all tabs end at sign-in, with no loop of refresh requests.
- AC-507 (BUG-19): When the folder page cannot load because of 500, 503 or a lost connection, then the error state with a retry button shows; for 404 the not-found page shows. Retry loads the page once the server answers.
- AC-508 (BUG-19): When the folder list, the folder choice page, the two dialogs that list folders, the word list or the due list cannot load (403, 5xx or a lost connection), then an error state with a retry button shows, never the empty state. The empty state shows only after a successful answer with no items.
- AC-509 (BUG-19): When data is already on screen and a reload fails, then the data stays.
- AC-510 (BUG-20): When searching the web app, then nothing registers a service worker, and `/sw.js` answers 404. The web manifest still works.

### BUG-21: the email with the sign-in code

The template `verify-email.html` was made for a link, but it is given the 6-digit code.

- AC-562 (BE): When asking for a sign-in code, then the email has the texts below, with the code as large plain text that can be selected in one go. The code is in no link, button, subject or log. The email has a plain text version with the same content.
- AC-563 (BE): When looking at the email, then no link is broken: the empty "Help Center" link and the fixed support address are gone, and nobody is greeted with the first part of their address.
- AC-564 (BE, FE): When asking from the Vietnamese or the English sign-in page, then the email is in that language. Without `language` in the request it is Vietnamese.
- AC-565 (BE): When a new address and one with an account each ask for a code, then the two emails differ only in the code.

| Place | Vietnamese | English |
| --- | --- | --- |
| Subject | Mã đăng nhập Lumen | Your Lumen sign-in code |
| Heading | Mã đăng nhập của bạn | Your sign-in code |
| Above the code | Nhập mã này ở trang đăng nhập Lumen: | Enter this code on the Lumen sign-in page: |
| Under the code | Mã dùng được trong {minutes} phút và chỉ dùng một lần. | The code works for {minutes} minutes and only once. |
| Safety | Đừng đưa mã này cho ai. Lumen không bao giờ hỏi mã của bạn. | Do not share this code. Lumen will never ask you for it. |
| Not requested | Nếu bạn không yêu cầu mã, hãy bỏ qua email này. | If you did not ask for a code, ignore this email. |

The account deletion email (EXP-03) reuses this layout with its own texts.

- AC-568 (BE): When searching the code, then neither `support@lumen.app` nor `noreply@lumen.app` remains. The sender comes from the setting `EMAIL_FROM`; when `RESEND_API_KEY` is set and `EMAIL_FROM` is missing or not an address, the app does not start and says why. `.env.example` has the name with an `example.com` address.

### BUG-22 to BUG-24: found while writing the privacy page

Reasons: `D-99`.

- AC-569 (BUG-22): When opening any page other than sign-in, signed in or not, then the browser sends no request to a Google address, apart from a profile picture that is stored at Google. On the sign-in page, signing in with Google works as before.
- AC-570 (BUG-23): When an unexpected error happens, then the log has the error type, the request id, the method, the route pattern without real ids or query, and the stack without its message line. For a database error it also has the error code, table and constraint, but no SQL parameters, detail or message; for any other error, the message with email addresses hidden. The answer to the caller has the same request id in the header `X-Request-Id`. The same function is used where files, pictures and the health check log errors. Test with a database error whose values contain a marked email and name: neither is in the log.
- AC-571 (BUG-24): When a new person signs in with Google, then the stored picture has a random name that contains neither the Google id nor the email, and its storage key is saved in `iam_users.avatarStorageKey`. The key is never returned by an API or taken from a request.
- AC-572 (BUG-24): When migration `0020` runs, then accounts whose picture address contains `avatars/google_` followed by their own Google id get that key; no other account does, and no address changes.

### BUG-26 to BUG-28: signing out, and very deep request bodies

- AC-582 (BUG-26): When signing out from the user menu or from quick search, then `POST /iam/logout` carries the refresh token, that session is gone from the database, and the old refresh token gets 401 from `/iam/refresh`. Sessions on other devices stay.
- AC-583 (BUG-26): When signing out while a token refresh is running, or right after another tab refreshed, then the newest refresh token is the one ended, and no session of this sign-in is left.
- AC-584 (BUG-27): When signing out while the API is unreachable, answers an error, or gives no answer within 5 seconds in total, then the person is signed out on this device anyway: tokens, account data and caches are gone, other tabs are signed out too, the sign-in page opens and no "Network Error" shows. Reloading or going back does not sign in again. Results waiting on the device follow AC-187.
- AC-585 (BUG-28): When any API gets a body nested more than 32 levels deep, then the answer is 400 `VALIDATION_ERROR`, also with 200,000 levels and without signing in, and the server keeps answering. A NUL character at any allowed level still gives 400 (AC-139), and normal requests do not change.

An access token already issued works until it expires, at most 15 minutes. EXP-04-BE ends that.

### BUG-29 to BUG-33: browser check of frontend `356b7ea`

- AC-587 (BUG-29): When the access token has expired and the server refuses the refresh, then only the session-expired message shows, once, also when several requests fail together. A refused refresh never shows the text of a wrong sign-in code; entering a wrong code still does. When the refresh fails because of the connection, there is one connection message and nobody is signed out.
- AC-588 (BUG-30): When the API answers an error, then the message is in the language of the page, chosen by `code` and never the `message` of the response. A code without a text of its own gets the general text for its status, and a lost connection gets `Error.networkError`. The same holds for `errors` shown under a field. Checked in both languages with a wrong code, a failed email, 429, 500 and no network. The admin app works the same way with its own texts.
- AC-589 (BUG-31): When the name or email is up to 255 characters without spaces, at 375 px, then it stays inside the profile card and can be read in full, with no sideways scroll.
- AC-590 (BUG-32): When a topic name has `%`, `#`, `?`, `/`, `&`, `+` or Vietnamese letters, then it opens from the folder page, from quick search, by reloading and by pasting the address. An address with a broken escape, such as `%E0%A4%A`, shows the not-found page, never a blank error page.
- AC-591 (BUG-33): When opening `/` or `/overview`, in either language, then the first menu item is marked, also for screen readers (`aria-current="page"`). On other pages it is not.
- AC-592 (BUG-34): When `POST /iam/google-login` answers 401, then the text for Google in the table below shows once, never the one about a code; the person stays on the sign-in page and can use either way. The interface chooses it by the request that failed, in the web app and the admin app. The backend keeps one code for every reason, so the answer does not tell a stranger whether an account exists or was deleted. A locked account keeps its own text.

Texts by `code` for the web app (AC-588). Codes not listed use the general texts already in the `Error` group of the dictionaries: 401 session expired, 403 `forbidden`, 404 `notFound`, 400 `validationFailed`, everything else `unknown`.

| Code | Vietnamese | English |
| --- | --- | --- |
| `AUTH_INVALID_CREDENTIALS` from `/iam/google-login` | Chưa đăng nhập được bằng Google. Hãy thử lại hoặc đăng nhập bằng email. | Could not sign in with Google. Try again or sign in by email. |
| `AUTH_INVALID_CREDENTIALS` from `/iam/login` | Mã không đúng hoặc đã hết hạn. | The code is wrong or has expired. |
| `AUTH_EMAIL_SEND_FAILED` | Chưa gửi được mã đăng nhập. Hãy thử lại. | Could not send the sign-in code. Try again. |
| `AUTH_ACCOUNT_LOCKED` | the existing `Auth.Login.accountLocked` | the same |
| 429 | Bạn thao tác quá nhanh. Hãy đợi một lát rồi thử lại. | Too many requests. Wait a moment and try again. |
| `VOCAB_WORD_NOT_FOUND`, `VOCAB_FLASHCARD_NOT_FOUND` | Không tìm thấy từ này. | This word could not be found. |
| `VOCAB_WORD_ALREADY_EXISTS` | Từ này đã có. | This word already exists. |
| `VOCAB_FLASHCARD_ALREADY_EXISTS` | Từ này đã có trong thư mục. | This word is already in the folder. |
| `VOCAB_FOLDER_NOT_FOUND` | Không tìm thấy thư mục này. | This folder could not be found. |
| `VOCAB_NOT_FOLDER_OWNER` | Bạn không thể sửa thư mục này. | You cannot change this folder. |
| `VOCAB_REVIEW_NOT_FOUND`, `VOCAB_REVIEW_NOT_UNDOABLE` | Chỉ hoàn tác được lần ôn mới nhất của từ, trong vòng 24 giờ. | Only the latest review of a word can be undone, within 24 hours. |
| `PROGRESS_INSUFFICIENT_POINTS` | Bạn chưa đủ XP để đổi lượt giữ chuỗi. | You do not have enough XP for a streak freeze. |
| `PROGRESS_STREAK_FREEZE_LIMIT_REACHED` | Bạn đã có số lượt giữ chuỗi tối đa. | You already have the maximum number of streak freezes. |
| `MATERIAL_NOT_FOUND`, `MATERIAL_TRANSCRIPT_NOT_FOUND` | Không tìm thấy bài nghe này. | This lesson could not be found. |

### BUG-35 to BUG-38: check of backend `a517134`

- AC-593 (BUG-35): When someone assigns or removes their own role with their id in any mix of capitals, then the answer is 403 `IAM_SELF_ROLE_CHANGE` and nothing changes. Locking one's own account (ADM-BE-06) follows the same rule. Ids from an address or a body are put in lower case in one shared place, so every later comparison is safe.
- AC-594 (BUG-36): When `limit` is `0`, negative, not a whole number, not a number or above the limit of the list, then every paginated API answers 400 `VALIDATION_ERROR` on `limit`. This includes `/admin/audit-logs`, `/admin/role-assignments` and `/admin/media`, which all lower the limit to 100 the same way. One test runs over every DTO that extends the shared one.
- AC-595 (BUG-37): When `page` is above 1,000,000, below 1 or not a whole number, then every paginated API answers 400 `VALIDATION_ERROR` on `page`. A page after the last one still answers 200 with an empty list.
- AC-596 (BUG-38): When the server runs in `Asia/Ho_Chi_Minh` and the database in UTC, or the reverse, then `createdAt` and `updatedAt` of a new row differ from the real time by less than 5 seconds, in the audit log and in at least one table that uses `BaseEntity`; `from` and `to` of the audit log find the right rows; and `lastUsedAt` after migration `0016` equals the sign-in time. With both in UTC nothing changes.
- AC-597 (BUG-39): When running `tsc --noEmit` in `frontend/apps/web`, then `profile-card.spec.tsx` passes with zero type errors and no type-cast bypasses (`as any` / `as unknown as`), providing all required `UserInfo` fields in the test fixture.
- AC-598 (BUG-40): When running `tsc --noEmit` in `backend`, then `migration-runner.spec.ts` passes with zero type errors and no type-cast bypasses (`as any` / `as unknown as`), matching the expected return type of `mockImplementation`.
- AC-599 (BUG-41): When viewing media asset usages in `MediaDetailSheet` (from `GET /admin/media/:id`), then `mediaUsageMapper` parses `usages[].label` as `I18nString` and renders the localized text via `i18nText` (falling back to English for word labels), never `[object Object]`.
- AC-600 (BUG-42): When calling `mediaService.deleteMedia`, then `DELETE_CONFIG` is passed as the 3rd (`config`) argument to `_delete` (with `undefined` as the 2nd `params` argument), verified by unit test.
- AC-601 (BUG-43): When an API request fails on `vocabulary-list-page.tsx`, then no local `toast.error` is called in the feature layer, so only the single error toast from `CoreService` is shown.
- AC-602 (BUG-44): When calling any `@lumen/admin` service module (`media`, `vocabulary`, `access`, `material`, and any new admin module) through `BaseApiService`, then every registered mapper maps a single item (matching `BaseApiService` per-element mapping, never wrapping `{ items, total }` or arrays) and every parameterized endpoint passes `pathParams` instead of pre-formatting `:id` URLs so detail and impact mappers run. Unit tests exercise the real `BaseApiService` mapping pipeline for list, detail, and nested endpoints in each admin service module.
- AC-603 (UI-13): When opening the Daily Goal modal (`daily-goal-dialog.tsx`), then the 4 preset cards (15/30/45/60 min) and the custom 5–180 min box use a balanced concentric border-radius relative to the parent dialog, a thin subtle border token in default state, and a clean primary border/ring in selected state, in both light and dark modes.
- AC-604 (UI-13): When viewing the 4 preset cards in the Daily Goal modal in both English and Vietnamese at 375 px and 1440 px, then vertical spacing and text layout are refined so preset descriptions do not prematurely truncate with ellipsis (`...`) where they can fit cleanly.
- AC-605 (UI-13): When auditing similar selectable option cards across `frontend/apps/web` using the same oversized-radius/heavy-border pattern, then they adopt the same concentric radius and subtle/primary border tokens for visual consistency, verified visually with Aside in light and dark mode at 375 px and 1440 px.

For BUG-38, set the time zone of each database connection to the one of the server, through one shared helper used wherever a connection is opened: the app, the migrations, the memory commands and the seed. Then neither a migration nor a change to `0016` is needed. Do not force the server to UTC: the leaderboard week follows the server's day (`D-62`). Rows already written on developers' machines are not corrected. If this way does not work, tell BA before changing column types.

### Editing a word that has sources (SEED-02)

- AC-83: When an `ADMIN` changes the CEFR level, IPA or audio, then the old source of that field is dropped and the sources of other fields stay; the new level has `cefrLevelEstimated` `false`. Sending the old value again changes neither the source nor the estimate label.

## Interface states

| Place | Loading | Empty | Error | No access |
| --- | --- | --- | --- | --- |
| Profile form | Save is disabled and shows a waiting state | Fields without data are empty, with a hint label | Input errors under the field; API errors reported by `CoreService` | 401 goes to sign-in |
| Word detail | The pressed button is disabled until there is a result | Without a card id, study buttons are hidden | The old level is restored | 404: message, the detail sheet closes |
| Delete confirmation | Delete is disabled | Does not apply | The dialog closes, the folder is still there | 403: message, the folder is still there |
| Folder list | Existing skeleton | Existing empty state | Existing error state with a retry button | Does not apply |
| Folder page | Existing skeleton | Existing "No words yet" | Existing error state | 404: existing not-found page |

Do not call `toast.error` in a feature, because `CoreService` already reports the error. New text must be in both `en.json` and `vi.json`.

## Required approach

- FE: hooks return unwrapped data, services return `BaseResponse`. The cache keeps `BaseResponse`; optimistic updates must read and write `data`.
- FE: add `status?: number` to `ApiError` where it is thrown at `API/base-api.service.ts:191`. The retry rule reads the HTTP code through one shared function, without a type cast.
- FE: the key `studyKeys.dueWords()` must not end in `undefined`.
- FE: the profile form uses `useZodForm`. Keep one profile form on the Settings page, including the phone number.
- FE: `wordMapper` does not use the word id as the card id. The folder word list returns the card id in `id`, so it needs its own mapper.
- BE: check access in the handler or the query, not in the controller. Only roles use `@Roles(Role.ADMIN)` with `RolesGuard`.
- BE: set `userId` in the request context after `JwtAuthGuard` has finished.
- Every AC about logic has at least one unit test in `__tests__/`. ACs about access must include a refused case.

## Effect on existing features

- Seed scripts write through repositories, not the API, so locking words to `ADMIN` does not affect seed.
- Ordinary users can no longer edit shared words through the API. No part of the interface uses this today.
- Quick search uses the topic API: it still finds system topics and topics in the user's own folders.
- Old data with an empty `createdBy` is left as it is.
- The two removed paths never worked, so nobody is affected.
- This group needs no table change.
- Overview numbers may drop for people who studied cards in another person's private folder. Their old progress is not deleted.

## Decisions

Decided by BA on 2026-12-24: `D-05` to `D-13` and `D-38` to `D-41` in `decisions.md`.
