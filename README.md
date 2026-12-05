# Neptune - frontend (rt-fe)

**Neptune: surf forecasts, a 45-second session logbook and water-quality data for coastal protection.
Accessible, mobile-first single-page application built with React 19 and TypeScript, using a
feature-sliced architecture, TanStack Query and a token-based design system.**

![React](https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/typescript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/vite-8-646CFF?logo=vite&logoColor=white)
![TanStack Query](https://img.shields.io/badge/tanstack%20query-5-FF4154)
![WCAG](https://img.shields.io/badge/a11y-WCAG%202.2%20AA-0A7D33)
<!-- CI badge (set once the repository exists):
![CI](https://github.com/<org>/<repo>/actions/workflows/on-pull-request.yml/badge.svg?branch=dev) -->

## Table of contents

1. [Overview](#overview)
2. [Features](#features)
3. [Route map](#route-map)
4. [Architecture](#architecture)
5. [Tech stack](#tech-stack)
6. [Getting started](#getting-started)
7. [Configuration](#configuration)
8. [Scripts](#scripts)
9. [Project structure](#project-structure)
10. [Design system](#design-system)
11. [Testing](#testing)
12. [CI/CD and branching](#cicd-and-branching)
13. [Deployment](#deployment)
14. [Security](#security)
15. [Contributing](#contributing)
16. [Documentation](#documentation)

## Overview

rt-fe is the frontend of the fs-reustemp full-stack workspace. It talks to the et-be API through a
same-origin proxy (`/api/v1`) and never handles tokens itself. It ships a working **hello** page: stack
status (frontend / API / database), a name form that writes to PostgreSQL through the backend, and the
list read back from it - the proof that the whole chain is configured.

- **Feature-sliced**: every feature is an isolated vertical slice; boundaries are enforced by lint.
- **Secure by default**: strict CSP and security headers from nginx, one HTTP client that turns every
  failure into a typed `ApiError`, no auth data in browser storage (cookie sessions arrive with auth).
- **Fast**: route-level code splitting, cached server state (TanStack Query), Web Vitals budgets.
- **Inclusive**: mobile-first from 320 px, WCAG 2.2 AA, keyboard paths, reduced-motion support, en/fr.
- **No offline layer by design**: no service worker or PWA (decision record 0001).

## Features

<!-- AUTO-GENERATED:FEATURES:START -->
<!-- Do not edit by hand: written by `npm run docs:readme` from docs/. -->

| Feature | Status | Since | Summary |
|---|---|---|---|
| [Data exports](docs/features/admin.md) | released | 0.2.0 | Super admins download pseudonymized surf sessions as CSV for a date range of up to 366 days. |
| [Health check-ins](docs/features/health.md) | released | 0.4.0 | Opt in to health check-ins (explicit, versioned consent), then say after each session whether you had otitis, gastroenteritis or skin irritation; withdraw at any time. |
| [In-app assistant](docs/features/assistant.md) | released | 0.3.0 | Floating "Ask Neptune" bubble on every screen that opens a chat about spots, forecasts and the user's own sessions. |
| [My logbook](docs/features/logbook.md) | released | 0.4.0 | A signed-in surfer sees their own totals (sessions, hours in the water, spots, pollution reports), favourite spot, sessions per month over 12 months and the latest sessions - motivation to keep logging. |
| [Neptune home](docs/features/home.md) | released | 0.1.0 | The landing page - product overview, key figures, features, how it works (#how), offer for organizations (#organizations), trust, FAQ. |
| [Organization billing](docs/features/billing.md) | released | 0.4.0 | Organization admins choose the pro or enterprise plan and leave for the payment provider's checkout, then manage billing in its portal; members see plan, status, seats and regions. |
| [Organization dashboard](docs/features/org-analytics.md) | released | 0.4.0 | Organization members read anonymized aggregates of the sessions in their regions (key numbers, crowd, activity map, sessions per month, products, pollution, health check-ins) and download CSV / GeoJSON exports. |
| [Organizations](docs/features/organizations.md) | released | 0.4.0 | Associations and customers get an organization space - overview, members with roles, email invites with seat limits; super admins create organizations and set their plan and regions. |
| [Pollution photos](docs/features/photos.md) | released | 0.4.0 | Up to 3 pollution photos per surf session, compressed in the browser (1280 px, WebP or JPEG, EXIF dropped) and uploaded right after logging or from the session page; moderators see them in the report queue. |
| [Sign in and session](docs/features/auth.md) | released | 0.1.0 | Account creation with email verification, sign-in, password reset, a profile and security page, and a session that survives reloads and silently renews. |
| [Spot map and forecasts](docs/features/spots.md) | released | 0.2.0 | Browse surf spots on a clustered map or a searchable list, open a spot preview, and read its marine forecast (now, 24 hours, 7 days). |
| [Spot suggestions and moderation](docs/features/moderation.md) | released | 0.4.0 | Signed-in users suggest a missing spot from the map; moderators review suggested spots and flagged pollution reports of their regions at /moderation; super admins assign moderators at /admin/moderators. |
| [Surf session logbook](docs/features/sessions.md) | released | 0.2.0 | Log a surf session in under a minute (spot, times, crowd, products, visible pollution, notes), list my sessions by month, read and edit one. |
| [Wake-up splash (server gate)](docs/features/server-status.md) | released | 0.1.0 | An animated splash says the server is waking up; the app appears only when the backend and its database are ready. |
| [Your data (export and account deletion)](docs/features/gdpr.md) | released | 0.4.0 | Account > Your data lets a user download everything Neptune holds about them and delete their account with a typed confirmation; an explanation page follows the sign-out. |
| [Terminal version (curl)](docs/features/terminal.md) | in-progress | - | The same site URLs answer curl with Neptune as text (served by the backend), while browsers keep the web app; a pollution report sent from the terminal shows on the map and the spot page. |

<!-- AUTO-GENERATED:FEATURES:END -->

Feature pages: [docs/features/](docs/features/). Release history: [CHANGELOG.md](CHANGELOG.md).

## Route map

<!-- AUTO-GENERATED:ROUTES:START -->
<!-- Do not edit by hand: written by `npm run docs:readme` from docs/. -->

| Route | Access | Feature | Status |
|---|---|---|---|
| `/` | public | [Neptune home](docs/features/home.md) | released |
| `/` | public | [Terminal version (curl)](docs/features/terminal.md) | in-progress |
| `/account` | protected | [Sign in and session](docs/features/auth.md) | released |
| `/account-deleted` | public | [Your data (export and account deletion)](docs/features/gdpr.md) | released |
| `/account?tab=data` | protected | [Your data (export and account deletion)](docs/features/gdpr.md) | released |
| `/admin` | role:super_admin | [Data exports](docs/features/admin.md) | released |
| `/admin/moderators` | super_admin | [Spot suggestions and moderation](docs/features/moderation.md) | released |
| `/admin/organizations` | role:super_admin | [Organizations](docs/features/organizations.md) | released |
| `/check-in` | protected | [Health check-ins](docs/features/health.md) | released |
| `/forgot-password` | guest | [Sign in and session](docs/features/auth.md) | released |
| `/help` | public | [Terminal version (curl)](docs/features/terminal.md) | in-progress |
| `/logbook` | protected | [My logbook](docs/features/logbook.md) | released |
| `/map` | public | [Spot map and forecasts](docs/features/spots.md) | released |
| `/org-invite` | protected | [Organizations](docs/features/organizations.md) | released |
| `/org/:orgSlug` | protected | [Organization dashboard](docs/features/org-analytics.md) | released |
| `/org/:orgSlug/about` | protected | [Organization dashboard](docs/features/org-analytics.md) | released |
| `/org/:orgSlug/about` | protected | [Organizations](docs/features/organizations.md) | released |
| `/org/:orgSlug/billing` | protected | [Organization billing](docs/features/billing.md) | released |
| `/org/:orgSlug/members` | protected | [Organizations](docs/features/organizations.md) | released |
| `/org/:orgSlug/report` | protected | [Organization dashboard](docs/features/org-analytics.md) | released |
| `/register` | guest | [Sign in and session](docs/features/auth.md) | released |
| `/reset-password` | public | [Sign in and session](docs/features/auth.md) | released |
| `/sessions` | protected | [Surf session logbook](docs/features/sessions.md) | released |
| `/sessions/:sessionId` | protected | [Pollution photos](docs/features/photos.md) | released |
| `/sessions/:sessionId` | protected | [Surf session logbook](docs/features/sessions.md) | released |
| `/sessions/:sessionId/edit` | protected | [Surf session logbook](docs/features/sessions.md) | released |
| `/sessions/new` | protected | [Surf session logbook](docs/features/sessions.md) | released |
| `/sign-in` | guest | [Sign in and session](docs/features/auth.md) | released |
| `/signals` | public | [Terminal version (curl)](docs/features/terminal.md) | in-progress |
| `/spots` | public | [Terminal version (curl)](docs/features/terminal.md) | in-progress |
| `/spots/:spot` | public | [Terminal version (curl)](docs/features/terminal.md) | in-progress |
| `/spots/:spotId` | public | [Spot map and forecasts](docs/features/spots.md) | released |
| `/verify-email` | public | [Sign in and session](docs/features/auth.md) | released |
| `/wave` | public | [Terminal version (curl)](docs/features/terminal.md) | in-progress |
| `super_admin]` | public | [Pollution photos](docs/features/photos.md) | released |
| `super_admin]` | public | [Spot suggestions and moderation](docs/features/moderation.md) | released |

<!-- AUTO-GENERATED:ROUTES:END -->

Access: `public` (anyone), `guest` (signed-out only), `protected` (signed-in), `role:<name>` (signed-in with role).
Authorization is always enforced by the API; guards only shape the experience.

## Latest changes

<!-- AUTO-GENERATED:CHANGES:START -->
<!-- Do not edit by hand: written by `npm run docs:readme` from docs/. -->

**Unreleased (merged into dev)**

_Added_
- Terminal version (028): nginx and the Vite dev server send command-line clients (curl, wget, HTTPie, xh,

**0.4.0 - 2026-12-05**

_Changed_
- Logo (026): every logo (public header and footer, app sidebar and top bar, auth pages) leads to the
- Landing (025): staggered hero entrance, sections and cards revealed on scroll (IntersectionObserver,
- Responsive layout (024): public pages (spot detail, 404) sit in a centred column with side gutters;
- Shells (018): AuthShell tools bar is a header landmark; AppShell sidebar and bottom bar have distinct labels.
- Organization overview (011) moved to /org/:orgSlug/about; the dashboard is the organization home.
_Added_
- Advocacy report (023): /org/:slug/report - yearly bathing season vs off-season report (shares,
- Off-season impact (022): logbook card "Outside the bathing season" - my sessions, hours and share
- Water-quality signal (021): warning dot on map markers, list and preview for spots with pollution
- Accessibility and locales (018): axe-core sweep of every route, token contrast test (light / dark / Sun),
- Logger draft (017, ADR 0009): the session logger keeps its values on this device per user (debounced),
- Logbook (016): /logbook page - my totals, favourite spot, sessions per month (12 months) and latest
- Pollution photos (015): up to 3 photos per session, compressed in the browser (1280 px WebP / JPEG,
- Moderation (014): Suggest a spot from the map (dialog, pick on the map, my suggestions with status);
- Health check-ins (009): explicit, versioned consent (Account > Health and /check-in), one check-in per
- Organizations (010): organization space /org/:orgSlug (overview, members with roles, invites with seat limits,
- Organization dashboard (011): /org/:orgSlug shows key numbers, average crowd, an activity map with its spot
- Organization billing (012): /org/:orgSlug/billing with plan, status, seats and regions, offers and checkout
- Your data (013): Account > Your data downloads the GDPR export and deletes the account (password + typed

<!-- AUTO-GENERATED:CHANGES:END -->

## Architecture

```mermaid
flowchart LR
  Page["pages / components"] --> Hooks["feature hooks (TanStack Query)"]
  Hooks --> Api["feature api (queryOptions + transport)"]
  Api --> Client["shared apiClient (cookies, CSRF, refresh, ApiError)"]
  Client -->|/api/v1| Proxy["Vite proxy / nginx"]
  Proxy --> BE["et-be"]
```

| Layer | Responsibility |
|---|---|
| `app/` | Providers, error boundary, session gate |
| `routes/` | Route tree, guards, lazy page registry |
| `layouts/` | Page shells with slots |
| `features/<name>/` | api, hooks, components, pages of one capability |
| `shared/` | apiClient, types, generic components and hooks, stores, i18n |
| `styles/` | Design tokens, breakpoints, global reset |

Details: [docs/architecture.md](docs/architecture.md).

## Tech stack

| Concern | Choice |
|---|---|
| UI | React 19, TypeScript 5.9 (strict), CSS Modules on design tokens, react-hook-form + zod |
| Build | Vite 8, PostCSS (`@custom-media`) |
| Routing | React Router 7 (native lazy routes, guards) |
| Server state | TanStack Query 5 (`queryOptions` per feature) |
| Client state | Zustand 5 (session identity, theme) |
| Forms | react-hook-form + zod |
| HTTP | axios (single `apiClient`) |
| i18n | i18next + react-i18next (en, fr) |
| Tests | Vitest, Testing Library, MSW (Node) |
| Quality | ESLint 9 (boundaries, react-hooks), oxlint, stylelint, policy script |
| Delivery | Docker (unprivileged nginx), GitHub Actions, GHCR, Trivy, CodeQL, gitleaks |

## Getting started

**Prerequisites:** Node.js 22 (`.nvmrc`) and a running et-be on port 4000 - or the whole stack from the
workspace: `docker compose up -d --build` (http://localhost:3000).

```bash
cp .env.example .env
npm ci                      # installs dependencies + git hooks
npm run dev                 # http://localhost:3000 (proxies /api to et-be on :4000)
```

Tests never need a backend: MSW (Node mode) simulates the contract.

## Configuration

`VITE_API_BASE_URL`, `VITE_DEFAULT_LOCALE` (read by the app), `VITE_BACKEND_UPSTREAM`, `VITE_USE_MOCK`,
`VITE_MOCK_UPSTREAM` (dev proxy), `BACKEND_UPSTREAM` (container). Every `VITE_*` value is public.
Full reference: [docs/configuration.md](docs/configuration.md).

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` / `npm run preview` | Dev server / serve the production build |
| `npm run build` | Typecheck (project references) + production build |
| `npm run verify` | **Local pipeline** (lint, policy, docs check, typecheck, tests, build) - run before every push |
| `npm run lint` | ESLint + oxlint + stylelint (zero warnings) |
| `npm run check:policy` | No PWA files/packages, no color/font literals in code |
| `npm test` / `npm run test:watch` | Vitest |
| `npm run docs:readme` / `docs:check` | Regenerate / verify the generated README sections |

## Project structure

```
src/
  main.tsx                 entry
  app/                     providers, error boundary
  routes/                  paths, router (lazy pages), route error
  layouts/                 AppLayout (slots)
  features/<name>/         api/, hooks/, components/, pages/
  shared/                  lib/ (apiClient...), types/, components/, hooks/, store/, i18n/
  styles/                  tokens.css, breakpoints.css, global.css
  test/                    setup, render helper, MSW server + handlers
docker/nginx/              nginx template + security headers
scripts/                   git hooks, policy, README generator, lockfile sync, Vitest launcher
docs/                      architecture, design system, configuration, feature pages
```

## Design system

Colors, fonts, spacing, radii, shadows and motion are tokens in `src/styles/tokens.css` (light and dark
themes); breakpoints are `@custom-media` in `src/styles/breakpoints.css`. Components are four co-located
files (structure, styles, i18n data, logic). Reference: [docs/design-system.md](docs/design-system.md).

## Testing

Component and hook tests with Vitest and Testing Library, rendered through `renderWithProviders`.
Network calls are intercepted by MSW in Node mode, so tests exercise the real `apiClient`
(CSRF, refresh, error normalization). No live backend, no browser service worker.

## CI/CD and branching

- One branch per task: `feature/`, `fix/`, `refactor/`, `perf/`, `test/`, `docs/`, `chore/`, `ci/` from `dev`;
  `hotfix/` from `main`. Commits: `type(<task>): summary`.
- Push to a work branch: **verify** (lint, policy, typecheck, tests, boundaries report, dependency audit,
  secret scan, README docs check), then a PR into `dev` with auto-merge.
- Pull requests: verify + Docker build and Trivy scan. `main`: verify + image published to GHCR.
  Weekly CodeQL. `dev` -> `main` promotion is a manual workflow.

## Deployment

Static build served by unprivileged nginx on port 8080. Set `BACKEND_UPSTREAM` at run time to point
`/api` and `/socket.io` at et-be; one image serves every environment. Health: `GET /healthz`.
Hashed assets are cached for a year; `index.html` is never cached.

## Security

No tokens in JavaScript (httpOnly cookies), CSRF header on every write, single-flight refresh,
strict Content Security Policy and security headers from nginx, lint bans on `dangerouslySetInnerHTML`,
inline styles, `window.open` and auth data in web storage, validated external URLs (`safeOpen`).
Report vulnerabilities privately to the repository owner.

## Contributing

1. Work from a task brief (`contracts/tasks/` in the workspace) on its branch.
2. Follow [docs/architecture.md](docs/architecture.md) (folders, file anatomy, naming - lint-enforced) and copy
   the boilerplate file of the same kind.
3. Update the feature page in `docs/features/`, add a CHANGELOG line, run `npm run docs:readme`.
4. `npm run verify` must be green before pushing. No AI attribution in commits, branches or PRs.

## Documentation

| Document | Content |
|---|---|
| [docs/README.md](docs/README.md) | Documentation index |
| [docs/architecture.md](docs/architecture.md) | Layers, data flow, patterns, decisions |
| [docs/design-system.md](docs/design-system.md) | Tokens, themes, breakpoints, components |
| [docs/configuration.md](docs/configuration.md) | Environment variables, proxy, container |
| [docs/features/](docs/features/) | One page per feature |
| [CHANGELOG.md](CHANGELOG.md) | Release history |

## License

Proprietary unless the owner adds a `LICENSE` file.
