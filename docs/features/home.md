---
feature: home
title: Neptune home
status: released
since: 0.1.0
task: 001
summary: The landing page - product overview, key figures, features, how it works (#how), offer for organizations (#organizations), trust, FAQ.
routes: / [public]
---

# Neptune home

## Overview

The first screen after the wake-up splash. It presents the whole product: the hero ("Check the waves. Log
your session. Protect the coast.") with a map preview and calls to action, key figures, six features
(planned ones carry a "Soon" badge), the three audiences (watermen, organizations, spot moderators),
"How it works" (anchor `#how`: three steps, what a session records, privacy), why the data matters,
"For organizations" (anchor `#organizations`: analytics portal preview, features, NGO / Pro / Enterprise
plans), trust, an FAQ and a final call to action. Static content only (no API call), so it renders as soon
as the ServerGate opens. The header links "How it works" and "For organizations" scroll to the anchors
(smooth unless reduced motion) and move focus to the section.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/` | success (static) | one column on phones, 2 to 4 columns from the tablet / desktop breakpoints; h1 -> h2 per section -> h3 / h4; text from `home` namespace (fr default, en) |

## API usage

- None. The ServerGate (feature `server-status`) has already probed `/ready` before this page mounts.

## Code map

| Part | Files |
|---|---|
| Pages | `src/features/home/pages/HomePage/` (`.tsx`, `.module.css`, `.data.json`, `useHomePage.ts`, `.test.tsx`) |
| Text | `src/shared/i18n/locales/{en,fr}/home.json` |
| Routing | `src/routes/paths.ts` (`home`), `src/routes/router.tsx` (index route) |
