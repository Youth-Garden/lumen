# Spec: role-based access control (RBAC) and audit log

Author: BA-2, 2026-12-24. Code read at backend `5495a4e`, frontend `ed15d75`.
Numbers: AC-200 to AC-249, D-100 to D-119. Migration: `0009`. Admin screens are in `spec-admin.md`.

Paths: `BE/` = `backend/src/`, `CTX/` = `backend/src/contexts/`, `WEB/` = `frontend/apps/web/src/`.

## Goal

Several people administer Lumen, and each can do only their own part. The backend checks access on every endpoint. Every administrative write can be traced.

## Scope

- Permission catalog, roles, role assignment, four initial roles.
- Access checks on every endpoint, including existing ones.
- Account lock: the columns and the check. The lock and unlock APIs are in `spec-admin.md`.
- Audit log.
- The command that creates the first admin.
- Two account takeover holes in sign-in, because a hijacked account can now be an admin account.

## Out of scope

- Admin screens: `spec-admin.md`.
- Per-record permissions, such as editing only one given folder.
- Two-factor authentication. Sign-in stays email code or Google.
- Auditing learner actions (reviews, private folders, own profile).

## Current state

| Part | Today | Problem |
| --- | --- | --- |
| Role | `iam_users.role`, enum `USER`, `ADMIN` | One role per person; a new role means changing the enum |
| Token | `role` is inside the access token, which lives 15 minutes (`JWT_EXPIRES_IN=900`) | After a demotion the old token keeps its power for up to 15 minutes |
| Guard | `JwtAuthGuard` is global. `RolesGuard` and `@Roles` are on three word APIs only | A forgotten decorator opens an endpoint to everyone signed in |
| Account | No lock state. `deleted_at` is not checked at sign-in | An abusive account cannot be stopped |
| Log | Only `created_by`, `updated_by` | No record of what changed; a delete leaves no trace |
| First admin | `seed:demo` creates `admin@lumen.com`, local only | No way to create an admin in a real environment |

Two sign-in holes found by reading code, not yet tried against real Google:

| Hole | Evidence | Consequence |
| --- | --- | --- |
| The Google token's intended application is not checked | `BE/shared/application/services/google-auth.service.ts` calls `userinfo` with the access token sent by the client; it never compares `aud` and ignores `email_verified` | Another application the victim signed in to with Google can use that token to enter Lumen as the victim |
| The token type is not checked | `BE/shared/infrastructure/strategies/jwt.strategy.ts` ignores `type` | If `JWT_SECRET` equals `JWT_REFRESH_SECRET`, as in the sample values of `.env.example`, a refresh token works as an access token for 30 days |

## Concepts

- **Permission**: a string `<resource>.<action>`, such as `vocabulary.update`. The catalog is an enum in code. Admins cannot invent permissions, only choose them for roles.
- **Role**: a named set of permissions. A person has zero or more roles; their permissions are the union.
- **Staff**: anyone with at least one role. A learner has no role; there is no `USER` role.
- **Admin**: anyone whose roles include the one with code `ADMIN`. That role always has the whole catalog, including permissions added later, and cannot be edited or deleted.
- **Active admin**: an admin who is neither locked nor deleted.

## Permission catalog and the four initial roles

`x` means granted. Admins can edit CS, Content and Marketing, and create more roles.

