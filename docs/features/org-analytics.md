---
feature: org-analytics
title: Organization dashboard
status: released
since: 0.4.0
task: 011, 023
summary: Organization members read anonymized aggregates of the sessions in their regions (key numbers, crowd, activity map, sessions per month, products, pollution, health check-ins) and download CSV / GeoJSON exports.
routes: /org/:orgSlug [protected], /org/:orgSlug/report [protected], /org/:orgSlug/about [protected]
---

# Organization dashboard

## Overview

The dashboard is what the Surfrider brief asks for: "visualize and extract the data" on practice, exposure,
crowd, products, pollution and health, to support advocacy for year-round water monitoring. It is the home of
the organization space (`/org/:orgSlug`); the former overview moved to `/org/:orgSlug/about`. Members (analysts,
admins) and super admins pick a period (presets: 30 days, 90 days, 12 months, 2 years; at most 2 years) and an
optional spot. Each block loads and fails on its own:

| Block | Content |
|---|---|
| Key numbers | sessions, hours in the water, active spots, contributors |
| Average crowd | swimmers, watermen, fishing / leisure / sailing boats per session |
| Activity map + table | one circle per spot sized by sessions, orange when a quarter or more of its sessions reported moderate/high pollution; table of the 20 most active spots |
| Sessions per month | column chart (sessions; hours in the label and table) |
| Products used, visible pollution | bar charts (product, level, type) |
| Health after sessions | table per month; months under 5 reports are hidden by the API ("Hidden: fewer than 5 reports"), totals count published months only |
| Export | CSV and GeoJSON downloads of the anonymized sessions for the same period and spot (audited by the API) |

## Advocacy report (023)

`/org/:orgSlug/report?year=YYYY` (2020 to the current year) turns the year's data into a printable argument
for year-round water monitoring: the share of sessions, hours in the water and pollution reports outside the
bathing season (June-September, EU Directive 2006/7/EC), a bathing season vs off-season table (sessions,
hours, contributors, pollution reports by type), sessions per month (off-season months labelled), the 5
busiest off-season spots, symptom shares per half (hidden under 5 check-ins) and the method. "Print / Save as
PDF" opens the browser print dialog; print styles drop the app chrome (`data-print="hide"` in `global.css`).

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/org/:orgSlug` | invalid range (no requests), loading skeleton per block, error with retry per block, no sessions, data | OrgShell nav: Dashboard, Members, About |
| `/org/:orgSlug/report` | loading, error with retry, paused subscription, no session that year, data; print layout | OrgShell nav: Report; year in `?year=` |
| `/org/:orgSlug/about` | as task 010 overview | plan, seats, regions, role |

## Accessibility

Charts are `<figure>`s whose SVG has `role="img"` with `<title>` and `<desc>`; "Show data" reveals the same
numbers as a real table. The map has an accessible name and the spot table is its text alternative.
Colors come from `--color-chart-*` tokens (both themes).

## API usage

- Contract: `contracts/openapi/analytics.yaml` (workspace). `GET /v1/orgs/{orgSlug}/analytics/{summary|spots|
  exposure-by-month|products|pollution|health}?from&to[&spotId]`, `GET .../analytics/advocacy?year` (1.1.0) (ISO days, `to` exclusive: the form's end day
  + 1) and `GET /v1/orgs/{orgSlug}/exports/surf-sessions.{csv,geojson}` (Blob).
- Error codes: `NOT_FOUND` (not a member) is handled by OrgShell; `VALIDATION_FAILED` cannot happen with the
  client range check; export errors show `common:errors.<CODE>` (code recovered from the HTTP status).

## Code map

| Part | Files |
|---|---|
| API | `src/features/organizations/api/analyticsApi.ts`, key `organizationKeys.analytics` |
| Hooks | `src/features/organizations/hooks/useOrgAnalytics.ts` (blocks, spot options, export download) |
| Components | `src/features/organizations/components/ActivityMap/` (Leaflet in `useActivityMap.ts`), `src/shared/components/Charts/` (BarChart, ColumnChart) |
| Page | `src/features/organizations/pages/OrgDashboardPage/` (`useOrgDashboardPage.ts`: range, presets, spot), `OrgReportPage/` (`useOrgReportPage.ts`: year) |
| Helpers | `src/shared/lib/format.ts` (`formatMonthShort`, `isoDay`, `addDays`) |
| i18n | `organizations.json` (`dashboard.*`, `products`, `pollutionLevels`, `pollutionTypes`), `common.json` (`charts.*`) |

## State & caching

`['organizations', slug, 'analytics', <section>, from, to, spotId]`, stale after 60 s (the API sends
`Cache-Control: private, max-age=60`), previous data kept while a new range loads.

## Testing

`OrgDashboardPage.test.tsx` (all blocks, spot and preset filters, range over 2 years, empty period, CSV / GeoJSON
downloads, chart data table), `OrgReportPage.test.tsx` (shares, table, spots, health, year, print, empty,
paused) with the MSW `orgAnalyticsHandlers` (`analyticsDb`); Leaflet is mocked.
`format.test.ts` covers the calendar helpers. Run `npm test -- src/features/organizations`.
