# Spec: admin app

Author: BA-2, 2026-12-24. Code read at backend `a2b05b1`, frontend `ed15d75`.
Numbers: AC-250 to AC-399, D-120 to D-149. Migrations: three files, `0011` to `0013`.
Permissions, roles and the audit log are defined in `spec-rbac.md` and only referred to here.

Paths: `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`, `WEB/` = `frontend/apps/web/src/`, `ADM/` = `frontend/apps/admin/src/`.

## Goal

Staff run Lumen without touching the database: Content curates words and approves AI text, CS helps one learner at a time, Marketing reaches learners without seeing who they are, and Admin controls access and settings.

## Scope and order

| Part | Contents | Used by |
| --- | --- | --- |
| A. Shell | Vite app, sign-in, permission menu, data table, forms | Everyone |
| B. Content | Words, review queue, folders and topics, images and audio, dictation lessons | Content |
| C. Users | Find, inspect, correct, lock, sign out | CS |
| D. Access | Roles, staff, audit log | Admin |
| E. Marketing | Campaigns, banners, in-app notifications | Marketing |
| F. Overview | Numbers for each role | By permission |
| G. Settings | Three system settings | Admin |
| H. Import and export | Words as CSV | Content |

B comes first because it is how the seed data gets reviewed.

## Out of scope

- Deployment of the admin app. It only has to run and build locally.
- Email, SMS and push campaigns. Marketing messages are in-app only.
- Support tickets and chat. CS works from a learner's request received elsewhere.
- Signing in as a learner, editing learning progress, deleting an account for a learner.
- Bulk actions on learners.
- Changing FSRS parameters.
- Creating dictation lessons in the app; they come from the seed.

## Current state

There is no admin app. Findings that shape the design:

| Finding | Consequence |
| --- | --- |
| `PUT /vocabulary/words/:id` replaces all definitions when any are sent, giving them new ids and losing sources and relations | Admin gets its own contract that edits definitions by id |
| No `version` column on words, folders or topics | Two editors overwrite each other silently. Add one |
| `StorageService` knows only Cloudinary and R2, and cannot delete | Local work needs a local storage provider |
| `vocab_memory_states` hangs on the word (`spec-memory.md`) | Deleting a word destroys learners' memory of it. Deleting a folder only removes flashcards once MEM-02 is in |
| The seed can run again | It must not undo admin edits or bring back deleted items |
| No table exists for banners, campaigns, settings or media | New tables below |
| No job scheduler is installed | Scheduled notifications need `@nestjs/schedule` |
| Throttling is 100 requests a minute per IP | A bulk action must be one request |

## Reusing the frontend packages

No package imports `next/*` or `next-intl`. All Next.js coupling is in `apps/web`.

| Package | Usable from Vite | What to do |
| --- | --- | --- |
| `@lumen/uikit` | Yes; Storybook already builds it with Vite. `next-themes` works in any React app | Nothing. `'use client'` lines are harmless |
| `@lumen/hooks` | Yes | Nothing |
| `@lumen/utils` | Yes. `cookies.ts` reads `process.env.NODE_ENV`, which Vite replaces | Receives the i18n helpers below |
| `@lumen/shared-api` | Yes, after `pnpm --filter @lumen/shared-api build`, because `main` is `dist` | Receives the authenticated client below |
| `@lumen/typescript-config` | `react-library.json` is Next-free | Nothing |
| `@lumen/eslint-config` | No; it exports only `next.mjs` | Add `react.mjs` |

**Smallest split.** Move only code that both apps need and that is already free of Next.js. Update the imports in the web app; do not leave re-exports behind.

| Move | From | To |
| --- | --- | --- |
| `Locale`, `I18nString`, `i18nText`, `getSecondaryI18nText`, `includesI18n` | `WEB/shared/types`, `WEB/shared/utils/i18n.ts` | `@lumen/utils` |
| `toI18nString`, `pagingMapper`, `idResponseMapper` | `WEB/services/core/core.mappers.ts` | `@lumen/shared-api` |
| `shouldRetryQuery`, `isMissingPageError` | `WEB/shared/utils/query.ts` | `@lumen/shared-api` |
| Token header, single refresh, request queue | `WEB/services/core/core.service.ts` | `AuthenticatedApiService` in `@lumen/shared-api` |

`AuthenticatedApiService` receives `baseURL`, `getTokens`, `onTokensRefreshed`, `onSessionExpired`, `onError` and `onNetworkError` in its constructor, so it knows no store, toast or environment variable. Each app keeps a thin `CoreService` that supplies them.

Not shared: sidebar, header, error pages and the language switcher of the web app, all tied to Next.js routing. The admin app writes its own from `uikit`.

## Admin app structure

`frontend/apps/admin`, package `@lumen/admin`, React 19, Vite, TypeScript, port `3001`.

```
ADM/
  main.tsx, router.tsx, providers.tsx
  routes/            one file per route: URL schema, permission, page
  features/<module>/ pages, components, hooks, schemas, portals
  services/<module>/ types, mappers, registry, keys, service, index
  shared/            components, hooks, constants, enums, i18n
  store/             admin session
```

Folder names, file names, service layout, `usePortal`, `useZodForm`, i18n rules and the 300-line limit are those of `.agents/skills/frontend/SKILL.md`. Differences:

| Topic | Web | Admin |
| --- | --- | --- |
| Routing | Next.js App Router | `@tanstack/react-router`, routes declared in code |
| Text | `next-intl` | `use-intl`, same `useTranslations` API, own `en.json` and `vi.json` |
| Language | URL segment | Stored choice, Vietnamese by default; no URL segment |
| Environment | `NEXT_PUBLIC_API_URL` | `VITE_API_URL` |

### New libraries

| Library | Where | Why |
| --- | --- | --- |
| `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite` | admin | Build. Use the Vite and Tailwind versions Storybook already uses |
| `@tanstack/react-router` | admin | Validates search parameters by schema, which is what filters on the URL need. `react-router` 8.5.5 needs React 19.2.7 or later; the repo is on 19.2.4 |
| `use-intl` | admin | Already in the lockfile as the core of `next-intl`; pin the same version |
| `recharts` | admin | Charts in the overview; already in the lockfile |
| `@fastify/multipart` | backend | File uploads |
| `sharp` | backend | Checks that a file is really an image, resizes, converts to WebP, strips metadata |
| `csv-parse` | backend | Reads CSV with quotes and line breaks |
| `@nestjs/schedule` | backend | Sends scheduled notifications |

No table library: the server sorts, filters and pages, so the table only renders rows. Nothing else is added without a BA decision.

## Sign-in and session

- Same email code and Google sign-in APIs as the web app.
- After sign-in the app calls `GET /api/iam/me/access`. With an empty `permissions` list it shows "This account has no access to the admin app" and a sign-out button, nothing else.
- The session is stored under `lumen-admin-auth`, separate from the learner app, and holds only the two tokens. Permissions stay in memory.
- Permissions are read again on load, when the tab gets focus, and after any 403.
- After sign-in the person returns to the address they opened. Only addresses inside the admin app are accepted.

## Behaviour common to all screens

### Permissions

- The menu shows only what the person can open. The first allowed item is the home page.
- Opening an address without permission shows the no-access state with the name of the missing permission.
- An action without permission is hidden, not disabled. With read permission only, one line says the screen is read-only.
- Hiding is for convenience. The backend is what blocks (`spec-rbac.md`).

### Data table

One shared component, `DataTable`, in `ADM/shared/components/data-table`.

| Part | Rule |
| --- | --- |
| Search | Applied 300 ms after typing stops; trimmed; at most 100 characters |
| URL | `search`, filters, `sort` (`field` or `-field`), `page` and `limit` are on the URL. Default values are left out. A bad value falls back to the default without an error |
| History | Changing a filter, sort or page adds one history step; typing in search replaces the current step |
| Page | 20 rows by default; 20, 50 or 100. Any filter or sort change returns to page 1. A page past the end moves to the last page |
| Sort | On the server, always with `id` as the last key so rows never repeat or vanish between pages |
| Reloading | Old rows stay visible and dimmed; no skeleton after the first load |
| Selection | Kept across pages, cleared when the search or a filter changes |
| Select all matching | Offered after the whole page is selected. Sends the filter, not the ids |
| Narrow screens | Below 768 px each row becomes a two-line item; filters open in a sheet; no sideways page scroll |
| Keyboard | Headers, checkboxes and rows are reachable by Tab, sort state is exposed through `aria-sort` |

