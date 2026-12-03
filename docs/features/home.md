---
feature: home
title: Neptune home
status: in-progress        # planned | in-progress | released | deprecated
since: -                   # version that first shipped it to main (set by the release task)
task: 001
summary: The landing page - what Neptune does for watermen (forecasts, a 45-second logbook) and why the data matters.
routes: / [public]
---

# Neptune home

## Overview

The first screen after the wake-up splash. It states the product in one line ("Check the waves. Log your
session. Protect the ocean."), a short introduction, and three pillars: forecasts in one place, a
45-second logbook, data that protects the water. Static content only (no API call), so it renders as soon
as the ServerGate opens. Entry points to the map, the logger and sign-in are added here as those features ship.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/` | success (static) | one column on phones, three pillar cards from the desktop breakpoint; h1 -> h2 (visually hidden) -> h3 outline; text from `home` namespace (fr default, en) |

## API usage

- None. The ServerGate (feature `server-status`) has already probed `/ready` before this page mounts.

## Code map

| Part | Files |
|---|---|
| Pages | `src/features/home/pages/HomePage/` (`.tsx`, `.module.css`, `.data.json`, `.test.tsx`) |
| Text | `src/shared/i18n/locales/{en,fr}/home.json` |
| Routing | `src/routes/paths.ts` (`home`), `src/routes/router.tsx` (index route) |
