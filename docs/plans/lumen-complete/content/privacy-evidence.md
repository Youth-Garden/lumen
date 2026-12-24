# Evidence for the privacy page

Role BA, 2026-12-24. Not shown in the app. Backend read at `b1fdb89`, frontend at the submodule commit of the same day. Read from code and specs; nothing was run.

**How to read it.** `data.3` is the third paragraph or list item of the section `#data` in both `privacy.vi.md` and `privacy.en.md`.

| Mark | Meaning |
| --- | --- |
| Code | True in the code today |
| Spec | Decided but not built when this was written. Check again when the item ships |
| Mixed | Part of each |
| Owner | A blank, or a statement only the owner can confirm |

Paths: `BE` = `backend/src`, `IAM` = `BE/contexts/iam`, `VOC` = `BE/contexts/vocabulary`, `PROG` = `BE/contexts/progress`, `WEB` = `frontend/apps/web/src`. Specs are in the parent folder.

**The page describes the finished release.** It must not be published before every item marked Spec has shipped. If one is dropped, remove its statement in both languages.

## Statements

| Id | State | Evidence |
| --- | --- | --- |
| `intro.1` | Mixed | Summary of the page |
| `intro.2` | Owner | Effective date |
| `summary.1` | Mixed | `data.1`, `data.5` |
| `summary.2` | Code | No analytics, error-tracking or ad package or script found by search in `WEB` and both `package.json` files. Google's sign-in script is stated in `services.1` |
| `summary.3` | Code | `visible.1` |
| `summary.4` | Spec | `rights.2`, `rights.3` |
| `operator.1` | Owner | Blanks |
| `data.1` | Mixed | `IAM/infrastructure/entities/user.entity.ts:11-30`; Google ID is `providerId`, line 15. Time zone: `spec-memory.md` "Time zone and day" (MEM-04). Language: `spec-experience.md` EXP-01. Lock time and reason: `spec-admin.md` API `GET /admin/users/:id`. `planId` exists but nothing uses it |
| `data.2` | Mixed | `IAM/infrastructure/entities/session.entity.ts:9-22`; filled in `IAM/presentation/http/iam.controller.ts:76,104,133`. Sign-in time and last use: EXP-04 |
| `data.3` | Mixed | `VOC/infrastructure/entities/study-settings.entity.ts:9-12`; `PROG/infrastructure/entities/daily-goal-history.entity.ts:8-17`; `learning-profile.entity.ts:24`. Level and folder in use: EXP-01. Reminders: EXP-02 |
| `data.4` | Code | `VOC/infrastructure/entities/folder.entity.ts:11-32` |
| `data.5` | Mixed | Tables exist: `VOC/infrastructure/entities/review-log.entity.ts:42-85`, `memory-state.entity.ts:18-63`. Recording starts with MEM-02. The old `user-progress.entity.ts:13-37` is in use until then |
| `data.6` | Code | `PROG/infrastructure/entities/learning-profile.entity.ts:12-33`, `activity.entity.ts:9-27` |
| `data.7` | Mixed | `BE/contexts/material/infrastructure/entities/activity-log.entity.ts:8-24`; only the score of each attempt is stored: `spec-dictation.md` "Out of scope" (FEAT-02) |
| `data.8` | Mixed | `BE/contexts/notification/infrastructure/entities/notification.entity.ts:9-18`; reminders: EXP-02; reports: EXP-07 |
| `data.9` | Mixed | `backend/README.md:10`, `IAM/domain/constants/otp.constants.ts:1`, `IAM/infrastructure/repositories/otp.repository.ts`. Deletion code: EXP-03 |
| `data.10` | Code | `backend/migrations/0001_drop_iam_users_password.sql` |
| `purpose.1` | Mixed | Session handlers in `IAM/application/commands`; device list: EXP-04 |
| `purpose.2` | Mixed | `spec-memory.md` "Daily limits", "When a word is due" (MEM-02) |
| `purpose.3` | Code | `PROG/domain/aggregates/learning-profile.aggregate.ts`, `PROG/infrastructure/repositories/leaderboard.repository.ts` |
| `purpose.4` | Spec | EXP-02; audiences in `spec-admin.md` "Marketing": joined date and last study day |
| `purpose.5` | Spec | `spec-admin.md` "Learners"; EXP-07 |
| `purpose.6` | Code | `BE/app.module.ts:44-48,77`: 100 requests in 60 s, kept in server memory. The IP address is the library's default key; not run to confirm |
| `purpose.7` | Spec | `spec-admin.md` "Overview"; `marketing_banner_stats` has no user id (`D-137`) |
| `visible.1` | Mixed | `PROG/infrastructure/repositories/leaderboard.repository.ts:53-63`; `spec-progress.md` access table, `D-63`. Screen: FEAT-05 |
| `visible.2` | Code | Same query returns only name, picture and XP; folders checked by `isVisibleTo` in `VOC/application/commands/create-flashcard.handler.ts:32` and the folder queries |
| `visible.3` | Code | `WEB/features/settings/components/profile-form.tsx:102` takes any address; `packages/uikit` `AvatarImage` renders it without Next image proxying |
| `staff.1` | Spec | `spec-admin.md:230,236` |
| `staff.2` | Spec | `spec-admin.md:237,493,501`; `spec-rbac.md:80` |
| `staff.3` | Spec | `spec-admin.md:238`, AC-316 |
| `staff.4` | Spec | EXP-07, AC-468 |
| `staff.5` | Spec | `spec-admin.md:500`, AC-313 |
| `staff.6` | Owner | True of any hosted database. The owner must say who has this access |
| `services.1` | Code | `WEB/shared/components/providers/index.tsx:15` wraps the whole app; `@react-oauth/google` `dist/index.js:19-39` adds `https://accounts.google.com/gsi/client` when mounted. Account data: `BE/shared/application/services/google-auth.service.ts:41` (`userinfo`), `google-login.handler.ts:73-103` |
| `services.2` | Mixed | `BE/shared/infrastructure/mail/email.service.ts:109`; the name in the mail is the part before the @: `IAM/application/commands/send-email-otp.handler.ts:28`. Reminder: EXP-02 "By email" |
| `services.3` | Owner | Copy made in `google-login.handler.ts:32-65,85-90`. Provider depends on settings: Cloudinary if set, otherwise an S3-compatible bucket (`BE/shared/infrastructure/storage/storage.service.ts:19-73`). If copying fails, Google's own picture address is stored, so viewers load it from Google |
| `services.4` | Owner | `README.md:78` says Neon; the real provider depends on `DATABASE_URL` |
| `services.5` | Owner | `README.md:79` says Upstash; depends on `UPSTASH_REDIS_URL` |
| `services.6` | Owner | Not named anywhere in the repo |
| `services.7` | Code | `WEB/shared/hooks/use-pronunciation.ts:30`. Whether a browser sends text away depends on the browser |
| `services.8` | Owner | Regions are not in the repo |
| `browser.1` | Code | All items below serve a function of the app |
| `browser.2` | — | Heading |
| `browser.3` | Code | `WEB/store/auth.store.ts:43-44`; holds only `true` |
| `browser.4` | Code | `WEB/features/auth/pages/welcome-language-page.tsx:80-85`, `WEB/shared/components/language-switcher.tsx:48-53` |
| `browser.5` | Code | `WEB/store/ui.store.ts:5,23-24` |
| `browser.6` | — | Heading |
| `browser.7` | Code | `auth-storage`: `WEB/store/auth.store.ts:105-110` |
| `browser.8` | Code | `lumen_native_language`, `lumen_user_preferences` (`WEB/store/preferences.store.ts:83`), `lumen_study_trends_period` (`weekly-study-chart.tsx:30`), `lumen_selected_folder_id` (moves to the server in EXP-01), theme (`next-themes`, default key `theme`) |
| `browser.9` | Mixed | `lumen_study_session_*`: `WEB/features/study/hooks/use-study-pool.ts:42`, `study-session.utils.ts:238`. Results not sent: MEM-05 |
| `browser.10` | Mixed | `lumen_last_completed_streak_date`: `WEB/features/study/components/study-completed.tsx:37`. Closed banners: `spec-admin.md` AC-332 |
| `browser.11` | Mixed | General browser behaviour. Google's cookies were not checked in a browser |
| `retention.1` | Mixed | `D-84`; no job deletes this data |
| `retention.2` | Code | 7 days: `verify-email-otp.handler.ts:66`; 30 days: `BE/shared/infrastructure/config/validation.schema.ts:15`. Deleted on sign-out: `logout.handler.ts:14`; an expired row is deleted only when used again: `refresh-token.handler.ts:30-31` |
| `retention.3` | Mixed | `otp.constants.ts:1`; deletion code: EXP-03 |
| `retention.4` | Spec | EXP-02 |
| `retention.5` | Spec | `spec-rbac.md:285,287` |
| `retention.6` | Owner | `BE/shared/presentation/filters/exception.filter.ts:67` logs the whole error. Retention depends on the host |
| `retention.7` | Owner | Depends on the database provider |
| `rights.1` | Code | `WEB/features/settings/components/profile-form.tsx:51` |
| `rights.2` | Spec | EXP-03 "Export", AC-444 |
| `rights.3` | Spec | EXP-03 "Deletion", `D-87` |
| `rights.4` | Spec | EXP-02, AC-435 |
| `rights.5` | Spec | EXP-03, AC-448 |
| `rights.6` | Owner | Needs a working address and someone to answer |
| `after-deletion.1` | Spec | EXP-03 table, "Error reports" |
| `after-deletion.2` | Spec | EXP-03 table, "Admin audit entries" |
| `after-deletion.3` | Spec | EXP-03 table, "System folders" |
| `after-deletion.4` | Code | `StorageService` has no delete method and EXP-03 does not name the file. See gap 1 |
| `after-deletion.5` | Owner | Same period as `retention.7` |
| `after-deletion.6` | Owner | Follows from sending through Resend. How long Resend keeps messages was not checked |
| `after-deletion.7` | Spec | EXP-03 "Deletion", step 4 |
| `ai.1` | Code | `data-sources.md`; no AI service is called from `BE/contexts` or `WEB` |
| `children.1` | Owner | No age rule in the app |
| `contact.1` | Owner | No way to announce a change is specified |
| `contact.2` | Owner | Blank |