### States

| State | Shows |
| --- | --- |
| Loading | Skeleton with the shape of the screen |
| Empty | One sentence and the action that fills it, if permitted |
| No result | The active filters and a "Clear filters" button |
| Error | Reason and "Try again"; filters are kept |
| No access | Missing permission |
| Saving | Button locked with a loading mark; the form stays open on error |

### Bulk actions

- One request, one transaction: every target changes or none does.
- `selection` is `{ ids: uuid[] }` with 1 to 500 different ids, or `{ filter, expectedTotal }`.
- With a filter, the server counts again. If the count differs from `expectedTotal`, it answers 409 `ADMIN_SELECTION_CHANGED` and changes nothing.
- A filter may match at most 6,000 rows; more answers 409 `ADMIN_SELECTION_TOO_LARGE`.
- Deleting accepts only `ids`, at most 100.
- Response: `{ changed, unchanged }`. The audit log gets one row per changed target with a shared `batchId`.

### Two people editing

Words, folders, topics, dictation lessons, banners, campaigns and broadcasts have a `version`. Every edit sends the version it started from. A mismatch answers 409 `ADMIN_VERSION_CONFLICT`: the form keeps what was typed and offers "Load the latest version". Every administrative or seed write that changes a word, its definitions or its examples raises the word's version.

### Deleting

The dialog states the effect in numbers, taken from the server when it opens. Deleting a word asks the person to type the word.

### Text

Interface in Vietnamese and English through i18n. Content forms show English and Vietnamese side by side. Dates use the browser's time zone, with the exact time on hover.

## Screens

### B. Content

**Words** `/vocabulary` (`vocabulary.read`)

- Columns: word with IPA, part of speech and first meaning, CEFR level (`~` when estimated), translation status, missing items, updated.
- Search: word or Vietnamese meaning. Filters: level (including "none"), translation status, missing (`IPA`, `AUDIO`, `IMAGE`, `DEFINITION`, `EXAMPLE`, `CEFR`), folder, topic.
- Sort: word, level, frequency rank, updated.
- Bulk: change level, add to a folder, delete.

**Word editor** `/vocabulary/new`, `/vocabulary/$wordId` (`vocabulary.create`, `vocabulary.update`)

- Sections: word and pronunciation, definitions with examples, synonyms and antonyms per definition, image and audio, folders that contain it.
- Definitions and examples can be added, edited, removed and reordered with up and down buttons.
- A field that has a source shows it. Changing the field shows "The source will be removed".
- **Own pronunciation (`D-95`).** Every definition after the first has a switch "This meaning sounds different". On, it shows IPA and audio, US and UK, sent as `definitions[].pronunciation`; off sends `null`. The first definition has no switch. If moving puts a definition with its own pronunciation first, the form says so and does not save, because the server refuses it.
- **Effect on the seed (`D-89`).** When a change will add the word to `vocab_seed_exclusions` as `CONTENT`, one line above the save bar says that Lumen no longer adds meanings or examples to this word by itself. The app cannot undo this.
- The status and the reject reason are shown for each definition and for each example, because each has its own.
- Leaving with unsaved changes asks first.

**Review queue** `/vocabulary/review` (`vocabulary.review`)

- Left: waiting items. Right: one definition with its examples; English and its source beside the Vietnamese AI text.
- Actions: approve, edit then approve, reject with a reason, skip, undo the last decision. Keys: `A`, `E`, `R` then `1`–`4`, `S`, `Z`, `J`/`K`. Keys do nothing while a text field has focus.
- Reasons: wrong meaning, unnatural, example does not match, spelling.
- Filters: status (waiting, rejected), level, folder. Bulk approve for selected items only, at most 100; no "select all matching".
- Skip changes nothing on the server.

**Folders and topics** `/folders`, `/folders/$folderId` (`folder.read`)

- Lists system folders only. Learners' private folders never appear, and asking for one answers 404.
- Folder page: details, cover, ordered topics, and a table of words. Words can be added by search, removed, or moved to another topic, in bulk.
- Deleting a topic keeps its words in the folder without a topic.

**Images and audio** `/media` (`media.read`)

- Two tabs. Search by file name; filter used or unused; sort by date or size.
- Before uploading, the person chooses what the files are for (`preset`). Only the presets they may use are listed; with one, it is shown as text.
- Upload one or several files, each with its own progress and error. Details show where the file is used.
- Lists files uploaded through the admin app. Seed files in the repo are not listed.

**Dictation lessons** `/materials`, `/materials/$materialId` (`material.read`, `material.update`)

- The menu label is "Nghe chép", the same as in the learner app.
- List: title, level, number of sentences, translation status. A lesson has one status for all its text (FEAT-02), not one per sentence.
- Edit the title, description and sentence translations, and approve the whole lesson. Editing alone does not change the status, because the other sentences may still be unread. There is no reject: a wrong translation is corrected here.
- Transcripts and audio are read-only, because changing them breaks scoring and timing.

### C. Users

**List** `/users` (`user.read`): avatar, name, masked email, joined, status. Search by name, or by a full email address, which must match exactly. Filters: status (active, locked), joined between. Sort: joined, name. No bulk selection, no export.

**One person** `/users/$userId`

| Block | Needs | Shows |
| --- | --- | --- |
| Account | `user.read` | Name, avatar, masked email, sign-in method, joined, time zone, lock state and reason |
| Contact | `user.read-contact` | Full email and phone after pressing "Show contact details"; hidden again on leaving. Each press is logged |
| Learning | `user.read-progress` | Streak, XP, words by memory level 1 to 5, words due, study days in the last 30 days. No answers, no private folders |
| Actions | `user.update`, `user.lock`, `user.revoke-sessions` | Correct the name, remove the avatar, lock or unlock, sign out everywhere |

A staff account is marked "Staff". Only an admin sees actions on it, and nobody sees "Lock" on their own account. An account without a name shows "No name" with the masked email, also in dialogs.

### D. Access

- **Roles** `/roles` (`role.read`): role list and permission table grouped by resource. Saving first shows what is added and removed and how many people are affected. Turning on any action also turns on the matching `read` permission in the form. Below 768 px the permissions are a read-only list, with one line saying that editing needs a wider screen, and roles cannot be created, renamed or deleted. Unsaved changes made before narrowing are kept, one line gives their number, and other roles can still be read.
- **Staff** `/staff` (`role.read`): people with roles, assign by email, remove. The person's own row has no action.
- **Audit log** `/audit` (`audit.read`): filters actor, action, target type, time. A row opens the before and after values. A `batchId` link shows the whole bulk action.

These screens use the APIs in `spec-rbac.md`.

### E. Marketing

Marketing sees audience sizes, never people. A size under 5 is shown as "fewer than 5".

| Audience | Who |
| --- | --- |
| `ALL` | Every account that is not locked or deleted |
| `NEW` | Joined in the last 7 days |
| `ACTIVE` | Studied in the last 7 days |
| `INACTIVE` | Joined more than 7 days ago and has not studied in the last 7 days |

**Campaigns** `/campaigns`: name, start, end, audience, goal note. A campaign groups banners and broadcasts and shows their combined results. An item in a campaign shows the campaign's audience as text, without a choice. Pausing a campaign hides its banners and stops its unsent broadcasts.

**Banners** `/banners`: title, text, button label, button target, image, start, end, priority. Preview in both languages at phone and desktop width. The learner's overview shows at most one banner: highest priority, then latest start. Closing it hides it on that device. A banner that has been published shows its views and clicks.

**Notifications** `/broadcasts`: title and text in both languages, audience, send now or at a time. The confirm dialog shows the audience size. After sending it cannot be edited or recalled.

| Item | States |
| --- | --- |
| Banner, campaign | `DRAFT` → `PUBLISHED` ⇄ `PAUSED`. "Upcoming", "running" and "ended" are computed from the dates |
| Broadcast | `DRAFT` → `SCHEDULED` → `SENDING` → `SENT`; `SCHEDULED` → `DRAFT` by cancelling |

### F. Overview

`/` shows only the blocks the person may see.