| Permission | Allows | Admin | CS | Content | Marketing |
| --- | --- | :-: | :-: | :-: | :-: |
| `vocabulary.read` | View words in the admin app, with sources and review status | x | | x | |
| `vocabulary.create` | Add a word | x | | x | |
| `vocabulary.update` | Edit a word, its definitions and examples | x | | x | |
| `vocabulary.delete` | Delete a word | x | | | |
| `vocabulary.review` | Approve AI-written content | x | | x | |
| `vocabulary.import` | Import words from a file | x | | x | |
| `vocabulary.export` | Export words to a file | x | | x | |
| `folder.read` | View system folders and topics in the admin app | x | | x | |
| `folder.create` | Create a system folder | x | | x | |
| `folder.update` | Edit a system folder, add and remove words | x | | x | |
| `folder.delete` | Delete a system folder | x | | | |
| `topic.create` | Create a topic | x | | x | |
| `topic.update` | Edit and order topics, move words between topics | x | | x | |
| `topic.delete` | Delete a topic | x | | x | |
| `material.read` | View dictation lessons in the admin app | x | | x | |
| `material.update` | Edit and approve dictation lessons | x | | x | |
| `media.read` | View the image and audio library | x | | x | x |
| `media.upload` | Upload images and audio | x | | x | x |
| `media.delete` | Delete unused images and audio | x | | x | |
| `user.read` | List learners, with masked email | x | x | | |
| `user.read-contact` | See one person's full email and phone | x | x | | |
| `user.read-progress` | See one person's learning progress | x | x | | |
| `user.update` | Correct a name, remove an unsuitable avatar | x | x | | |
| `user.lock` | Lock and unlock an account | x | x | | |
| `user.revoke-sessions` | Sign a person out everywhere | x | x | | |
| `banner.read`, `.create`, `.update`, `.delete`, `.publish` | Manage banners | x | | | x |
| `campaign.read`, `.create`, `.update`, `.delete`, `.publish` | Manage campaigns | x | | | x |
| `notification.read`, `.create`, `.update`, `.delete`, `.send` | Write and send notifications | x | | | x |
| `analytics.read` | View aggregate numbers, never one person's data | x | | | x |
| `setting.read`, `setting.update` | System settings | x | | | |
| `role.read`, `.create`, `.update`, `.delete` | Manage roles | x | | | |
| `role.assign` | Assign and remove other people's roles | x | | | |
| `audit.read` | View the audit log | x | | | |

49 permissions in total. RBAC-BE-02 ships the whole catalog, including permissions whose screens come later, so roles do not change with every new screen.

Content lacks `vocabulary.delete` and `folder.delete` because deleting a word or folder also deletes learners' cards and progress (`ON DELETE CASCADE`). An admin can grant them if needed.

No permission gives access to a learner's private folders.

## Access checks in the backend

### Declaration

Every HTTP handler has **exactly one** of:

| Declaration | Who may call |
| --- | --- |
| `@Public()` (exists) | Everyone |
| `@SignedIn()` (new) | Anyone signed in. Ownership is still checked in the handler, as today |
| `@RequirePermissions(...)` (new) | People who have **all** listed permissions |

- `PermissionsGuard` is a global guard that runs after `JwtAuthGuard` and `ThrottlerGuard`. An endpoint without a declaration answers 403 to everyone and logs an error on the server.
- A test walks every controller in `AppModule` and fails when a handler has no declaration or more than one.
- Remove `RolesGuard`, `@Roles` and the `Role` enum. The three word APIs keep `@Roles(Role.ADMIN)` until the commit that replaces it, so they are never open.

### When a change takes effect

- The access token no longer carries a role. For each request with a valid token, the backend reads account state and permissions from the database in **one query**, without a cache.
- Assigning, removing or editing a role takes effect on the **next request**, in every session and device, without signing in again. A request that already passed the guard finishes, except the commands under "Preventing privilege escalation", which check again inside their transaction.
- Locking an account: the next request answers 401 and all sessions of that person are deleted, so the token cannot be refreshed: refresh answers 401 `AUTH_INVALID_CREDENTIALS`, like any other token without a session. If a refresh runs at the same moment as the lock and leaves a new session behind, the lock check still refuses that session with the same 401.
- Old tokens that still contain `role` work until they expire; the field is ignored.
- The admin app reloads permissions when it opens, when the tab regains focus and after a 403.

### Access for every existing endpoint

42 endpoints, read from the controllers at backend `5495a4e`.

