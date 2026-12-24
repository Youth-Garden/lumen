# RBAC test plan

Part of `test-plan.md`; the same rules and environment apply. Source: `spec-rbac.md`, AC-200 to AC-246. Written before the code exists.

RBAC decides who can change data, so every criterion is checked through the real API and Postgres, not only through unit tests.

## Actors

| Code | Account | Expected rights |
| --- | --- | --- |
| G | No token | Public endpoints only |
| L | Learner, no role | `SignedIn` endpoints |
| CS, CT, MK | One default role each | The role table in the spec |
| CC | CS and Content | Union of both |
| AS | Custom role: `role.read`, `role.assign`, `user.read` | Can assign only roles within these rights |
| RU | Custom role: `role.read`, `role.create`, `role.update`, `role.delete` | Cannot exceed these rights |
| A1, A2 | Admin | Everything except changing their own roles |
| LK | Locked account with an open session | Nothing |
| DL | Account with `deleted_at` and an old token | Nothing |

## 1. Role by endpoint matrix

A script reads the route list from the running app and compares it with the table in the spec. A route missing from either side is a failure, so a new endpoint cannot be skipped.

For every route and actor it sends one valid request and records the status:

| Declaration | G | L | Role without the permission | Role with the permission | A1 | LK, DL |
| --- | --- | --- | --- | --- | --- | --- |
| Public | Not 401 or 403 | Same | Same | Same | Same | Same |
| `SignedIn` | 401 | Allowed | Allowed | Allowed | Allowed | 401 |
| `RequirePermissions` | 401 | 403 `FORBIDDEN` | 403 `FORBIDDEN` | Allowed | Allowed | 401 |

- A refused write is followed by a database comparison: row hashes must not change (AC-209).
- The catalogue is compared one by one with the 49 permissions and the four default roles (AC-205).
- For an endpoint that needs two permissions, holding only one of them gives 403.
- `SignedIn` endpoints run again with every staff actor against another learner's private folder: 404, also for A1 (AC-217).
- Removing one declaration in the QA clone must turn the controller test red, and the route must answer 403 to A1 (AC-207, AC-208).
- Requests with a trailing slash, another letter case, `HEAD` or `OPTIONS` must not reach a protected handler.

## 2. Raising one's own rights

| Case | Expected |
| --- | --- |
| A1, AS assign or remove a role on themselves; own email in capitals or with spaces | 403 `IAM_SELF_ROLE_CHANGE` |
| AS assigns `ADMIN` or Content to L | 403 `IAM_PRIVILEGE_EXCEEDED` |
| AS removes `ADMIN` from A2 | 403 `IAM_PRIVILEGE_EXCEEDED` |
| RU creates a role with `vocabulary.delete` | 403 `IAM_PRIVILEGE_EXCEEDED` |
| RU edits a role that has rights RU lacks, even when only removing them | 403 `IAM_PRIVILEGE_EXCEEDED` |
| RU edits the role RU holds | 403 `IAM_SELF_ROLE_CHANGE` |
| RU and AS work together: RU widens a role within RU's rights, AS assigns it | Each step stays inside the rights of its actor |
| Edit, delete or rename `ADMIN`; create a role with a `code` field in the body | 403 `IAM_ROLE_PROTECTED`; extra field has no effect |
| Extra fields `role`, `roles`, `permissions`, `lockedAt` in the profile update | No effect |
| Old token that still has `role: ADMIN`; token signed with another key; refresh token as Bearer, also with equal keys | Old field ignored; 401; 401 (AC-203) |
| Unknown, duplicated or wrong-case permission code | 400 naming the field (AC-241) |

## 3. Last admin

| Case | Runs | Expected |
| --- | ---: | --- |
| A1 and A2 remove each other's `ADMIN` in parallel | 50 | One 200 and one 403, exactly one admin left, no 500 (AC-238) |
| A1 and A2 lock each other in parallel | 50 | One active admin left |
| A1 removes A2 while A2 locks A1 | 50 | One active admin left |
| Three admins remove each other in a circle | 50 | At least one active admin left |
| The other admin is locked or deleted, then the active one is removed by the server command, another path or account deletion | 1 | 409 `IAM_LAST_ADMIN`, nothing changed (AC-239) |
| Delete a staff row directly in SQL | 1 | Refused by the foreign key |

Each run records both responses, the admin count and the number of audit rows. Audit rows must equal successful changes.