| Block | Needs | Contents |
| --- | --- | --- |
| Learners | `analytics.read` | New and active learners per day, words started and words reviewed per day, for 7, 30 or 90 days, compared with the previous period |
| Content | `vocabulary.read` | Items waiting for review, rejected items, words missing IPA, audio, image or examples. Each number opens the filtered list |

Someone with neither permission lands on their first allowed screen.

### G. Settings

`/settings` (`setting.read`, `setting.update`). The keys are fixed in code:

| Key | Type | Default | Effect |
| --- | --- | --- | --- |
| `registrationOpen` | boolean | `true` | When off, an unknown email or Google account cannot create an account; existing people sign in as usual |
| `supportEmail` | email or null | `null` | Shown as a link in Settings, Help and the locked-account message (EXP-07) |
| `maintenanceNotice` | I18nString or null | `null` | Strip at the top of the learner app, up to 200 characters. Both languages, or neither |

Secrets and environment variables never appear here.

### H. Import and export

**Export** (`vocabulary.export`): the words matching the current filter, as CSV.

**Import** `/vocabulary/import` (`vocabulary.import`): choose a file, read the preview, confirm.

- UTF-8 CSV, at most 5 MB and 5,000 rows. One row per example; rows with the same `term`, `partOfSpeech` and `definitionEn` form one definition.
- Columns: `term`, `phoneticUs`, `phoneticUk`, `cefrLevel`, `partOfSpeech`, `definitionEn`, `definitionVi`, `exampleEn`, `exampleVi`, `synonyms`, `antonyms`. `term`, `partOfSpeech`, `definitionEn` and `definitionVi` are required. Synonyms and antonyms are separated by `;`.
- **Only new words are added.** A word that already exists is listed as skipped and is not changed.
- The person states where the Vietnamese comes from: "AI-written" (default), which goes to the review queue, or "Written or checked by a person", which needs `vocabulary.review`.
- A synonym or antonym must be in the word bank or in the same file; otherwise the row is invalid.
- Any invalid row blocks the import. The preview lists row, column and reason.
- When the file has no new word, the preview says so and offers no import.
- Optional target folder and topic, shown only with `folder.update`.

## Rules for content data

**Translation status.** A new value `AI_REJECTED` joins `SOURCED`, `AI_UNREVIEWED`, `HUMAN_REVIEWED` and `null`.

| Event | Result |
| --- | --- |
| Vietnamese text changed in the editor | `HUMAN_REVIEWED`, `translationSource` emptied |
| English text changed in the editor | `source`, `sourceRef` and `attribution` of that item emptied |
| Text sent back unchanged | Nothing changes |
| Approved | `HUMAN_REVIEWED`, reason emptied |
| Rejected | `AI_REJECTED` with a reason |

**What learners see of rejected text.** A rejected example is left out. A rejected definition keeps its English and returns an empty `vi`, which the web app already replaces with English. This applies to every learner API that returns definitions or examples, and to search. Implement it once in the mapping layer.

**The seed** (tell DATA; extends SEED-05 and `D-59`):

| Case | Seed must |
| --- | --- |
| Definition or example with status `HUMAN_REVIEWED` | Leave it alone |
| `AI_REJECTED`, new Vietnamese text differs | Replace it and set `AI_UNREVIEWED` |
| `AI_REJECTED`, same text | Leave it rejected |
| Folder or topic whose `updated_by` is not null | Leave name, description, image and order alone |
| Item listed in `vocab_seed_exclusions` as `WORD`, `FOLDER`, `TOPIC` or `CARD` | Not create it again |
| Word listed there as `CONTENT` | Add no definition or example to it. Those still there follow the status rules above |
| Word created by an admin (`created_by` is not null) | Leave the whole word alone |
| Dictation lesson whose `updated_by` is not null, or whose `translationStatus` is `HUMAN_REVIEWED` (SEED-07) | Leave the whole lesson alone: its own fields, sentences and translations |

The `CONTENT` and admin-created word rows come from `D-89` and are tested by AC-192 and AC-193 in `backlog.md`. An admin action writes the `CONTENT` row in its own transaction when it deletes a definition or example that has a `sourceRef`, or changes its English text.

Word fields keep the `D-59` rule. All admin writes must therefore set `updated_by`.

## Data

Every new entity extends `BaseEntity` unless noted. `down` steps are written in each file as comments, as in `0009`.

### `0011` content

| Table | Change |
| --- | --- |
| `vocab_words`, `vocab_folders`, `vocab_topics`, the materials table | `version` integer not null default 1 |
| `vocab_definitions`, `vocab_examples` | `reviewReason` varchar(30) nullable |

**`vocab_seed_exclusions`**: `kind` (`WORD`, `FOLDER`, `TOPIC`, `CARD`, `CONTENT`), `key` varchar(255); primary key on both. Keys: lower-cased term; folder id; topic id; `<folderId>:<lower term>`; and for `CONTENT` the lower-cased term. The seed must give folders and topics fixed ids. Creating the item again in the admin app removes its row; a `CONTENT` row is never removed by the app.

**`media_assets`**

| Column | Type | Notes |
| --- | --- | --- |
| `kind` | varchar(10) | `IMAGE`, `AUDIO` |
| `preset` | varchar(20) | See upload API |
| `url`, `storageKey` | varchar(500), varchar(255) | |
| `fileName` | varchar(255) | Original name, for display only |
| `mimeType`, `bytes` | varchar(50), integer | Of the stored file |
| `width`, `height` | integer, nullable | Images |
| `checksum` | varchar(64) | SHA-256 of the uploaded file; unique with `preset` |

### `0012` marketing

- **`marketing_campaigns`**: `name` varchar(100), `note` varchar(500) nullable, `audience`, `startsAt`, `endsAt`, `status`, `version`.
- **`marketing_banners`**: `campaignId` nullable (`ON DELETE RESTRICT`), `title`, `body`, `ctaLabel` jsonb, `ctaPath` varchar(255), `imageUrl`, `audience`, `startsAt`, `endsAt`, `priority` integer 0–100, `status`, `version`.
- **`marketing_banner_stats`**: primary key (`bannerId`, `day`), `views`, `clicks`. Holds no user id.
- **`marketing_broadcasts`**: `campaignId` nullable (`ON DELETE RESTRICT`), `title`, `body` jsonb, `path` varchar(255) nullable, `audience`, `scheduledAt`, `sentAt`, `recipientCount`, `status`, `version`.
- **`notifications`**: add `broadcastId` uuid nullable and `path` varchar(255) nullable; unique (`broadcastId`, `userId`).

An item in a campaign takes the campaign's audience, and is shown or sent only inside the campaign's dates.

### `0013` settings

**`app_settings`**: `key` varchar(50) primary key, `value` jsonb, `updated_at`, `updated_by`. A missing row means the default.

`0014` to `0018` belong to `spec-experience.md`. Files may ship in any order, and nobody renames a file that has already run.

## API contract

Conventions are in `api-contract.md`; common 401 and 403 errors are in `spec-rbac.md`. All paths below start with `/api`. Every admin list takes `page` and `limit` (1 to 100, default 20) and returns `{ items, meta }`. Ids must be uuid, otherwise 400 `VALIDATION_ERROR`. An unknown `sort` or filter value is 400. `POST` answers 201, others 200. "Bulk errors" means 409 `ADMIN_SELECTION_CHANGED` and 409 `ADMIN_SELECTION_TOO_LARGE`; "version error" means 409 `ADMIN_VERSION_CONFLICT`.