| Endpoint (prefix `/api`) | Declaration | Also checked in the handler |
| --- | --- | --- |
| `GET /` | Public | |
| `POST /iam/email-otp/send` | Public | |
| `POST /iam/login` | Public | A locked account answers 403 |
| `POST /iam/google-login` | Public | Token issued for Lumen; a locked account answers 403 |
| `POST /iam/refresh` | Public | Session valid; account not locked |
| `POST /iam/logout` | Public | |
| `GET /iam/me` | SignedIn | Own data |
| `GET /iam/sessions` | SignedIn | Own data |
| `PUT /iam/profile` | SignedIn | Own data |
| `GET /vocabulary/words` | Public | |
| `GET /vocabulary/words/:id` | Public | |
| `POST /vocabulary/words` | `vocabulary.create` | |
| `PUT /vocabulary/words/:id` | `vocabulary.update` | |
| `DELETE /vocabulary/words/:id` | `vocabulary.delete` | |
| `GET /vocabulary/words/folders` | SignedIn | System folders and own folders |
| `GET /vocabulary/words/folders/:id` | SignedIn | Same |
| `GET /vocabulary/words/folders/:id/topics` | SignedIn | Same |
| `GET /vocabulary/words/folders/:id/words` | SignedIn | Same |
| `GET /vocabulary/words/topics` | SignedIn | Same |
| `POST /vocabulary/words/folders` | SignedIn | Created for the caller |
| `PUT /vocabulary/words/folders/:id` | SignedIn | Owner of a private folder |
| `DELETE /vocabulary/words/folders/:id` | SignedIn | Owner of a private folder |
| `POST /vocabulary/words/flashcards` | SignedIn | Owner of a private folder |
| `DELETE /vocabulary/words/flashcards/:id` | SignedIn | Owner of a private folder |
| `GET /vocabulary/words/due` | SignedIn | Own data |
| `GET /vocabulary/words/overview` | SignedIn | Own data |
| `POST /vocabulary/words/flashcards/review` | SignedIn | Card visible to the caller |
| `POST /vocabulary/words/flashcards/review-batch` | SignedIn | Same |
| `GET /progress/dashboard` | SignedIn | Own data |
| `GET /progress/leaderboard` | SignedIn | |
| `GET /progress/badges` | SignedIn | Own data |
| `GET /progress/heatmap` | SignedIn | Own data |
| `GET /progress/activities` | SignedIn | Own data |
| `PUT /progress/settings` | SignedIn | Own data |
| `POST /progress/streak-freeze` | SignedIn | Own data |
| `GET /materials` | Public; FEAT-02 makes it SignedIn | |
| `GET /materials/:id` | Public; FEAT-02 makes it SignedIn | |
| `POST /materials/dictation` | SignedIn | Own data |
| `GET /notifications` | SignedIn | Own data |
| `PATCH /notifications/:id/read` | SignedIn | Own notification |
| `PATCH /notifications/read-all` | SignedIn | Own data |
| `POST /notifications/debug` | `notification.send` | Still creates only for the caller |

Staff study like anyone else: on `SignedIn` endpoints a role adds nothing.

Endpoints added while RBAC is in progress (FEAT-01, FEAT-02, the review algorithm...) must declare their access; the controller test catches omissions.

## Preventing privilege escalation and keeping the last admin

1. Nobody assigns or removes **their own** roles, not even an admin.
2. A role can be assigned or removed only by someone who has every permission in it. So only admins assign or remove `ADMIN`.
3. Creating or editing a role: both the old and the new permission sets must be within the caller's permissions.
4. A non-admin cannot edit a role they hold.
5. Only admins can lock, edit or sign out a staff account. Nobody can lock themselves.
6. At least one active admin always remains. This covers removing roles, locking, deleting accounts, and the learner's own "delete my account" feature.

**Concurrent requests.** Every command that creates, edits, deletes, assigns or removes a role, or locks or deletes an account, runs in one transaction:

1. The first statement takes `pg_advisory_xact_lock` with a fixed number that differs from the migration lock (`727001`).
2. Read the caller's permissions again. If they are no longer enough, answer 403.
3. Check the rules above.
4. Write the change and its audit entry.
5. Count active admins. If zero, roll back and answer 409 `IAM_LAST_ADMIN`.

Example: admins A and B remove each other at the same time. The first request succeeds; the second finds its caller is no longer an admin and answers 403. Exactly one admin remains.

The foreign key from role assignments to `iam_users` is `ON DELETE RESTRICT`: code that deletes a staff account directly and skips this procedure is stopped by the database.

## Data

One migration file: `0009`. New entities extend `BaseEntity`, except the audit log.

**`iam_roles`**

