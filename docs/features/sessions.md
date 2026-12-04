---
feature: sessions
title: Surf session logbook
status: released
since: 0.2.0
task: 008
summary: Log a surf session in under a minute (spot, times, crowd, products, visible pollution, notes), list my sessions by month, read and edit one.
routes: /sessions [protected], /sessions/new [protected], /sessions/:sessionId [protected], /sessions/:sessionId/edit [protected]
---

# Surf session logbook

## Overview

A signed-in waterman logs a session from the map, a spot page or the bottom-bar button. Only the spot and the
times are required; the crowd counters stay "not counted" unless touched. Times are local to the spot (the
backend converts them). The detail shows the forecast copied when the session was logged.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/sessions/new` (`?spot=`) | idle, client errors (count in banner), submitting, 422 inline errors, success sheet | Sticky save bar; reveal animations for "other" product and pollution types. |
| `/sessions` | loading skeletons, empty (CTA), error, list grouped by month, load more | Keyset pages of 20. |
| `/sessions/:sessionId` | loading, not found, detail | Edit action; forecast at session card. |
| `/sessions/:sessionId/edit` | loading (waits for the spot time zone), form, 422 | Saves and returns to the detail. |

## API usage

- Contract: `contracts/openapi/surf-sessions.yaml` 1.0.0 - create, list mine, get, update.
- `VALIDATION_FAILED` -> `details.fields` keys shown as `sessions:validation.*` under each field.

## Code map

| Part | Files |
|---|---|
| API + queries | `src/features/sessions/api/sessionsApi.ts`, `sessionsQueries.ts` |
| Rules | `src/features/sessions/sessionSchema.ts` (mirrors the SurfSession entity) |
| Hooks | `src/features/sessions/hooks/useSessions.ts` |
| Components | `SessionForm`, `SessionCard` |
| Pages | `LogSessionPage`, `MySessionsPage`, `SessionDetailPage`, `EditSessionPage` |
| i18n | `src/shared/i18n/locales/{en,fr}/sessions.json` |

## State & caching

Keys are scoped by user id (`['sessions', userId, ...]`). A create or update seeds the detail entry and
invalidates the list. Spot lookups are cached for one hour and shared by every row of a spot.

## Testing

`sessionSchema.test.ts`, `LogSessionPage.test.tsx`, `MySessionsPage.test.tsx` (MSW `dataHandlers`).