### Words

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/vocabulary/words` | `vocabulary.read` | `search`, `level[]`, `status[]`, `missing[]`, `folderId`, `topicId`, `sort` = `term`, `cefrLevel`, `frequencyRank`, `updatedAt` | List of row | 400 |
| `GET /admin/vocabulary/words/:id` | `vocabulary.read` | | Detail | 404 `VOCAB_WORD_NOT_FOUND` |
| `POST /admin/vocabulary/words` | `vocabulary.create` | Word body | `{ id }` | 409 `VOCAB_WORD_ALREADY_EXISTS` |
| `PUT /admin/vocabulary/words/:id` | `vocabulary.update` | Word body and `version` | `{ version }` | 404; 409 `VOCAB_WORD_ALREADY_EXISTS`; version error |
| `GET /admin/vocabulary/words/:id/impact` | `vocabulary.delete` | | `{ folders, privateFolders, learners }`, counts only | 404 |
| `POST /admin/vocabulary/words/bulk-level` | `vocabulary.update` | `{ selection, cefrLevel }` | `{ changed, unchanged }` | Bulk errors |
| `POST /admin/vocabulary/words/bulk-delete` | `vocabulary.delete` | `{ ids, expectedLearners }` | `{ changed, unchanged }` | 409 `VOCAB_DELETE_IMPACT_CHANGED` when more learners are affected than stated |
| `POST /admin/vocabulary/words/bulk-impact` | `vocabulary.delete` | `{ ids }` | As impact | |

- **Row:** `{ id, term, phoneticUs, phoneticUk, cefrLevel, isCefrEstimated, partOfSpeech, meaning, translationStatus, missing[], updatedAt, version }`. `partOfSpeech` and `meaning` come from the first definition. `translationStatus` is the one that needs most attention: `AI_REJECTED`, `AI_UNREVIEWED`, `HUMAN_REVIEWED`, `SOURCED`, then `null`.
- **Detail:** all word fields, `sources`, `imageUrl`, `version`, ordered `definitions[]` with `id`, `source`, `sourceRef`, `translationSource`, `translationStatus`, `reviewReason`, `synonyms[]`, `antonyms[]`, `examples[]`; and `folders[]` `{ id, name, topicId, topicName }` for system folders only.

**Word body**

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `term` | string | Yes | `D-85`: cleaned, 1–100 |
| `phoneticUs`, `phoneticUk` | string or null | No | 100 |
| `cefrLevel` | enum or null | No | A1–C2 |
| `confirmCefrLevel` | boolean | No | `true` removes the estimate mark (`D-131`) |
| `imageUrl`, `audioUsUrl`, `audioUkUrl` | string or null | No | The current value, or the `url` of a media asset of the right kind; otherwise 400 `MEDIA_NOT_ALLOWED` |
| `definitions` | array | Yes | 1–20 |
| `definitions[].id` | uuid | No | Must belong to this word. Missing means new. A stored definition not in the list is deleted |
| `definitions[].partOfSpeech` | enum | Yes | |
| `definitions[].definition.en`, `.vi` | string | Yes; `vi` may be empty only if it already was | 1–1,000 |
| `definitions[].pronunciation` | object or null | No | Only when it sounds different from the word; see "Own pronunciation of a definition" in `api-contract.md` |
| `definitions[].synonyms`, `.antonyms` | string[] | No | At most 20 each; must be existing words other than this one, otherwise 400 |
| `definitions[].examples` | array | No | At most 10; `id` works as above; `sentence.en`, `.vi` 1–500 |

Order in the arrays is the display order. `VOCAB_WORD_ALREADY_EXISTS` exists today with status 400; it becomes 409.

### Review

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/vocabulary/reviews` | `vocabulary.review` | `status` = `AI_UNREVIEWED` (default) or `AI_REJECTED`, `level[]`, `folderId`, `search` | List of definitions | 400 |
| `POST /admin/vocabulary/reviews` | `vocabulary.review` | `{ decision, reason, items }` | `{ changed, unchanged }` | 409 `VOCAB_REVIEW_CONFLICT` with the ids |

- A definition is listed when it, or any of its examples, has the status. It returns `{ definitionId, word: { id, term, phoneticUs, phoneticUk, cefrLevel }, partOfSpeech, definition, pronunciation, source, translationStatus, reviewReason, examples[] }`. Order: frequency rank, word, definition order. When `pronunciation` is not null, the screen shows it instead of the IPA of the word (`D-95`).
- `decision`: `APPROVE`, `REJECT`, `REOPEN`. `reason` is required for `REJECT` only: `WRONG_MEANING`, `UNNATURAL`, `EXAMPLE_MISMATCH`, `SPELLING`.
- `items`: 1 to 300 of `{ type: 'DEFINITION' | 'EXAMPLE', id, seen: { en, vi }, vi? }`. `seen` is the text on screen. If any stored text differs from `seen`, nothing changes. `vi` replaces the Vietnamese when approving or reopening; 1–1,000 characters for a definition, 1–500 for an example.
- `REOPEN` returns an item to `AI_UNREVIEWED`; undo uses it with the previous `vi`. An item with status `SOURCED` or `null` answers 400.

### Folders and topics

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/vocabulary/folders` | `folder.read` | `search`, `sort` = `name`, `updatedAt` | `{ id, name, category, imageUrl, wordCount, topicCount, updatedAt, version }` | |
| `GET /admin/vocabulary/folders/:id` | `folder.read` | | Folder and ordered `topics[]` `{ id, name, imageUrl, wordCount, version }` | 404 `VOCAB_FOLDER_NOT_FOUND` |
| `POST /admin/vocabulary/folders` | `folder.create` | `name`, `description`, `category`, `imageUrl` | `{ id }` | 409 `VOCAB_FOLDER_NAME_TAKEN` |
| `PUT /admin/vocabulary/folders/:id` | `folder.update` | The same and `version` | `{ version }` | 404; 409 as above; version error |
| `GET /admin/vocabulary/folders/:id/impact` | `folder.delete` | | `{ words, topics, learners }` | 404 |
| `DELETE /admin/vocabulary/folders/:id` | `folder.delete` | | none | 404 |
| `POST /admin/vocabulary/folders/:id/words` | `folder.update` | `{ selection, topicId? }` | `{ changed, unchanged }` | 404; bulk errors |
| `POST /admin/vocabulary/folders/:id/words/bulk-remove` | `folder.update` | `{ selection }` | `{ changed, unchanged }` | 404; bulk errors |
| `POST /admin/vocabulary/folders/:id/words/bulk-move` | `topic.update` | `{ selection, topicId \| null }` | `{ changed, unchanged }` | 404; bulk errors |
| `POST /admin/vocabulary/folders/:id/topics` | `topic.create` | `name`, `imageUrl` | `{ id }` | 404; 409 `VOCAB_TOPIC_NAME_TAKEN` |
| `PUT /admin/vocabulary/topics/:id` | `topic.update` | The same and `version` | `{ version }` | 404 `VOCAB_TOPIC_NOT_FOUND`; 409 as above; version error |
| `PUT /admin/vocabulary/folders/:id/topic-order` | `topic.update` | `{ topicIds }`, every topic once | none | 409 `VOCAB_TOPIC_ORDER_CHANGED` when the set differs |
| `DELETE /admin/vocabulary/topics/:id` | `topic.delete` | | none | 404 |

- `name`: both languages, 1–100. `description`: at most 500 per language. `category`: both languages, 1–60. Names are unique among system folders, and topics within a folder, per language, ignoring case.
- In `selection`, `filter` takes the same fields as the word list. `topicId` must belong to the folder, otherwise 400.
- System folders only. A private folder's id answers 404. `authorId` is the person who created it; the folder has `isSystem: true`.

### Media

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/media` | `media.read` | `kind`, `search`, `used` = `true`, `false`, `sort` = `createdAt`, `bytes` | Asset and `isUsed` | 400 |
| `GET /admin/media/:id` | `media.read` | | Asset and `usages[]` `{ type, id, label }`, at most 50 | 404 `MEDIA_NOT_FOUND` |
| `POST /admin/media` | `media.upload` | multipart: `file`, `preset` | Asset | 400 `MEDIA_INVALID_FILE`; 413 `MEDIA_TOO_LARGE`; 502 `MEDIA_STORAGE_FAILED` |
| `DELETE /admin/media/:id` | `media.delete` | | none | 404; 409 `MEDIA_IN_USE` |

| `preset` | Accepts | Stored as |
| --- | --- | --- |
| `WORD_IMAGE`, `TOPIC_IMAGE` | PNG, JPEG, WebP up to 5 MB | WebP, fits 512×512, at most 60 KB |
| `FOLDER_COVER`, `BANNER_IMAGE` | The same | WebP, 1200×675 cropped to centre, at most 120 KB |
| `WORD_AUDIO` | MP3 up to 1 MB | Unchanged |