| Column | Type | Notes |
| --- | --- | --- |
| `code` | varchar(50), nullable, unique | Only `ADMIN` has meaning in logic. The other three carry `CS`, `CONTENT`, `MARKETING` for reference; custom roles have `null` |
| `name` | jsonb `I18nString` | `en` and `vi` both required. Unique per language, ignoring case |
| `description` | jsonb, nullable | |
| `permissions` | `text[]`, not null, default empty | Empty for `ADMIN`; code returns the whole catalog |
| `version` | integer, default 1 | Incremented on each edit, to detect two people editing at once |

**`iam_user_roles`**

| Column | Type | Notes |
| --- | --- | --- |
| `userId` | uuid | Foreign key to `iam_users`, `ON DELETE RESTRICT` |
| `roleId` | uuid | Foreign key to `iam_roles`, `ON DELETE RESTRICT`; indexed |

Unique (`userId`, `roleId`). `created_by` is the person who assigned it.

**`iam_users`**: add `lockedAt` timestamp nullable and `lockedReason` varchar(30) nullable. Drop the `role` column and the `iam_users_role_enum` type.

**`iam_audit_logs`** (append-only: no `updated_at`, no API to edit or delete)

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | |
| `created_at` | timestamp | Indexed with `id` for a stable order |
| `actorType` | varchar(20) | `USER`, or `SYSTEM` for a server command |
| `actorId` | uuid, nullable | No foreign key, so it survives account deletion. Indexed |
| `action` | varchar(80) | Such as `vocabulary.update`, `role.assign`, `role.unassign`. Often the permission code, but not always, see "Audit log" |
| `targetType` | varchar(40) | Such as `WORD`, `ROLE`, `USER`. Index on (`targetType`, `targetId`) |
| `targetId` | uuid, nullable | |
| `targetLabel` | varchar(255), nullable | The word, the role name... Always `null` when the target is a person |
| `before`, `after` | jsonb, nullable | Changed fields only |
| `batchId` | uuid, nullable | Shared by all rows of one bulk action |

**What migration `0009` does, in order**

1. Create the three tables and the two lock columns.
2. Insert the four roles from the table above.
3. Assign the `ADMIN` role to everyone with `role = 'ADMIN'`.
4. Drop the `role` column and its enum.

Other existing users get no role and lose no data. Roles are inserted once, by the migration, so later edits by an admin are never overwritten.

**Rollout order.** The old code reads `role`, so stop the old version, run the migration, then start the new version.

**Rolling back** (run by hand before starting the old code):

```sql
CREATE TYPE "iam_users_role_enum" AS ENUM('USER', 'ADMIN');
ALTER TABLE "iam_users" ADD COLUMN "role" "iam_users_role_enum" NOT NULL DEFAULT 'USER';
UPDATE "iam_users" SET "role" = 'ADMIN' WHERE "id" IN (
  SELECT ur."userId" FROM "iam_user_roles" ur
  JOIN "iam_roles" r ON r."id" = ur."roleId" WHERE r."code" = 'ADMIN'
);
```

## First admin

Lumen has no passwords, so there is no default password to leak. The first admin is granted only by a command on the server:

1. The person signs in to Lumen once, which proves they own the email.
2. The operator runs `pnpm admin:grant --email=<email>`. Production runs the compiled file in `dist`.

| Situation | Result |
| --- | --- |
| No account with that email, or it is locked or deleted | Stop, non-zero exit code, nothing written |
| An active admin already exists | Stop and point to the admin app. With `--additional` it still grants, for when the only admin has lost their email |
| The person is already an admin | Say so, exit code 0, nothing written |
| Valid | Assign the role, write an audit entry with `actorType = SYSTEM` |

The command prints the database host and name before writing, never the connection string. `pnpm admin:list` lists admin emails and lock state.

**Check before release.** The old seed created `admin@lumen.com` with the `ADMIN` role. The project does not own `lumen.com`, so whoever receives mail there could sign in as an admin. After the migration, the operator runs `admin:list` and removes unknown accounts. The team does not run this on a real database.

`seed:demo` (local only) assigns `ADMIN` to `admin@lumen.com` and adds `cs@lumen.test`, `content@lumen.test` and `marketing@lumen.test` with their roles. `.test` is a reserved suffix that cannot receive mail.

## Audit log

