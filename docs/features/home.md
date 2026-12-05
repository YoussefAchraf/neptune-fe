---
feature: home
title: Neptune home
status: released
since: 0.1.0
task: 001, 025, 026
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

## Motion and layout (025, 026)

- Hero: overline, title, lead, actions and note enter one after the other on load; the map preview scales in
  and its clusters pop in.
- Scroll reveal: `useScrollReveal` (src/shared/hooks) watches every `data-reveal` element once with an
  IntersectionObserver; `data-reveal-index` staggers cards (70 ms steps, capped at 6). Content is hidden only
  after the hook marks the page ready, so it stays visible without IntersectionObserver and under
  prefers-reduced-motion. Individual `translate` / `scale` properties keep the cards' hover lift.
- Key figures count up (`CountUp`, 1.2 s ease-out; screen readers get the final text). Dashboard bars grow.
- Mobile first: the page owns its gutter (`--page-gutter`), calls to action fill the width on phones,
  section spacing grows 48 / 64 / 80 px (phone / tablet / desktop).
- Every logo is a `HomeLink` (layouts/ShellParts): "/" at its first section, for visitors and members.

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
