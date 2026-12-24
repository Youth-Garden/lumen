# Feature Plan: Leaderboard & Achievements

> **Newer spec:** the current rules are in [spec-progress.md](../../docs/plans/lumen-complete/spec-progress.md). Where the two differ, the new document wins.

> **Status**: Approved
> **Author**: BA
> **Date**: 2026-12-24
> **Target Module**: `backend/src/contexts/progress`, `frontend/apps/web/src/features/achievements`

The product owner approved building this feature without a separate document review.

---

## 1. Overview & Objectives

The Achievements page shows learners where they rank, which badges they have unlocked, how close they are to the next one, and what they studied recently.

The README lists an XP leaderboard, and the API already exposes leaderboard, badge, and activity endpoints. However, the leaderboard ignores its period and page parameters, badges have no per-user state, activities return one row per reviewed card, and no screen uses any of them.

---

## 2. Requirements & Scope

### Functional Requirements

- [ ] Rank learners by XP earned this week or of all time, with pagination.
- [ ] Always show the learner's own rank and XP, even when they are on another page.
- [ ] Show every badge as unlocked or locked, with progress toward locked badges.
- [ ] Show recent activity grouped by day and type.
- [ ] Spending XP never lowers a rank or removes a badge.

### Non-Functional Requirements

- **Privacy**: The leaderboard exposes only a user ID, name, avatar, rank, and XP. It never returns email addresses or phone numbers.
- **Performance**: Each period responds within 1 second with 1,000 learners and 500,000 activities on a local database.
- **Consistency**: Concurrent rewards never lose XP. Ties keep a stable order between requests.
- **Type safety**: No `any` in the backend. Frontend mappers follow the existing service conventions.
- **Accessibility**: The page works with a keyboard and at 375 px. States do not rely on color alone.

### Out of Scope

- Friends, groups, leagues, and rewards for rank.
- Hiding a profile from the leaderboard.
- Badge unlock dates, new badges, and unlock notifications.
- Buying streak freezes and changes to the overview page.

---

## 3. UI/UX Specifications (Frontend)

### Routes and Navigation

- `/achievements` has three tabs: Leaderboard, Badges, and Activity.
- The tab, period, and page are stored in the URL query. Invalid values fall back to the defaults: Leaderboard, weekly, page 1.
- The main navigation gets an "Achievements" item on desktop and mobile.
- Only the open tab loads its data.

### Leaderboard

- The first row shows the learner's own rank and earned XP. Learners without XP in the period see a short message and a study action.
- The list shows 20 learners per page with rank, avatar, name, and earned XP. The learner's own row is marked "You".
- Learners without a name appear as "Learner". The weekly view explains that it resets on Monday.

### Badges

- Unlocked and locked badges are labeled in text. Locked badges show progress, such as "3/7 days".

### Activity

- Rows are grouped by day. Each row shows the activity type, count, minutes, and XP.
- "Load more" appends older rows and is hidden when there are none left.

### Design System Alignment

- Use existing UIKit components, variants, and tokens. Do not nest cards or add counts next to headings.
- Keep all interface copy in `en.json` and `vi.json`, and read badge text through `i18nText`.
- Provide loading, empty, and error states for each tab.

---

## 4. Architecture & Technical Contracts

### API

All endpoints require authentication.

| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/progress/leaderboard` | Paginated ranking for `weekly` or `all-time`, plus `currentUser` |
| `GET` | `/api/progress/badges` | Badges with the caller's unlock state and progress |
| `GET` | `/api/progress/activities` | Paginated activity grouped by day and type |

### Ranking Rules

- `weekly` sums `activities.xpEarned` since Monday 00:00. `all-time` uses `learning_profiles.totalXpEarned`.
- Days and weeks use the same server-local day as the dashboard and heatmap.
- Equal XP shares a rank, and the next rank is skipped: 1, 1, 3. Rows with equal XP are ordered by `userId`.
- Learners with 0 XP in the period are not listed.

### Badge Rules

| Badge | Metric | Target |
| :--- | :--- | :--- |
| `FIRST_BLOOD` | Earned XP | 1 |
| `STREAK_3_DAYS` | Streak | 3 |
| `STREAK_7_DAYS` | Streak | 7 |
| `STREAK_30_DAYS` | Streak | 30 |
| `XP_1000` | Earned XP | 1,000 |
| `XP_5000` | Earned XP | 5,000 |

One rule list in the domain layer drives both unlocking and progress. Unlocked badges never lock again. Badges without a rule are not returned.

### Database Schema

| Table | Change |
| :--- | :--- |
| `learning_profiles` | Add `totalXpEarned`, backfilled with the greater of `totalPoints` and the sum of activity XP; index it for ranking |
| `activities` | Add an index that supports filtering by `timestamp` |

`totalPoints` remains the spendable balance. Both values increase in the same write.

### Frontend

- `services/progress` maps badge text to `I18nString` and lists through the shared paging mapper.
- All queries use keys under `progressKeys.all`, so existing study invalidation refreshes them.

---

## 5. File Change Matrix

| Action | File Path | Purpose |
| :--- | :--- | :--- |
| `[NEW]` | `backend/migrations/` | Earned XP column, backfill, and indexes |
| `[MODIFY]` | `backend/src/contexts/progress/domain/` | Earned XP, badge rules, and repository ports |
| `[DELETE]` | `backend/src/contexts/progress/domain/entities/badge.entity.ts` | Unused entity |
| `[MODIFY]` | `backend/src/contexts/progress/application/` | Query handlers and responses |
| `[MODIFY]` | `backend/src/contexts/progress/infrastructure/` | Ranking and grouped activity queries |
| `[MODIFY]` | `backend/src/contexts/progress/presentation/http/progress.controller.ts` | Updated contracts |
| `[MODIFY]` | `frontend/apps/web/src/services/progress/` | Types, mappers, registry, keys, and service |
| `[NEW]` | `frontend/apps/web/src/features/achievements/` | Page, tabs, and hooks |
| `[NEW]` | `frontend/apps/web/src/app/[locale]/(dashboard)/achievements/` | Route |
| `[MODIFY]` | `frontend/apps/web/src/features/dashboard/components/` | Navigation item |
| `[MODIFY]` | `frontend/apps/web/src/features/settings/` | Note about public name and avatar |
| `[MODIFY]` | `frontend/apps/web/src/shared/constants/` | Route and metadata |
| `[MODIFY]` | `frontend/apps/web/src/shared/i18n/messages/` | Copy in English and Vietnamese |

---

## 6. Implementation & Quality Verification Checklist

- [ ] Backend lint, type check, tests, and build pass.
- [ ] Frontend lint, type check, tests, and build pass.
- [ ] Tests cover the Monday boundary, ties, paging, zero XP, and spending XP.
- [ ] Tests confirm the leaderboard response contains no private fields.
- [ ] Tests cover badges after a lost streak and after spending XP.
- [ ] Tests cover activity grouping across midnight and unsupported activity types.
- [ ] The migration backfill is checked on a database with existing profiles.
- [ ] No hardcoded interface text, manual button styling, or files over the project line limits.

---

## 7. Risks & Technical Considerations

- **Public names**: Learners see each other's names and avatars. The profile form says so. An opt-out can be added later.
- **Server time zone**: If the server runs in UTC, the week starts at 7:00 on Monday in Vietnam. This matches the dashboard's current definition of a day.
- **Two XP values**: The overview shows the spendable balance and the leaderboard shows earned XP. The labels must differ.
- **Backfill accuracy**: Earlier concurrent reviews lost XP in profiles but kept activities, so the backfill uses the greater value.
- **Changing data while paging**: A learner may move between pages if XP changes between requests.