- The type is read from the content, never from the name or the header. SVG is refused because it can carry scripts. An image over 40 megapixels is refused.
- Quality is lowered in steps to reach the size limit; if it cannot, 400.
- The same file with the same preset returns the existing asset and stores nothing.
- The storage key is generated by the server; the original name is never part of a path.
- Marketing may upload only `BANNER_IMAGE`: other presets also need `vocabulary.update` or `folder.update`, otherwise 403.
- Storage is chosen by `MEDIA_STORAGE` = `local` or `remote`. `local` writes to `backend/storage/media`, ignored by git and served at `/media/`. `remote` uses the existing `StorageService`, which gains a delete method. The app refuses to start with `local` when `NODE_ENV` is `production`.
- `usages[].label` is bilingual text; for a word it has only `en`. Learners' private folders are never listed as a use and do not block deletion: staff must not learn about them, and no API lets a learner give a folder one of these files.
- Deleting removes the row, then the file. A failure on the file is written to the server log.

### Dictation lessons

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/materials` | `material.read` | `search`, `level[]`, `status[]`, `sort` = `title`, `level`, `updatedAt` | List | 400 |
| `GET /admin/materials/:id` | `material.read` | | Lesson with its one `translationStatus` and its `sources`, and its sentences | 404 |
| `PUT /admin/materials/:id` | `material.update` | `title`, `description`, `sentences[]` `{ id, vi }`, `approve`, `version` | `{ version }` | 404; version error |

`approve: true` sets the lesson's `translationStatus` to `HUMAN_REVIEWED`; without it the status stays as it was. Every change sets `updated_by` on the lesson, even when only a sentence changed, because the seed rule reads it there. Sentences have no status of their own, and there is no reject or `reviewReason` for lessons. Column names follow FEAT-02.

### Users

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/users` | `user.read` | `search`, `status` = `ACTIVE`, `LOCKED`, `joinedFrom`, `joinedTo`, `sort` = `createdAt`, `fullName` | `{ id, fullName, avatarUrl, maskedEmail, createdAt, isLocked, isStaff }` | 400 |
| `GET /admin/users/:id` | `user.read` | | The same and `authProvider`, `timeZone`, `lockedAt`, `lockedReason` | 404 `AUTH_USER_NOT_FOUND` |
| `POST /admin/users/:id/contact-views` | `user.read-contact` | | `{ email, phone }` | 404 |
| `GET /admin/users/:id/progress` | `user.read-progress` | | `{ currentStreak, longestStreak, totalXpEarned, memoryLevels, dueToday, studyDays[] }` | 404 |
| `PUT /admin/users/:id` | `user.update` | `fullName?`, `removeAvatar?` | none | 404; 403 `IAM_PRIVILEGE_EXCEEDED` |
| `POST /admin/users/:id/lock` | `user.lock` | `reason` = `ABUSE`, `SECURITY`, `USER_REQUEST`, `OTHER` | none | 403 `IAM_SELF_LOCK`; 403 `IAM_PRIVILEGE_EXCEEDED`; 409 `IAM_LAST_ADMIN` |
| `DELETE /admin/users/:id/lock` | `user.lock` | | none | 404; 403 `IAM_PRIVILEGE_EXCEEDED` |
| `POST /admin/users/:id/session-revocations` | `user.revoke-sessions` | | none | 404; 403 `IAM_PRIVILEGE_EXCEEDED` |

- `maskedEmail`: first character, `***`, and the domain: `h***@gmail.com`. Search containing `@` matches the whole email only, ignoring case; other text matches the name only. No response has IP, user agent or tokens.
- Contact is a `POST` because it writes to the audit log. It is never cached.
- `memoryLevels` has the shape and the levels of `GET /words/overview`, so staff and learner see the same words for the same thing.
- `fullName`: 1–100 after trimming, never emptied. `removeAvatar` also deletes the stored file, as in AC-573 of `spec-experience.md`.
- Locking follows the locked transaction in `spec-rbac.md`, deletes the person's sessions and is repeatable without a second audit row.
- Revoking deletes all sessions. Access tokens carry the session id, so they stop working at once (`D-161` in `spec-experience.md`).

### Marketing

`<item>` is `campaigns`, `banners` or `broadcasts`; permissions are `campaign.*`, `banner.*` and `notification.*`.

| Method and path | Permission | Request | Errors |
| --- | --- | --- | --- |
| `GET /admin/marketing/<item>` | `.read` | `search`, `status[]`, `campaignId`, `sort` = `startsAt` or `scheduledAt`, `updatedAt` | 400 |
| `GET /admin/marketing/<item>/:id` | `.read` | | 404 `MARKETING_NOT_FOUND` |
| `POST /admin/marketing/<item>` | `.create` | Fields | 400 |
| `PUT /admin/marketing/<item>/:id` | `.update` | Fields and `version` | 404; version error; 409 `MARKETING_INVALID_STATE` |
| `DELETE /admin/marketing/<item>/:id` | `.delete` | | 404; 409 `MARKETING_INVALID_STATE` unless `DRAFT`; 409 `MARKETING_CAMPAIGN_NOT_EMPTY` |
| `PUT /admin/marketing/{campaigns,banners}/:id/status` | `.publish` | `{ status, version }`, `PUBLISHED` or `PAUSED` | Version error; 409 `MARKETING_INVALID_STATE` |
| `POST /admin/marketing/broadcasts/:id/send` | `notification.send` | `{ version, scheduledAt? }` | Version error; 409 `MARKETING_INVALID_STATE` |
| `DELETE /admin/marketing/broadcasts/:id/schedule` | `notification.send` | | 409 `MARKETING_INVALID_STATE` |
| `GET /admin/marketing/audiences` | `campaign.read`, `banner.read` or `notification.read` | | |

- Audiences return `{ audience, size, isSmall }[]`; when `isSmall`, `size` is `null`. The same rule applies to `recipientCount`, and to `views` and `clicks` of a banner.
- The audience endpoint accepts any one of the three permissions. `@RequirePermissions` demands all, so RBAC gains `@RequireAnyPermission(...)`, counted as a declaration by the guard and its test.
- Titles 1–80, texts 1–300, button labels 1–30, both languages required. `endsAt` after `startsAt`. `scheduledAt` 1 minute to 90 days ahead.
- `ctaPath` and `path` must start with one `/` and stay inside the learner app: no scheme, no `//`, no `\`.
- A published banner or campaign can be edited; the change is live at once and the dialog says so.
- **Sending.** One command moves the broadcast to `SENDING` with a conditional update, inserts notifications with `INSERT … SELECT … ON CONFLICT DO NOTHING`, then sets `SENT`. The scheduler runs every minute, takes due broadcasts, and also retries any left in `SENDING` for over 5 minutes. The unique index makes a retry harmless.

Learner APIs:

| Method and path | Access | Data |
| --- | --- | --- |
| `GET /banners/active` | SignedIn | One banner `{ id, title, body, ctaLabel, ctaPath, imageUrl }` or `null` |
| `POST /banners/:id/events` | SignedIn | `{ type: 'VIEW' \| 'CLICK' }`; adds one to today's count, stores no user id. 404 if not running |
| `GET /notifications` | Unchanged | Adds `path` |

### Overview, settings, import and export

| Method and path | Permission | Request | Response `data` | Errors |
| --- | --- | --- | --- | --- |
| `GET /admin/analytics/learners` | `analytics.read` | `days` = 7, 30, 90 | `{ totals, previousTotals, daily[] }` of `newLearners`, `activeLearners`, `wordsStarted`, `wordsReviewed` | 400 |
| `GET /admin/vocabulary/summary` | `vocabulary.read` | | `{ words, waiting, rejected, missing: { ipa, audio, image, example } }` | |
| `GET /admin/settings` | `setting.read` | | `{ key, value, updatedAt }[]` | |
| `PUT /admin/settings/:key` | `setting.update` | `{ value }` | none | 400; 404 `SETTING_NOT_FOUND` |
| `GET /settings/public` | Public | | `{ registrationOpen, supportEmail, maintenanceNotice }` | |
| `POST /admin/vocabulary/imports/preview` | `vocabulary.import` | multipart: `file` | `{ checksum, newWords, skipped[], errors[] }`, lists cut at 200 with totals | 400 `IMPORT_INVALID_FILE`; 413 |
| `POST /admin/vocabulary/imports` | `vocabulary.import` | multipart: `file`, `checksum`, `translationOrigin` = `AI`, `HUMAN`, `folderId?`, `topicId?` | `{ created, skipped }` | 400 `IMPORT_HAS_ERRORS`; 409 `IMPORT_FILE_CHANGED`; 403 |
| `GET /admin/vocabulary/words/export` | `vocabulary.export` | Word list filters | `text/csv`, not wrapped | 400 |

- Days are in `Asia/Ho_Chi_Minh` for new learners; study numbers use the learner's `localDate`. Counts come from active review log rows, without `INTRO` rows. A number of people from 1 to 4, daily or total, is returned as `null` with `isSmall`. A hidden day of new learners can be worked out from the total; accepted, because it says nothing about who they are.
- With `registrationOpen` off, first sign-in answers 403 `AUTH_REGISTRATION_CLOSED`, after the code or Google token has been checked.
- Import reads the file twice, once for the preview and once for the write, and keeps nothing on the server between them. The write is one transaction. Adding to a folder also needs `folder.update`.
- Export starts with a UTF-8 byte order mark so Excel shows Vietnamese. A cell starting with `=`, `+`, `-`, `@`, tab or carriage return gets a leading `'`; import removes that mark. Export writes one audit row with the filter and the count.