- **When:** every write behind `@RequirePermissions`, every view of a learner's contact details, and the server grant command. An action that changes nothing writes nothing.
- **Same transaction:** the change and its entry are both saved or both not. Put the writer interface in `BE/shared`, taking the running transaction's `EntityManager`; the implementation lives in `CTX/iam`.
- **Before and after:** changed fields only, taken from an **allow list** per target type, so a new field never leaks into the log by itself. On create, `before` is `null`; on delete, `after` is `null`. Strings over 2,000 characters are cut and end with `…`.
- **Never recorded:** email, phone, full name, avatar, IP, sign-in codes, tokens, secrets. When a learner's field changes, record only `{ "fullName": "[changed]" }`.
- **Roles of a person:** giving a role is `role.assign`, with the role in `after`; removing one is `role.unassign`, with the role in `before`. Both need the permission `role.assign`; there is no permission `role.unassign`. The target is the person (`USER`). Two names let the `action` filter find removals.
- **Bulk:** one row per target, sharing `batchId`.
- **Retention:** nothing is deleted automatically in this phase.
- A request refused for lack of permission (403) goes to the server log only: user id, endpoint, missing permission. A request refused with 401, including from a locked account, is not logged this way: it stops before permissions are checked.

## API contract

Conventions are in `api-contract.md`. Common errors added for every API:

| HTTP | `code` | When | UI |
| --- | --- | --- | --- |
| 401 | `UNAUTHORIZED` | No token, wrong token type, account locked or deleted | Go to sign-in |
| 403 | `FORBIDDEN` | Missing permission | Reload permissions, show "You do not have access" |
| 409 | See each API | Data changed or a rule was broken | Keep what was typed, show the reason |

### Changes to existing APIs

- `GET /api/iam/me`, `PUT /api/iam/profile` and `user` in sign-in responses: **remove `role`**.
- `POST /api/iam/login`, `google-login`: add 403 `AUTH_ACCOUNT_LOCKED`. `login` returns it only after the code is correct, so strangers cannot probe account state.
- `POST /api/iam/refresh`: a locked account answers 401 `AUTH_INVALID_CREDENTIALS`. The person returns to the sign-in page and learns the reason when signing in again.
- `POST /api/iam/google-login`: a token not issued for `GOOGLE_CLIENT_ID`, or an unverified email, answers 401 `AUTH_INVALID_CREDENTIALS`. The email is lower-cased before looking up the account.

### GET /api/iam/me/access

- **Access:** SignedIn. Never cached.
- **Response 200:** `{ isAdmin: boolean, roles: { id, name }[], permissions: string[] }`. Learners get two empty arrays. `permissions` follows catalog order.

### GET /api/admin/permissions

- **Access:** `role.read`.
- **Response 200:** `{ group: string, permissions: string[] }[]` in catalog order. The UI translates labels by code.

### GET /api/admin/roles

- **Access:** `role.read`.
- **Response 200:** array, not paginated, `ADMIN` first then by name: `{ id, code, name, description, isProtected, permissions, memberCount, version, updatedAt }`. `isProtected` is `true` for `ADMIN`, whose `permissions` is the whole catalog.

### POST /api/admin/roles

- **Access:** `role.create`.

| Field | Type | Required | Limits |
| --- | --- | --- | --- |
| `name.en`, `name.vi` | string | Yes | Trimmed, 1–60 characters |
| `description` | I18nString or null | No | At most 300 characters per language |
| `permissions` | string[] | Yes | In the catalog, no duplicates; may be empty |

- **Response 201:** `{ id }`. At most 50 roles.
- **Errors:** 400 `VALIDATION_ERROR`; 403 `IAM_PRIVILEGE_EXCEEDED`; 409 `IAM_ROLE_NAME_TAKEN`; 409 `IAM_ROLE_LIMIT_REACHED`.

### PUT /api/admin/roles/:id

- **Access:** `role.update`.
- **Request:** all fields of create, plus `version` (integer, required).
- **Response 200:** no data. When nothing changes it is still 200, `version` stays and no audit entry is written.
- **Errors:** as create; 403 `IAM_ROLE_PROTECTED` for `ADMIN`; 403 `IAM_SELF_ROLE_CHANGE` when a non-admin edits a role they hold; 404 `IAM_ROLE_NOT_FOUND`; 409 `IAM_ROLE_VERSION_CONFLICT`.

