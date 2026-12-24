# Spec: leaderboard, badges and recent activity (FEAT-04, FEAT-05)

API contract and storage columns: "Achievements" in `api-contract.md`.
Feature document: `documents/features/leaderboard-and-achievements.md`. Decisions: `D-61` to `D-66`.
Code read at backend `d19f5c4`, frontend `3fd9de2`. Path abbreviations as in `backlog.md`.

## Goal

Learners see where they stand among others, which badges they have, how far the next one is, and what they studied in recent days.

## Scope

- An "Achievements" page ("Thành tích") with three tabs: leaderboard, badges, activity.
- A ranking API by week and for all time, with paging.
- A badge API with reached or not, and the person's own progress.
- An activity API grouped by day and type.
- A column for the total XP earned in the learning profile.

## Out of scope

- Friends, groups, leagues, rewards by rank.
- Hiding oneself from the leaderboard.
- The date a badge was reached, because the system does not store it.
- New badges, notifications when a badge is reached.
- Buying streak freezes (FEAT-06) and the overview page (UI-04).

## Roles and access

| Action | Guest | Learners and admins |
| --- | --- | --- |
| See the leaderboard | No (401) | Yes: other people's name, picture and XP |
| See badges and activity | No (401) | Own only |

No API returns other people's email, phone number or badges.

## Current state

- **Leaderboard:** ignores `period` and `page`; ranks by XP left, so buying a streak freeze lowers a person's rank. People with equal XP can swap places between loads.
- **Badges:** the API returns the whole set but does not say which are reached. `GRAMMAR_MASTER` and `VOCAB_NOVICE` have no unlock condition.
- **Activity:** each card review is one row, and the title is always in English. Reviewing 20 cards gives 20 identical rows.
- **FE:** there is no screen yet. `getBadges` always returns nothing because it is wired to `voidResponseMapper` by mistake; unknown activity types are turned into dictation. Part of the `Gamification` text group exists.

## Main flow

1. Open "Thành tích" in the menu. The leaderboard tab is open, with the period "Hàng tuần".
2. The first row is the person's own rank and XP; below is the list, 20 people a page.
3. Switch to "Tất cả thời gian" or to another page.
4. Badges tab: see reached and unreached badges with progress.
5. Activity tab: view by day, press "Xem thêm" to load more.

## Requirements

### Backend (FEAT-04)

Leaderboard:

- AC-84: When a guest calls any of the three APIs, then the answer is 401.
- AC-85: When choosing `weekly`, then only XP from 00:00 on Monday this week counts. Activity at 23:59 last Sunday does not count; at 00:00 on Monday it does.
- AC-86: When choosing `all-time`, then the total XP earned counts. Buying a streak freeze changes neither XP nor rank in either period.
- AC-87: When three people have 50, 50 and 30 XP, then their ranks are 1, 1 and 3; the order of the two equal people does not change between loads.
- AC-88: When going through all pages, then each person appears exactly once if the data does not change. Ranks on later pages are for the whole table and do not start again from 1.
- AC-89: When the caller is not on the page being viewed, then `currentUser` still has the right rank and XP.
- AC-90: When a person has 0 XP in the period, then they are not in the list; for that person, `currentUser.rank` is `null` and `xp` is 0.
- AC-91: When looking at the response, then each row has only the fields in the contract; people without a name have `fullName` `null`, not replaced by the email.
- AC-92: When there are 1,000 people and 500,000 activities in a local database, then each period answers within 1 second.

Total XP earned:

- AC-93: When running the migration, then each old profile has `totalXpEarned` equal to the larger of `totalPoints` and the sum of `xpEarned` in `activities`. `totalPoints` does not change.
- AC-94: When receiving XP, then `totalPoints` and `totalXpEarned` rise by the same amount in the same write. Two requests at the same time lose no XP in either column.

Badges:

- AC-95: When calling the badge API, then it has `unlocked` and the caller's own progress, in the fixed order of the contract.
- AC-96: When a streak badge was reached and the streak is then lost, then the badge is still reached and its progress is still full.
- AC-97: When 1,000 XP was earned but 500 XP was spent, then `XP_1000` is still reached.
- AC-98: When the database has a badge without an unlock condition, then the API does not return it.
- AC-99: When a person has no learning profile yet, then every badge is unreached with progress 0; there is no error and no profile is created.

Activity:

- AC-100: When reviewing 20 different words in one day, then there is one row with `count` 20 (a word reviewed again that day does not add to it, from MEM-02 on) and the right total XP and minutes. Dictation on the same day is a separate row.
- AC-101: When studying at 00:30 (learner's time from MEM-04 on), then the row belongs to the new day, the same day as on the heatmap.
- AC-102: When the database has an old activity type that is no longer supported, then the API leaves it out of both the list and the total.
- AC-103: When paging, then the unit is the grouped row; one day of one type is never split across two pages.

### Frontend (FEAT-05)

- AC-104: When opening the menu on a computer or a phone, then it has the item "Thành tích", marked as current on that page.
- AC-105: When changing tab, period or page, then the choice is in the address and remains after a reload. A wrong value in the address uses the default. Changing the period returns to page 1.
- AC-106: When opening a tab, then only that tab's API is called.
- AC-107: When the person has a rank, then the row "Thứ hạng của bạn" is always shown, whatever the page; their own row in the list is marked with the word "Bạn", not only with colour.
- AC-108: When the person has no XP in the period, then their row says so clearly and has a button to go and study.
- AC-109: When a person has no name, then "Người học" is shown; without a picture, the app's existing fallback picture is shown.
- AC-110: When viewing the weekly period, then a sentence says the table starts again on Monday. XP in the table is labelled "XP đã kiếm" so it is not confused with XP left.
- AC-111: When viewing badges, then reached and unreached differ by text, not only by colour; unreached badges show progress such as "3/7 ngày".
- AC-112: When changing language, then badge names, activity names, dates and numbers follow it. The server's English `title` is not shown.
- AC-113: When viewing activity, then rows are grouped by day, and the day is exactly the one the API returned in every browser time zone. While there is more data there is a "Xem thêm" button; at the end it is hidden.
- AC-114: When opening the page after finishing a session, then rank, badges and activity are up to date.
- AC-115: When opening the profile form in Settings, then a line says that the name and picture appear on the leaderboard.
- AC-116: When using a 375 px screen with a 100-character name, or only the keyboard, then nothing overflows sideways and every tab, period and button can be used.

## Interface states

| Place | Loading | Empty | Error | No access |
| --- | --- | --- | --- | --- |
| Leaderboard | Skeleton with the right number of columns; when changing page, old data stays until new data arrives | Nobody in the period: a short sentence and a button to go and study. Page past the last: go to page 1 | Existing error state with a retry button | 401 leads to sign-in |
| Badges | Skeleton with the grid's layout | No badges from the API: a short sentence. None reached yet: the full grid is still shown | As above | As above |
| Activity | Skeleton rows; "Xem thêm" has a waiting state | A short sentence and a button to go and study | Error while loading more: keep what is shown and allow a retry | As above |

## Required approach

- BE: start after ENG-BE-02 is committed, because both change how XP is written and the profile aggregate. Add to `totalXpEarned` exactly where `totalPoints` is added; do not create a second write.
- BE: badge conditions are in one list in `CTX/progress/domain`; both unlocking and the progress API read from it.
- BE: queries go through a port and a repository (`D-24`); remove `DataSource` from the handler. Two separate date functions: the leaderboard week uses the server's day (`D-62`); activity rows, streak and heatmap use the learner's day (`D-79`). Until MEM-04 ships both are the server's day; MEM-04 splits them.
- BE: add an index for the weekly query on `activities.timestamp`; drop the old ranking index if it is no longer used. Delete `UserBadge`, because nothing uses it.
- FE: put it in `WEB/features/achievements`, with the path `/achievements` added to `RouteEnum`. Change `WEB/services/progress` to the contract: `pagingMapper` for lists, `toI18nString` for badges, and query keys under `progressKeys.all`.
- FE: remove enum values no longer used. An unknown activity type shows the general name "Hoạt động học tập" and is not turned into another type.
- FE: use the existing `segmented-tabs`, `table`, `avatar` and `badge` in uikit. Reuse the `Gamification` text group and delete unused keys.
- UI: one kind of content per tab, no nested cards, no counts next to titles.

## Effect on existing features

- Three APIs change their response structure. No FE screen calls them today.
- The conditions of `XP_1000` and `XP_5000` move from XP left to XP earned: some people reach them sooner, and nobody loses a badge.
- The XP in the overview and when buying a streak freeze is still XP left, unchanged.
- SEED-08: the demo data uses activity types and badge codes that do not exist (`TOEIC_TEST_TAKEN`, `FIRST_LESSON_DONE`). They must be replaced, and `totalXpEarned` set to match the activities.

## Decisions

Settled by BA on 2026-12-24: `D-61` to `D-66` in `decisions.md`. `D-63` needs the owner's confirmation but does not block the work.