### Old APIs removed

`POST`, `PUT` and `DELETE /api/vocabulary/words` are deleted when the admin versions ship. The web app has no caller. Learner read APIs, private folder APIs and card APIs are unchanged.

## Acceptance criteria

### Shell (ADMIN-01)

- AC-250: When running `pnpm --filter @lumen/admin dev`, then the app opens on port 3001 and shows sign-in; `build`, `lint`, `test` and type checking pass, and CI runs them.
- AC-251: When building the admin app, then no `next` or `next-intl` module is in its dependencies or bundle.
- AC-252: When the shared code is moved, then all existing web tests pass and no re-export or copy is left in `apps/web`.
- AC-253: When a learner signs in, then only the no-access message and sign-out are shown, and no admin API other than `/iam/me/access` is called.
- AC-254: When each of the four roles signs in, then the menu holds exactly the screens its permissions allow.
- AC-255: When opening an address without permission, then the no-access state names the missing permission and no data is requested.
- AC-256: When a role is removed while the app is open, then the next action answers 403, the menu updates without a reload, and typed text is kept.
- AC-257: When several requests meet an expired token, then exactly one refresh is sent and all requests complete.
- AC-258: When signing in from a deep link, then the person returns to it; an outside address is ignored.
- AC-259: When signed in to both apps in one browser, then signing out of one does not sign out of the other.

### Data table (ADMIN-01)

- AC-260: When setting search, filters, sort and page, then reloading or sharing the URL shows the same table.
- AC-261: When the URL holds an unknown filter, sort or page, then the default is used and nothing crashes.
- AC-262: When a filter changes on page 3, then the table returns to page 1 and the browser's Back button restores page 3 with the old filter.
- AC-263: When typing quickly, then one request is sent after typing stops, and a slow older response never replaces a newer one.
- AC-264: When walking through all pages with equal sort values, then every row appears exactly once.
- AC-265: When selecting rows on two pages, then both stay selected; changing a filter clears them.
- AC-266: When loading, empty, without results, or failing, then the four states are different and match the table above.
- AC-267: When the width is 375 px, then all data and permitted actions are reachable with no sideways page scroll. Creating, editing and deleting a role are the only exception (`D-143`).
- AC-268: When using only the keyboard, then search, filter, sort, select, page and open all work, with visible focus.
- AC-269: When asking for `limit=101`, then the answer is 400.

### Bulk actions and conflicts

- AC-270: When a bulk action fails on one target, then no target changes and no audit row is written.
- AC-271: When the matching set changes between selecting and confirming, then the answer is 409 `ADMIN_SELECTION_CHANGED` and nothing changes.
- AC-272: When a bulk action succeeds, then the audit log has one row per changed target, all with one `batchId`, and none for unchanged targets.
- AC-273: When two people edit the same item, then the second save answers 409, keeps the typed text and offers the latest version.
- AC-274: When sending 501 ids, repeated ids or an empty list, then the answer is 400.

### Words (ADMIN-02)

- AC-275: When filtering by several values, then values of one filter are joined by "or", and different filters by "and".
- AC-276: When filtering by "missing audio", then a word appears if its US or UK audio is empty.
- AC-277: When editing one definition, then every other definition and example keeps its id, sources, status and relations.
- AC-278: When changing the Vietnamese text, then that item becomes `HUMAN_REVIEWED`; sending the same text changes nothing.
- AC-279: When changing level, IPA or audio, then only that field loses its source (`D-59`).
- AC-280: When adding a word that differs only by case or spaces from an existing one, then the answer is 409 `VOCAB_WORD_ALREADY_EXISTS`, also for two requests at the same time.
- AC-281: When sending a definition id of another word, then the answer is 400 and nothing changes.
- AC-282: When deleting a word, then the dialog shows the number of learners affected and the button works only after typing the word.
- AC-283: When more learners study the word between opening the dialog and confirming, then the answer is 409 `VOCAB_DELETE_IMPACT_CHANGED`.
- AC-284: When a Content account calls a delete API directly, then the answer is 403.
- AC-285: When saving fails halfway, then the word is exactly as before.
- AC-358: When a second definition gets its own IPA and is saved, then the word's own IPA does not change. When that definition is moved to the first place, then the form explains it and nothing is saved.
- AC-359: When the English of a definition with a `sourceRef` is changed, or such a definition or example is deleted, then the line about the seed appears before saving. When only the Vietnamese is changed, then it does not.
- AC-286: When leaving the editor with unsaved changes, then the app asks first.

### Review (ADMIN-02)

- AC-287: When approving, then the definition and the listed examples become `HUMAN_REVIEWED`, the audit log records the reviewer, and the next item opens.
- AC-288: When rejecting without a reason, then the answer is 400.
- AC-289: When a definition is rejected, then learner APIs return its English and an empty `vi`; a rejected example is absent, and searching by the rejected Vietnamese finds nothing.
- AC-290: When someone else changed the text after it was loaded, then the answer is 409 `VOCAB_REVIEW_CONFLICT` and no item of the request changes.
- AC-291: When undoing, then the previous text and `AI_UNREVIEWED` return, and the audit log has both actions.
- AC-292: When a text field has focus, then the letter shortcuts type letters.
- AC-293: When the queue is empty, then the screen says so and does not show an error.
- AC-294: When an API other than review or edit runs, including the seed, then no text becomes `HUMAN_REVIEWED`.

### Folders, topics and the seed (ADMIN-02)

- AC-295: When using a private folder's id in any admin folder API, then the answer is 404 and the name does not appear anywhere.
- AC-296: When adding words already in the folder, then they count as `unchanged` and no duplicate card appears.
- AC-297: When deleting a topic, then its words stay in the folder without a topic and learners' memory does not change.
- AC-298: When deleting a folder, then its cards and topics are gone, while words and learners' memory remain.
- AC-299: When reordering topics while another person adds one, then the answer is 409 `VOCAB_TOPIC_ORDER_CHANGED`.
- AC-300: When the seed runs after an admin edits a folder, topic, definition or example, then the edits remain.
- AC-301: When the seed runs after an admin deletes a word, topic or folder, or removes a card, then it does not come back.
- AC-302: When the seed brings new text for a rejected item, then it returns to the review queue; with the same text it stays rejected.

### Media (ADMIN-02)

- AC-303: When uploading a valid image, then the stored file is WebP within the preset's size and has no metadata, including location.
- AC-304: When uploading a script renamed to `.png`, an SVG, a broken image or one over the limit, then it is refused and nothing is stored.
- AC-305: When uploading the same file twice, then one asset exists.
- AC-306: When deleting a file in use, then `DELETE /admin/media/:id` answers 409 `MEDIA_IN_USE` and the interface lists its uses from `GET /admin/media/:id` (`D-188`).
- AC-307: When one of five uploads fails, then the other four are kept and the failed one can be retried.
- AC-308: When a Marketing account uploads with a preset other than `BANNER_IMAGE`, then the answer is 403.
- AC-360: When uploading without having chosen what the files are for, then nothing is sent. A Marketing account sees only the banner image.
- AC-309: When sending an image address that is neither current nor in the library, then the answer is 400 `MEDIA_NOT_ALLOWED`.
- AC-310: When running with `MEDIA_STORAGE=local`, then no outside service is called.

### Dictation lessons (ADMIN-02)