### DELETE /api/admin/roles/:id

- **Access:** `role.delete`.
- **Response 200:** no data.
- **Errors:** 403 `IAM_ROLE_PROTECTED`; 403 `IAM_PRIVILEGE_EXCEEDED`; 404 `IAM_ROLE_NOT_FOUND`; 409 `IAM_ROLE_IN_USE` while anyone holds it.

### GET /api/admin/role-assignments

- **Access:** `role.read`. Lists staff.
- **Request (query):** `search` (name or email, at most 100 characters), `roleId`, `page`, `limit` (at most 100).
- **Response 200:** paginated `{ userId, fullName, email, avatarUrl, isLocked, roles: { id, name }[] }`, ordered by email.

### POST /api/admin/role-assignments

- **Access:** `role.assign`.
- **Request:** `{ email, roleId }`. The email must match exactly, ignoring case.
- **Response 201:** no data. If the person already has the role it is still 201 and nothing is written.
- **Errors:** 400 `VALIDATION_ERROR`; 403 `IAM_SELF_ROLE_CHANGE`; 403 `IAM_PRIVILEGE_EXCEEDED`; 404 `AUTH_USER_NOT_FOUND` (also for deleted accounts); 404 `IAM_ROLE_NOT_FOUND`; 409 `IAM_USER_LOCKED`.

### DELETE /api/admin/role-assignments/:userId/:roleId

- **Access:** `role.assign`.
- **Response 200:** no data. If there is no such assignment it is still 200 and no audit entry is written. A real removal is recorded as `role.unassign`.
- **Errors:** 403 `IAM_SELF_ROLE_CHANGE`; 403 `IAM_PRIVILEGE_EXCEEDED`; 409 `IAM_LAST_ADMIN`.

### GET /api/admin/audit-logs

- **Access:** `audit.read`.

| Parameter | Type | Notes |
| --- | --- | --- |
| `actorId`, `targetId`, `batchId` | uuid | |
| `action` | string | Exact match |
| `targetType` | string | |
| `from`, `to` | ISO datetime | `from` inclusive, `to` exclusive; `from` must be before `to` |
| `page`, `limit` | integer | `limit` at most 100 |

- **Response 200:** paginated, newest first: `{ id, createdAt, actor: { type, id, fullName }, action, targetType, targetId, targetLabel, before, after, batchId }`. `actor.fullName` is read at query time and is `null` when the account is gone.

## Acceptance criteria

### Close account takeover holes (RBAC-BE-01)

- AC-200: When signing in with a Google token issued for another `client_id`, then the answer is 401 and no account or session is created.
- AC-201: When Google reports the email as unverified, then the answer is 401.
- AC-202: When the Google email has capital letters and a lower-case account exists, then that same account is used.
- AC-203: When a refresh token is sent in the `Authorization` header, then the answer is 401, even if both JWT secrets are equal.
- AC-204: When signing in with a valid Google token for Lumen, then it works as before.

### Roles and access checks (RBAC-BE-02)

- AC-205: When the migration runs on an empty database and on one with users, then the four roles match the table; each old `ADMIN` has exactly the `ADMIN` role; nobody else has a role; the number of users and sessions is unchanged.
- AC-206: When comparing the migrated database with the entities, then there is no difference.
- AC-207: When the controller test runs, then every endpoint has exactly one declaration and it matches the table above. Removing any declaration makes the test fail.
- AC-208: When an endpoint has no declaration, then everyone, admins included, gets 403.
- AC-209: When a guest calls an endpoint that needs a permission, then the answer is 401; when a learner does, it is 403 `FORBIDDEN` and the handler does not run.
- AC-210: When a Content member calls the word update API, then it works; the delete API answers 403. CS and Marketing members get 403 on both.
- AC-211: When a person has two roles, then they can use the permissions of both.
- AC-212: When an admin removes Content from a person with an open session, then that person's next word edit answers 403 without signing in again; once reassigned, the next request works.
- AC-213: When a person has a `lockedAt` value, then every signed-in request and refresh answer 401, and sign-in answers 403 `AUTH_ACCOUNT_LOCKED`; a wrong code still only says the code is wrong.
- AC-214: When an account has `deleted_at`, then it cannot sign in and its old token stops working.
- AC-215: When the catalog gains a permission, then admins have it at once, without a migration.
- AC-216: When a stored role contains a code that is no longer in the catalog, then the code is ignored without an error.
- AC-217: When learners use existing features, then nothing changes. Staff do not see other people's private folders.
- AC-218: When counting queries for a signed-in request, then the access check adds exactly one.
- AC-219: When searching the backend, then `RolesGuard`, `@Roles`, the `Role` enum and `iam_users.role` appear only in old migration files.

