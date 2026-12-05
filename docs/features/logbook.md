---
feature: logbook
title: My logbook
status: released
since: 0.4.0
task: 016, 022
summary: A signed-in surfer sees their own totals (sessions, hours in the water, spots, pollution reports), favourite spot, sessions per month over 12 months and the latest sessions - motivation to keep logging.
routes: /logbook [protected]
---

# My logbook

## Overview

The brief asks to motivate surfers before and after each session. `/logbook` shows the caller's own figures
only (no ranking, no other user). Linked from the app navigation (desktop sidebar), the account menu (all
screens) and the "Session logged" sheet ("See my logbook").

Off-season impact (022): a card "Outside the bathing season" shows the sessions, hours and share of my
sessions started outside June-September (UTC months; the Europe-wide bathing season under Directive
2006/7/EC), when official water checks stop - the data Surfrider needs most.

## Contract

- `GET /v1/surf-sessions/mine/summary` - `contracts/openapi/surf-sessions.yaml` 1.2.0 (`offSeasonSessions`, `offSeasonMinutes`).

## How it works

- `useLogbookSummary` (key `['sessions', userId, 'summary']`); creating or editing a session invalidates it.
- `useLogbookPage` formats the stats (hours with one decimal) and the 12 monthly columns (`ColumnChart`, with
  its "Show data" table for screen readers). The last column is the current month ("N sessions this month").
- Empty logbook: the same "Log your first session" empty state as My sessions.

## Code map

| Layer | Files |
|---|---|
| API | `src/features/sessions/api/sessionsApi.ts` (`summary`), `sessionsQueries.ts` |
| Hooks | `src/features/sessions/hooks/useSessions.ts` (`useLogbookSummary`) |
| Page | `src/features/sessions/pages/LogbookPage/` |
| Navigation | `src/layouts/AppShell/AppShell.data.json`, `src/features/auth/components/UserMenu/`, `LogSessionPage` success sheet |
| i18n | `sessions.json` `logbook.*`, `common.json` `nav.logbook`, `auth.json` `menu.logbook` (EN / FR) |

## Testing

`src/features/sessions/pages/LogbookPage/LogbookPage.test.tsx` (empty state, stats, favourite spot, chart,
latest sessions; `logbookView` formatting). MSW handler in `src/test/handlers/dataHandlers.ts`.