## Data left off the page on purpose

- Service worker cache: `use-pwa.ts` is never registered and is removed by `D-91`.
- `lumen_progress_dashboard_cache`, `lumen_heatmap_cache`: the app only deletes these old keys (`auth.store.ts:67-68,86-87`).
- Fonts: `next/font/google` downloads them at build time, so the learner's browser does not ask Google for them. This is documented framework behaviour, not tested here.
- Local development writes the sign-in code to the log when no Resend key is set (`iam-email.service.ts:19-20`). This cannot happen in production.

## Gaps in the product, and the wording to use once fixed

| # | Gap | Proposal | New wording |
| --- | --- | --- | --- |
| 1 | The copy of the Google picture stays after the account is deleted, and its file name contains the Google ID (`google-login.handler.ts:49`) | EXP-03 deletes the file; new files get a random name. The delete method is already planned in `spec-admin.md:474` | Remove `after-deletion.4` |
| 2 | An expired session keeps its IP address and device with no end date | A daily job deletes expired sessions | `retention.2`: "The session record is deleted when you sign out, or within a day after it expires." / "Dòng ghi phiên bị xóa khi bạn đăng xuất, hoặc trong vòng một ngày sau khi hết hạn." |
| 3 | Google's script loads on every page, also for people who sign in by email | Move `GoogleOAuthProvider` to the sign-in page | `services.1`: replace "on every page" with "on the sign-in page" / "trên mọi trang" with "trên trang đăng nhập" |
| 4 | Emails show `support@lumen.app` and come from `noreply@lumen.app` (`email.service.ts:28,70`). Nothing shows that the owner has this domain | Use `supportEmail` from settings, and a sender the owner confirms | None |
| 5 | Unhandled errors are logged whole and may include personal data | Log the error type, message and request id only; remove values | `retention.6`: remove the second sentence |
| 6 | The export table in EXP-03 lists neither the Google account ID nor the lock time and reason, which the page says are stored | Add them to `account`, or list them as left out with a reason | None |