### First admin (RBAC-BE-02)

- AC-220: When `admin:grant` runs for a valid account on a database without an admin, then that person can call protected APIs at once with their open session.
- AC-221: When it runs in any refused situation in the table above, then the exit code is non-zero and the database is unchanged.
- AC-222: When running the compiled version in the production image, then it works without `ts-node`.
- AC-223: When searching the repo, then no email or secret is granted admin automatically except by `seed:demo`, which refuses to run outside local.

### Audit log (RBAC-BE-03)

- AC-224: When a word's CEFR level is edited, then there is one entry with the actor, `vocabulary.update`, and `before` and `after` holding only the changed fields.
- AC-225: When writing the entry fails, then the change is rolled back. When the change fails, then there is no entry.
- AC-226: When the same values are sent again, then there is no new entry.
- AC-227: When a word is deleted, then `before` holds its main content, enough to know what was removed.
- AC-228: When searching the log after running every action on a user account, then it has no email, phone, full name, IP, sign-in code or token.
- AC-229: When reading the code and route list, then no API can edit or delete log entries.

### Role management (RBAC-BE-04)

- AC-230: When an admin creates a role with two permissions and assigns it, then the person has exactly those two.
- AC-231: When an admin edits a role's permissions, then everyone with the role is affected from their next request.
- AC-232: When editing or deleting `ADMIN`, then the answer is 403 `IAM_ROLE_PROTECTED`.
- AC-233: When deleting a role someone holds, then the answer is 409 and the role remains.
- AC-234: When two people open the same role and save one after the other, then the second gets 409 and the first person's change remains.
- AC-235: When assigning or removing one's own role, then the answer is 403, admins included.
- AC-236: When a non-admin with `role.assign` assigns `ADMIN` or a role containing a permission they lack, then the answer is 403 `IAM_PRIVILEGE_EXCEEDED`.
- AC-237: When a non-admin with `role.update` adds a permission they lack to a role, or edits a role they hold, then the answer is 403.
- AC-238: When two admins remove each other's `ADMIN` role at the same time, repeated 50 times, then exactly one admin remains each time and there is no 500.
- AC-239: When any action would leave zero active admins, then the answer is 409 `IAM_LAST_ADMIN` and nothing changes. Also test with the other admin locked.
- AC-240: When two requests assign the same role to the same person at once, then both succeed and there is one assignment and one log entry.
- AC-241: When sending an unknown or duplicate permission code, then the answer is 400 naming the field.
- AC-242: When a learner calls `GET /api/iam/me/access`, then the answer is `isAdmin: false` and two empty arrays.
- AC-243: When filtering the log by actor, target and time range, then results and `totalItems` are right; entries with the same timestamp are neither repeated nor skipped between pages.

### Learner web app (RBAC-FE-01)

- AC-244: When opening Settings, then the profile card has no role line; `role` is gone from `UserInfo`, and so are the `roleAdmin` and `roleUser` translation keys.
- AC-245: When opening the web app with a session saved by the old version, then the person stays signed in and the console has no error.
- AC-246: When signing in to a locked account, then exactly one message says the account is locked, in the chosen language, and the person stays on the sign-in page.

## Effect on existing work