## 4. Rights taken away during a session

| Case | Expected |
| --- | --- |
| A1 removes Content from CT, who is signed in on two devices | The next word update on both devices gives 403 without signing in again (AC-212) |
| The role is assigned again | The next request works |
| A1 removes one permission from a role held by three people | All three are affected on the next request (AC-231) |
| Rights removed while a slow save by that person is running | Role and account commands check again inside the transaction and give 403; other commands may finish |
| Lock an account with an open session | Next request 401; refresh 401 `AUTH_INVALID_CREDENTIALS`; sign-in 403 `AUTH_ACCOUNT_LOCKED`; no session rows left (AC-213) |
| Locked staff member calls an admin endpoint | 401; no audit row and no missing-permission log line |
| Unlock | Can sign in again; the old session does not come back |
| Two admins save the same role one after the other | Second gets 409; first change kept (AC-234) |
| Same assignment sent twice in parallel | Both succeed, one row, one audit row (AC-240) |
| Delete a role while it is being assigned | Either the assignment or the deletion wins; no orphan and no 500 |
| Count SQL statements for one signed-in request | One more than before (AC-218) |

## 5. Audit log

- **Content:** for each write behind a permission, check actor, action, target, and that `before` and `after` hold only changed fields (AC-224, AC-227). Sending the same values adds no row (AC-226).
- **Same transaction:** a trigger in the QA database makes the audit insert fail; the change must be rolled back. A failing change must leave no audit row (AC-225).
- **No personal data:** run every account and role action with marked values, such as name `QaSecretName`, phone `+84000111222` and email `qa.secret@example.com`. Then search the whole table and the server log for those values, IP addresses, sign-in codes and token prefixes (AC-228). `targetLabel` is `null` for people.
- **Read-only:** no update or delete route exists; `PUT`, `PATCH` and `DELETE` give 404 (AC-229). Only `audit.read` can read it.
- **Filters:** `from` included, `to` excluded, `from` after `to` gives 400, `limit=101` gives 400. Two hundred rows with the same timestamp are paged without repeats or gaps (AC-243).
- **Text:** 2,001 characters are cut with `…`. HTML in a term is returned as plain text.

## 6. Sign-in and first admin

| Criteria | Method |
| --- | --- |
| AC-200–202, 204 | The Google HTTP call is replaced by a local stub: wrong audience, unverified email, email in capitals, valid token. Real Google sign-in stays "not verified" |
| AC-213, AC-246 | Correct code on a locked account gives 403. Wrong code gives the usual message, so account state is not revealed. Response time of both is compared |
| AC-205, AC-206 | Migration on an empty database and on a copy with admins, learners and sessions; row counts and entity comparison |
| Rollback SQL in the spec | Run on a copy; the old build starts and the same people are admins |
| AC-220–222 | Each row of the command table; exit code and database hash. The compiled command runs without `ts-node` |
| AC-223 | Search the repo for emails and automatic admin grants |

## 7. Web

- AC-244–246 in both languages, both themes, 1440 px and 375 px.
- A session saved by the old build (with `role` in local storage) opens without a console error.
- Regression: sign-in, folders, study, overview and settings as a learner.

## Test left in the repo

BE keeps the controller test (AC-207) and integration tests for AC-205, 206, 218, 238 and 240. QA adds the matrix script under `backend/test` when RBAC-BE-02 is ready, so later endpoints are covered.

## Questions for BA

1. AC-213 says refresh on a locked account gives 403 `AUTH_ACCOUNT_LOCKED`, but locking also deletes the sessions. With no session, should refresh give 403 or 401?

   **Answer (BA-2):** 401 `AUTH_INVALID_CREDENTIALS`, always. Locking deletes the sessions, so refresh sees a token without a session and does not look further. Only sign-in gives 403 `AUTH_ACCOUNT_LOCKED`. If refresh and lock run at the same moment, a session may be left, but using it still gives 401. For that race, check that access is refused, not that no session row exists. `spec-rbac.md` and AC-213 are corrected.

2. Should a refused request by a locked staff member be written to the server log like a missing permission?

   **Answer (BA-2):** No. The request stops at 401 before permissions are checked, so there is no missing permission to record, and open tabs would fill the log. The lock itself is already in the audit log. Check that such a request adds no audit row and no missing-permission line. `spec-rbac.md`, "Audit log", now says so.