- AC-311: When editing translations, then transcripts, audio and learners' results do not change.
- AC-312: When approving a lesson, then its `translationStatus` becomes `HUMAN_REVIEWED` in one step. When saving an edit without approving, then the status does not change.
- AC-357: When the seed runs again, then a lesson that was edited in the admin app, even in one sentence only, or that is `HUMAN_REVIEWED`, does not change. Other lessons are updated as usual.

### Users (ADMIN-03)

- AC-313: When listing or opening people, then the response has no full email, phone, IP, user agent or token.
- AC-314: When searching part of an email, then nobody is found; the full email finds exactly that person.
- AC-315: When showing contact details, then one audit row is written with no email or phone in it, and the details disappear on leaving the page.
- AC-316: When a CS account without `user.read-progress` opens a person, then the learning block is absent and its API answers 403.
- AC-317: When locking a learner, then their next request in every open session answers 401 and they cannot sign in again.
- AC-318: When unlocking, then the person can sign in and their data is as before; `lockedAt` and `lockedReason` are empty.
- AC-319: When a CS account locks, edits or signs out a staff account, then the answer is 403 `IAM_PRIVILEGE_EXCEEDED`.
- AC-320: When locking oneself, then the answer is 403; when locking the last active admin through two requests at once, then one active admin remains.
- AC-321: When signing a person out everywhere, then tokens issued before no longer work, and a new sign-in works at once.
- AC-322: When a Marketing or Content account calls any `/admin/users` API, then the answer is 403.

### Roles and audit screens (ADMIN-03)

- AC-323: When saving a role, then the dialog lists added and removed permissions and the number of people affected.
- AC-361: When a window with unsaved role changes is narrowed, then their number is shown and another role can be opened and read without losing them.
- AC-324: When opening `ADMIN`, then it is read-only.
- AC-355: When opening a role at 375 px, then every granted permission can be read and no edit control is shown. When a window with unsaved changes becomes narrow, the changes are kept and return when it is wide again.
- AC-356: When using the staff screen at 375 px, then a role can be assigned to and removed from a person.
- AC-325: When filtering the audit log by person and time, then the results and the URL match, and opening a row shows the before and after values.
- AC-326: When a role was changed by someone else, then saving answers 409 and the unsaved choices remain on screen.

### Marketing (ADMIN-03)

- AC-327: When viewing any marketing screen or API, then no name, email or user id appears.
- AC-328: When an audience has 1 to 4 people, then the API returns no exact number.
- AC-329: When the button target is `https://evil.test`, `//evil.test` or `/\evil.test`, then the answer is 400.
- AC-330: When a banner is a draft, paused, outside its dates, or in a paused campaign, then learners do not get it.
- AC-331: When two banners are running, then the learner gets the one with higher priority, and only if they are in its audience.
- AC-362: When a banner or notification is in a campaign, then its form shows the audience of the campaign and offers no other.
- AC-363: When a published banner has not reached its start, then it is marked "Upcoming", not "Running"; after its end, "Ended".
- AC-332: When a learner closes a banner, then it stays hidden on that device after a reload.
- AC-333: When sending is pressed twice, or two servers run the scheduler, then each person gets one notification.
- AC-334: When the server stops in the middle of sending, then sending finishes after restart with no duplicate.
- AC-335: When cancelling a scheduled broadcast in time, then nobody receives it; after sending has started the answer is 409.
- AC-336: When a locked or deleted account matches the audience, then it gets nothing.
- AC-337: When an account without `banner.publish` calls the status API, then the answer is 403 even if it can edit banners.

### Overview and settings (ADMIN-03)

- AC-338: When changing the period, then the numbers equal direct counts in a prepared database, including a day with none.
- AC-339: When a Content account opens the overview, then only the content block shows and the learner API is not called.
- AC-340: When pressing a content number, then the list opens with the matching filter and the same total.
- AC-341: When registration is closed, then a new email is refused after its code is checked, and existing people sign in as usual.
- AC-342: When saving an unknown key or a value of the wrong type, then the answer is 404 or 400 and nothing changes.
- AC-343: When a setting changes, then the learner app shows it on the next load, and the audit log has old and new values.

### Import and export (ADMIN-03)

- AC-344: When previewing a file, then nothing is written to the database.
- AC-345: When any row is wrong, then the preview gives its row, column and reason, and importing answers 400.
- AC-346: When importing a word that exists, then it is unchanged and listed as skipped.
- AC-364: When an account has no `vocabulary.review` or no `folder.update`, then the "Written or checked by a person" choice or the folder choice is absent, and sending it answers 403.
- AC-347: When importing the same file twice, then the second run creates nothing.
- AC-348: When the file differs from the previewed one, then the answer is 409 `IMPORT_FILE_CHANGED`.
- AC-349: When importing as AI-written, then every Vietnamese text is in the review queue.
- AC-350: When exporting and importing into an empty database, then terms, IPA, levels, definitions, examples and relations between words in the file are the same.
- AC-351: When a cell starts with `=`, then the exported cell starts with `'=`.
- AC-352: When exporting, then the file holds only word data and the audit log records the filter and the count.

### Language and guides

- AC-353: When switching language, then no key name or text in the other language is left on any screen, and both dictionaries have the same keys.
- AC-354: When handing over, then `documents/admin/` has one guide for each of Admin, CS, Content and Marketing, and a new person in each role can finish its main task using only the guide.

## Effect on existing work and decisions

| Item | Effect |
| --- | --- |
| `D-08`, AC-22 | **Replaced.** Words are changed only through `/api/admin/vocabulary/words` with `vocabulary.*`. `D-103` already replaced the role; this also removes the three old addresses |
| `D-09`, `D-39` | **Partly replaced.** "System folders are updated only by the seed" no longer holds: `folder.*` and `topic.*` edit them through admin APIs. The learner APIs keep both rules, including for the folder's creator and for admins |
| `D-30` | Kept. The review queue is the "real person" it asks for |
| `D-33`, `D-34` | Kept for seed files, which stay in the repo. Files uploaded by admins go to media storage instead |
| `D-59` | Kept and extended to definitions, examples, folders and topics. Its limit "no way to confirm an estimated level" is closed: see `D-131` |
| `D-85` | Applies to the admin form and import |
| `D-106` | The choice stays. After MEM-02, deleting a folder loses cards but not memory; deleting a word still loses memory |
| `spec-rbac.md` | Adds `@RequireAnyPermission`; the three word APIs in its endpoint table are removed |
| SEED-05 | Needs the seed rules above, fixed folder and topic ids, and `vocab_seed_exclusions` |
| SEED-07 | Needs the dictation lesson rule in the seed table above |
| FEAT-02 | Must be done before the dictation screen. Its one status per lesson is kept |
| EXP items | Account deletion must respect the last-admin rule. Media and marketing tables hold no learner data except notifications |
| Root frontend scripts, CI | Cover `admin` as well as `web` |

### Notes on the current mockup

`admin-mockup/` was still uncommitted when read. Four points differ from the specs, which win:

1. It says each person has one role. People may have several.
2. Its sample roles are not the four initial roles.
3. Its permission table has five fixed actions. The catalog has more, such as `send`, `publish`, `import` and `read-contact`.
4. The word table's bulk delete must not offer "select all matching".

## Decisions

