# Feature Plan: Home Week and Daily Goal UI Polish

> **Status**: In Progress
> **Author**: Antigravity Pair Programmer / BA
> **Date**: 2026-12-26
> **Target Module**: frontend/apps/web/src/features/dashboard

---

## 1. Overview & Objectives

Refine the Today page week tracker and the Daily Goal modal, and record a scoped dropdown audit. The changes improve visual hierarchy, make study progress legible, and keep interactive controls consistent with the shared UIKit.

---

## 2. Requirements & Scope

### Functional Requirements

- [ ] Show studied days with a check mark and primary styling.
- [ ] Show today's clear ring and per-day study minutes.
- [ ] Dim future days and show per-day progress or freeze state.
- [ ] Use the shared Select component for the activity period control.
- [ ] Apply concentric, 1px, state-aware card styling to Daily Goal preset and custom options.
- [ ] Prevent preset descriptions from truncating prematurely.
- [ ] Add UI-14 and maintain UI-13 status in the completion backlog.

### Non-Functional Requirements

- Use existing UIKit Card, Select, Icon, Button, and token variants.
- Preserve English and Vietnamese i18n behavior.
- No `any`, raw SVG, manual Button styling, or ad-hoc dictionaries.
- Verify at desktop and mobile widths through code and available browser tooling.

### Out of Scope

- Backend goal or activity behavior.
- The unrelated `/vocabulary/due` bug.
- Submodule changes owned by sibling workers.

---

## 3. UI/UX Specifications (Frontend)

- **Design System Alignment**: Shared Card and Select primitives, existing spacing and typography tokens.
- **Anti-Box-in-Box**: Preserve the existing Today side layout; do not add nested cards.
- **Base UI Triggers**: Reuse existing shared Base UI Select/Dropdown triggers.
- **Z-Index Layering**: Reuse shared portal z-index values.
- **i18n Localization**: Add only localized minute labels in existing Today dictionaries.

---

## 4. Architecture & Technical Contracts

### Frontend (Next.js App Router)

- `WeekDay` carries resolved minutes from `buildWeek`.
- `WeekProgress` renders status, minutes, and ring from the shared domain type.
- `ActivitySection` keeps the existing shared `Select` implementation.
- `DailyGoalDialog` uses UIKit `Card` variants and size props for concentric states.

---

## 5. File Change Matrix

| Action     | File Path                                                                     | Purpose                              |
| :--------- | :---------------------------------------------------------------------------- | :----------------------------------- |
| `[MODIFY]` | `frontend/apps/web/src/features/dashboard/types/activity.types.ts`            | Add minutes to the weekly day model  |
| `[MODIFY]` | `frontend/apps/web/src/features/dashboard/utils/activity.utils.ts`            | Populate weekly minute values        |
| `[MODIFY]` | `frontend/apps/web/src/features/dashboard/components/today/week-progress.tsx` | Polish weekly progress states        |
| `[MODIFY]` | `frontend/apps/web/src/features/dashboard/components/daily-goal-dialog.tsx`   | Refine preset and custom card states |
| `[MODIFY]` | `frontend/apps/web/src/shared/i18n/messages/en.json`                          | Add English minute label             |
| `[MODIFY]` | `frontend/apps/web/src/shared/i18n/messages/vi.json`                          | Add Vietnamese minute label          |
| `[MODIFY]` | `docs/plans/lumen-complete/backlog.md`                                        | Add UI-14 and preserve UI-13         |
| `[NEW]`    | `documents/features/home-week-daily-goal-ui-polish.md`                        | Record this feature plan             |

---

## 6. Implementation & Quality Verification Checklist

- [ ] Frontend tests pass for affected dashboard behavior.
- [ ] Frontend `tsc --noEmit` passes.
- [ ] Frontend ESLint passes.
- [ ] Prettier passes for touched files.
- [ ] No dropdown/popover outside this task is left hand-built when a standard component exists.
- [ ] Aside visual check is attempted for localhost:3000 and reported honestly.

---

## 7. Risks & Technical Considerations

- Historical goal and freeze state must remain consistent with `buildWeek`; adding display minutes must not change status resolution.
- Preset cards may wrap differently in Vietnamese, so avoid fixed-height ellipsis.
- Sibling work in dirty study/vocabulary files must not be staged or modified.