| Part | Effect |
| --- | --- |
| `D-01` | Drop the admin app from "left for later"; the owner has put it in scope |
| `D-08`, AC-22, the access table in `spec.md`, the three word APIs in `api-contract.md` | "`ADMIN` only" becomes the `vocabulary.*` permissions. Learners still get 403 |
| `D-09`, `D-39` | Unchanged for learner APIs. System folders are edited through separate admin APIs that need `folder.*` |
| `ENG-BE-03a` | "`USER` calling `POST /notifications/debug` gets 403" still holds, through `notification.send`. The limit of 5 code attempts must be done before a real admin exists |
| `api-contract.md`, `GET /iam/me` | Remove `role` |
| Demo seed (`BE/seed/demo`, `BE/seed/user-data.ts`) | BE changes the role part in the migration commit and tells DATA |
| Existing tests that use `Role.ADMIN` | Switch to permissions; do not remove cases |
| Migrations from `0010` on | Must not use `iam_users.role` |

## Decisions

| Id | Choice | Why | To reverse |
| --- | --- | --- | --- |
| D-100 | Permissions are an enum in code; roles and assignments are in the database | A permission means nothing without code that checks it; roles must be editable | Move the catalog to the database |
| D-101 | Read permissions from the database on each request, not from the token | Demotion and lock take effect at once, for one extra primary-key query | Cache for a few seconds if measurements show it is slow |
| D-102 | Undeclared endpoints are blocked, and a test covers it | A forgotten check caused the old bug | Should not be reversed |
| D-103 | Remove the `role` column and `Role` enum. Replaces `D-08` | Two sources of truth would drift; the repo forbids compatibility aliases | Rollback SQL above |
| D-104 | `ADMIN` always has everything and cannot be edited | Avoids locking everyone out and forgetting new permissions | Make it editable like the others |
| D-105 | Nobody changes their own roles | A clear rule that stops self-promotion. An admin who wants to step down asks another admin | Allow removing one's own role |
| D-106 | Content cannot delete words or system folders by default | Deleting loses learners' progress for good | An admin grants the permission |
| D-107 | The first admin comes from a server command | No default password, no special email in code | Add an environment variable |
| D-108 | The log uses an allow list and holds no personal data | A block list misses new fields | Add fields to the list |
| D-109 | The log covers administrative actions only | Learner actions are many and reviews have their own log | Widen the scope |
| D-110 | Check the Google token's `aud` with `getTokenInfo` from `google-auth-library` | The library is already installed; the web sign-in flow stays | Switch to ID tokens |
| D-111 | Remove the role label from the learner's profile | Learners do not need it, and it would keep `role` alive for one line of text | Read it from `/iam/me/access` |

## Work items

| Order | Id | Work | Role | Depends on | Files |
| --- | --- | --- | --- | --- | --- |
| 1 | RBAC-BE-01 | Check the Google token and token type | BE 2 | None | `google-auth.service.ts`, `google-login.handler.ts`, `jwt.strategy.ts` |
| 2 | RBAC-BE-02 | Migration `0009`, guard, declarations on every endpoint, `GET /iam/me/access`, admin commands, demo seed | BE 2 | RBAC-BE-01 | `backend/migrations`, `CTX/iam`, `BE/shared`, `app.module.ts`, every controller, `BE/scripts`, `backend/package.json`, `BE/seed` |
| 3 | RBAC-BE-03 | Audit log, wired into the three word APIs, `GET /admin/audit-logs` | BE 2 | RBAC-BE-02 | `CTX/iam`, `BE/shared`, `CTX/vocabulary` |
| 4 | RBAC-BE-04 | Role and assignment APIs | BE 2 | RBAC-BE-03 | `CTX/iam` |
| Parallel with 3 | RBAC-FE-01 | Remove `role` from the web app, locked account message | FE 2 | RBAC-BE-02 | `WEB/services/auth`, `WEB/features/settings/components/profile-card.tsx`, `en.json`, `vi.json` |

- RBAC-BE-02 adds a line to every controller, so tell the Lead before merging. Another BE who is adding endpoints merges first, or adds the declarations after rebasing.
- The admin app shell (`spec-admin.md`) can start after RBAC-BE-02.
- AC-205, AC-206, AC-218, AC-238 and AC-240 need a real Postgres; use the existing `test/integration` setup.

## Not verified

- The two sign-in holes were found by reading code, not tried with a real Google token.
- No test or query was run for this spec.
- Whether the production database has an `admin@lumen.com` account is unknown.
