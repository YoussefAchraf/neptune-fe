---
feature: admin
title: Data exports
status: released
since: 0.2.0
task: 008
summary: Super admins download pseudonymized surf sessions as CSV for a date range of up to 366 days.
routes: /admin [role:super_admin]
---

# Data exports

## Overview

The Admin entry appears only for `super_admin`. The page offers quick ranges and two dates (both included);
the request sends `to` as the next day (exclusive bound). The backend enforces the role and writes an audit
record for every export.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/admin` | idle, invalid range, downloading, error (403 / 422 / 429), done (toast) | Other roles get the not-found page. |

## API usage

- `GET /v1/admin/exports/surf-sessions.csv?from=&to=` fetched as a Blob; error codes recovered from the status.

## Code map

| Part | Files |
|---|---|
| API | `src/features/admin/api/exportsApi.ts` |
| Hook | `src/features/admin/hooks/useExport.ts` |
| Page | `src/features/admin/pages/AdminExportsPage/` |
| i18n | `src/shared/i18n/locales/{en,fr}/admin.json` |

## State & caching

No cache: one mutation per download.

## Testing

`useAdminExportsPage.test.ts` (range rules).
