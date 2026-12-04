---
feature: spots
title: Spot map and forecasts
status: released
since: 0.2.0
task: 005, 007
summary: Browse surf spots on a clustered map or a searchable list, open a spot preview, and read its marine forecast (now, 24 hours, 7 days).
routes: /map [public], /spots/:spotId [public]
---

# Spot map and forecasts

## Overview

Everyone (signed in or not) can browse the spots. The map (Leaflet, OpenStreetMap tiles) loads spots for the
visible area, clusters them on a grid and opens a preview sheet with the compact forecast. A list view and a
name search cover keyboard and screen-reader users. The spot page shows the full forecast with the
Open-Meteo attribution and a "Log a session here" action.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/map` (`?spot=`, `?view=list`) | loading tiles / spots, empty area, too many spots (truncated), error, preview open | Full-bleed layout; the selected spot and the view are in the URL. |
| `/spots/:spotId` | loading skeleton, not found, forecast unavailable (503), stale forecast banner | Forecast hours in the spot time zone. |

## API usage

- Contract: `contracts/openapi/spots.yaml` - `listSpots` (bbox xor q), `getSpot`, `getSpotForecast`.
- `FORECAST_UNAVAILABLE` -> forecast error state with retry; `NOT_FOUND` -> not-found state.

## Code map

| Part | Files |
|---|---|
| API + queries | `src/features/spots/api/spotsApi.ts`, `spotsQueries.ts` |
| Helpers | `src/features/spots/clusters.ts`, `forecast.ts` |
| Components | `SpotMap`, `SpotPreview`, `ForecastPanel`, `DirectionArrow` |
| Pages | `MapPage`, `SpotDetailPage` |
| i18n | `src/shared/i18n/locales/{en,fr}/spots.json` |

## State & caching

Bbox queries are keyed by the bbox rounded to 2 decimals; spot details and forecasts are cached per spot id.

## Testing

`clusters.test.ts`, `forecast.test.ts` (pure helpers). Run `npm test`.