| Id | Choice | Why | To reverse |
| --- | --- | --- | --- |
| D-120 | Separate Vite app at `apps/admin`, port 3001 | The owner's request; learners never download admin code | Not planned |
| D-121 | Move only the shared code listed above into packages | Smallest change to a web app others are editing | Move more when a third use appears |
| D-122 | `@tanstack/react-router`; no table library | Search parameters are validated by the router; the server does the table work | Swap the router in `routes/` |
| D-123 | Separate `/api/admin/*` contracts; old word write APIs removed | Learner rules stay simple; no two ways to edit a word | Not planned |
| D-124 | `version` for edits, seen text for reviews | One word may have several reviews in a row, which would trip a version check each time | Use `version` everywhere |
| D-125 | Bulk actions are all or nothing, at most 6,000 rows | Covers the 5,693 seed words; a half-done bulk action is hard to explain | Change the constant |
| D-126 | Rejected AI text is hidden from learners at once and sent back to be rewritten | Showing text known to be wrong is worse than showing English | Treat rejected like unreviewed |
| D-127 | Seed exclusions are stored in a table | Reading them from the audit log would tie the seed to the log's format | Not planned |
| D-128 | The server converts images to WebP; SVG refused | One rule for size and safety; removes location data | Accept more types |
| D-129 | Local storage for development only | No outside upload in this phase; files on one server are lost on redeploy | Allow it in production |
| D-130 | Media in the repo is not in the library | It is changed through code review, not the app | Import it into `media_assets` |
| D-131 | The editor has "Confirm this level", which removes the estimate mark without changing the level | Closes the limit noted in `D-59`. Sent as `confirmCefrLevel: true` in the word body | Remove the button |
| D-132 | CS sees masked email; contact is opened per person and logged | Access only as needed, and traceable | Show it to roles with `user.read-contact` |
| D-133 | Lock reason is a fixed list, no free text | Free text collects personal data in the log | Add a note field |
| D-134 | No bulk actions or export for learners, no deletion by staff | Limits the damage of a stolen CS account; learners delete their own account | Add with a new permission |
| D-135 | Marketing sees sizes of 5 or more only | A small group can identify a person | Change the constant |
| D-136 | Marketing messages are in-app and link inside Lumen | Email needs consent and an unsubscribe flow; outside links help phishing | New spec for email |
| D-137 | Banner views and clicks are counts per day without user ids | Enough to compare banners. One person can count more than once | Store events with consent |
| D-138 | Four fixed audiences | Covers the usual cases without a query builder | Add to the enum |
| D-139 | Settings are three fixed keys | A free key-value editor breaks things silently | Add a key in code |
| D-140 | Import only adds new words | Overwriting curated words from a file cannot be undone | Add an update mode with a diff |
| D-141 | A revoked session stops at once, through the session id in the access token (`D-161`, EXP-04-BE) | Waiting 15 minutes is too long for a stolen account | Drop the check |
| D-142 | A person's translation counts as reviewed | It was written by a real person, which is what `D-30` asks | Send it to the queue |
| D-143 | A role cannot be created, edited or deleted below 768 px. Everything else can, including removing a role from a person and locking an account | A wrong tap in a long permission list affects everyone with that role at once, and roles rarely change. Urgent actions on one person still work on a phone | Design a phone layout for the list |

## Work items

### Order for UI

| Id | Work | Depends on |
| --- | --- | --- |
| ADM-UI-01 | Shell, table, states, word editor, review queue, folders, media | None; mockup under way |
| ADM-UI-02 | Users, marketing, overview, settings, import | ADM-UI-01 |

### Order for BE

| Order | Id | Work | Role | Depends on | Files |
| --- | --- | --- | --- | --- | --- |
| 1 | ADM-BE-01 | Migration `0011`; shared admin list, selection, version check; words API; remove old word APIs | BE 1 | RBAC-BE-03, FEAT-09, MEM-02 | `CTX/vocabulary`, `BE/shared`, `backend/migrations` |
| 2 | ADM-BE-02 | Review API, `AI_REJECTED` in learner APIs, content summary | BE 1 | ADM-BE-01 | `CTX/vocabulary` |
| 3 | ADM-BE-03 | Folders and topics API, seed exclusions written on delete | BE 1 | ADM-BE-01 | `CTX/vocabulary` |
| 4 | ADM-BE-04 | Import and export | BE 1 | ADM-BE-01, ADM-BE-05 for multipart | `CTX/vocabulary` |
| Parallel with 1 | ADM-BE-05 | Media API and storage | BE 2 | ADM-BE-01's migration, RBAC-BE-03 | `CTX/media` (new), `BE/shared/infrastructure/storage`, `main.ts` |
| Parallel | ADM-BE-06 | Users API | BE 2 | RBAC-BE-04, EXP-04-BE, MEM-02 for progress | `CTX/iam`, `CTX/progress` |
| Parallel | ADM-BE-07 | Dictation admin API | BE 2 | FEAT-02, ADM-BE-01's shared code | `CTX/material` |
| Later | ADM-BE-08 | Migration `0012`, marketing, scheduler, banner APIs | BE 2 | ADM-BE-05, ADM-BE-06 | `CTX/marketing` (new), `CTX/notification` |
| Later | ADM-BE-09 | Migration `0013`, settings, learner analytics | BE 2 | MEM-02 | `CTX/setting` (new), `CTX/iam`, `CTX/progress` |

DATA: **ADM-DATA-01**, the seed rules, after ADM-BE-01 and with SEED-05; the dictation lesson rule with SEED-07.

### Order for FE

| Order | Id | Work | Role | Depends on | Files |
| --- | --- | --- | --- | --- | --- |
| 1 | ADM-FE-01 | Move shared code to packages; `react.mjs` | FE 2 | None; agree a time with FE 1 | `frontend/packages`, `WEB/services/core`, imports in `WEB/` |
| 2 | ADM-FE-02 | App shell, sign-in, menu, no access, CI | FE 2 | ADM-FE-01, RBAC-BE-02 | `frontend/apps/admin`, root `package.json`, `ci.yml` |
| 3 | ADM-FE-03 | `DataTable`, filters, bulk bar, conflict dialog, confirm dialog | FE 2 | ADM-FE-02, ADM-UI-01 | `ADM/shared` |
| 4 | ADM-FE-04 | Words and word editor | FE 2 | ADM-FE-03, ADM-BE-01 | `ADM/features/vocabulary` |
| Parallel with 4 | ADM-FE-05 | Review queue | FE 1 or 2 | ADM-FE-03, ADM-BE-02 | `ADM/features/review` |
| Parallel with 4 | ADM-FE-06 | Folders and topics | FE 1 or 2 | ADM-FE-03, ADM-BE-03 | `ADM/features/folder` |
| Parallel with 4 | ADM-FE-07 | Media library and file picker | FE 1 or 2 | ADM-FE-03, ADM-BE-05 | `ADM/features/media` |
| Parallel | ADM-FE-08 | Roles, staff, audit log | FE 1 or 2 | ADM-FE-03, RBAC-BE-04 | `ADM/features/access` |
| Parallel | ADM-FE-09 | Users | FE 1 or 2 | ADM-FE-03, ADM-BE-06 | `ADM/features/user` |
| Parallel | ADM-FE-10 | Dictation lessons | FE 1 or 2 | ADM-FE-03, ADM-BE-07 | `ADM/features/material` |
| Later | ADM-FE-11 | Import and export | FE 1 or 2 | ADM-FE-04, ADM-BE-04 | `ADM/features/vocabulary-import` |
| Later | ADM-FE-12 | Marketing screens; banner and `path` in the learner app | FE 1 or 2 | ADM-FE-07, ADM-BE-08 | `ADM/features/marketing`, `WEB/features/dashboard` |
| Later | ADM-FE-13 | Overview, settings; notice strip and closed registration in the learner app | FE 1 or 2 | ADM-BE-09 | `ADM/features/overview`, `ADM/features/setting`, `WEB/` |

Then **ADM-DOC-01** (BA): the four guides, after the screens they describe.

Mapping to the backlog: `ADMIN-01` = ADM-FE-01 to 03; `ADMIN-02` = ADM-BE-01, 02, 03, 05, 07, ADM-DATA-01 and ADM-FE-04 to 07, 10; `ADMIN-03` = the rest.

- **Fastest way to review seed data:** ADM-BE-01 → ADM-BE-02 on one side, ADM-FE-01 → 02 → 03 → 05 on the other. The review queue does not need the word editor.
- ADM-BE-02, 03 and 04 are in one context. One person does them in order; two people would conflict.
- Screens marked "Parallel" live in separate folders. The only shared files are the route list, the menu, `en.json` and `vi.json`; each item adds its own block.
- ADM-BE-01 waits for MEM-02 because delete impact and progress read the new memory table. If MEM-02 is late, ship ADM-BE-01 without the delete and impact APIs.
- AC-264, 270, 271, 280, 283, 290, 299, 320, 333 and 334 need a real Postgres; use `test/integration`.

## Not verified

- Library versions and peer requirements were read from the npm registry on 2026-12-24. None was installed or run with this repo, including `@fastify/multipart` with the current Fastify and `sharp` on the deployment image.
- Cloudinary and R2 were not tried. Only `local` storage can be tested in this phase.
- The columns added by FEAT-02, FEAT-09 and MEM-02 do not exist yet; this spec relies on their specs.
- Whether the scheduler and sending are fast enough with many learners was not measured.
- No app, test, seed or query was run for this spec.
