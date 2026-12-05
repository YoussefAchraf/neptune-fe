# Changelog

All notable changes to rt-fe. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

- Every task adds a line under **Unreleased** (Added / Changed / Fixed / Removed / Security), with its task id.
- The release task (when `dev` is promoted to `main`) renames **Unreleased** to the new version and date,
  sets `since:` on the released feature pages, and runs `npm run docs:readme`.

## [Unreleased]

## [0.5.0] - 2026-12-05

### Added
- Terminal version (028): nginx and the Vite dev server send command-line clients (curl, wget, HTTPie, xh,
  PowerShell or no User-Agent, not accepting text/html) to the backend text screens /v1/terminal/<path>;
  browsers keep the web app on the same URLs (Vary: Accept, User-Agent). See docs/features/terminal.md.

## [0.4.0] - 2026-12-05

### Changed
- Logo (026): every logo (public header and footer, app sidebar and top bar, auth pages) leads to the
  landing at its hero, scrolling back up when already there; "/" now shows the landing to signed-in users
  too (signing in still lands on the map).
- Landing (025): staggered hero entrance, sections and cards revealed on scroll (IntersectionObserver,
  nothing hidden under reduced motion or without it), key figures count up, dashboard bars grow into view;
  mobile first: page gutter on phones, full-width calls to action, tighter card padding, more air per breakpoint.
- Responsive layout (024): public pages (spot detail, 404) sit in a centred column with side gutters;
  the gutter grows to 48 px on wide screens and respects notches (viewport-fit=cover); spot detail spacing
  per breakpoint (2-column facts on phones / tablets, sticky aside on desktop, wider on wide screens);
  full-width page actions and swipeable organization tabs on phones; admin forms one field per row on phones;
  no tap highlight / double-tap delay; print styles.
- Shells (018): AuthShell tools bar is a header landmark; AppShell sidebar and bottom bar have distinct labels.
- Organization overview (011) moved to /org/:orgSlug/about; the dashboard is the organization home.

### Added
- Advocacy report (023): /org/:slug/report - yearly bathing season vs off-season report (shares,
  comparison table, months, busiest off-season spots, k-anonymous symptoms, method), year selector and
  "Print / Save as PDF" with print styles that hide the app chrome (EN / FR).
- Off-season impact (022): logbook card "Outside the bathing season" - my sessions, hours and share
  logged outside June-September, when official water checks stop (EN / FR).
- Water-quality signal (021): warning dot on map markers, list and preview for spots with pollution
  reports in the last 72 h; "Water quality signal" card on the spot page (30-day reports by type,
  k-anonymous symptom shares when health is on, official-results disclaimer) (EN / FR).
- Accessibility and locales (018): axe-core sweep of every route, token contrast test (light / dark / Sun),
  npm run check:locales in verify (en / fr key, placeholder and empty-string parity).
- Logger draft (017, ADR 0009): the session logger keeps its values on this device per user (debounced),
  restores them with a notice and a Discard action, submits only manually; cleared on success and logout.
- Logbook (016): /logbook page - my totals, favourite spot, sessions per month (12 months) and latest
  sessions; linked from the navigation, the account menu and the "Session logged" sheet (EN / FR).
- Pollution photos (015): up to 3 photos per session, compressed in the browser (1280 px WebP / JPEG,
  EXIF dropped), added from the logger success sheet or the session page; thumbnails in the moderation
  queue; messages for too large / storage full (EN / FR).
- Moderation (014): Suggest a spot from the map (dialog, pick on the map, my suggestions with status);
  /moderation queues of suggested spots and flagged pollution reports (approve / validate / reject);
  /admin/moderators to assign moderator regions (EN / FR).
- Health check-ins (009): explicit, versioned consent (Account > Health and /check-in), one check-in per
  recent session with exclusive "No symptoms", a shell banner when check-ins are waiting, and withdrawal with a
  deletion warning; shown only when the backend health feature is on (EN / FR).
- Organizations (010): organization space /org/:orgSlug (overview, members with roles, invites with seat limits,
  leave), invite acceptance /org-invite (token kept through sign-in), super admin /admin/organizations (create,
  plan, regions), organization link in the user menu (EN / FR).
- Organization dashboard (011): /org/:orgSlug shows key numbers, average crowd, an activity map with its spot
  table, sessions per month, products, pollution and health check-ins (small months hidden) for a period and
  spot, with CSV / GeoJSON exports; accessible SVG charts with a data table toggle (EN / FR).
- Organization billing (012): /org/:orgSlug/billing with plan, status, seats and regions, offers and checkout
  redirect for admins, the billing portal once subscribed, return notices, test-mode notice without payment keys,
  and a paused dashboard when the subscription is canceled (new code SUBSCRIPTION_INACTIVE) (EN / FR).
- Your data (013): Account > Your data downloads the GDPR export and deletes the account (password + typed
  confirmation, last-admin message), then /account-deleted explains the next steps; sign-in shows
  ACCOUNT_DELETED (EN / FR).


## [0.3.0] - 2026-12-04

### Added
- In-app assistant (020): floating "Ask Neptune" bubble opening a chat panel (suggested questions, typed-out
  answers, spot chips, page links, errors with retry), shown when the backend reports it enabled (EN / FR).

### Fixed
- ServerGate tests observe the "waking" phase with a longer slow threshold (flaky under load).

## [0.2.2] - 2026-12-04

### Added
- Landing page content (019): product overview, key figures, features, audiences, "How it works" (#how),
  "For organizations" (#organizations) with plans, trust, FAQ and a final call to action (EN / FR).

## [0.2.1] - 2026-12-04

### Fixed
- Permissions-Policy allows geolocation for the site itself, so the map "locate me" button works (019).

## [0.2.0] - 2026-12-04

### Added
- New design system and app shell (019): tokens v2 (light, dark, Sun mode, contrast-tested), motion, shared components, responsive sidebar / bottom nav, toasts, theme and language preferences.
- Account (003, 004): register, email verification, forgot / reset password, account page (profile, security, preferences). See docs/features/auth.md.
- Spot map and forecasts (005, 007): clustered Leaflet map, list and search, spot preview, spot page with now / 24 h / 7 days forecast. See docs/features/spots.md.
- Surf session logbook (008): log, list by month, detail and edit. See docs/features/sessions.md.
- Admin data exports (008): CSV of pseudonymized sessions for super admins. See docs/features/admin.md.

### Changed
- After sign-in the default destination is the map.

### Fixed
- Forecast daily min / max no longer returns NaN.

### Removed
- The hello reference feature.

### Security
- CSP img-src allows the OpenStreetMap tile server.

## [0.1.0] - 2026-12-03

### Added
- Sign in and session (002): /sign-in page (GuestRoute), header user menu with sign out, session restored on reload (whoami), silent single-flight refresh and CSRF echo in apiClient, ProtectedRoute guard for signed-in screens; error codes TOKEN_INVALID, EMAIL_NOT_VERIFIED, CONSENT_REQUIRED, FORECAST_UNAVAILABLE; shared user type per auth.yaml 2.0.0. See docs/features/auth.md.
- Neptune home page at `/` (product tagline, introduction, three pillars; fr default, en) (001).
- Wake-up splash (server gate): an animated splash says the server is waking up; the app mounts only when the backend and its database are ready (free hosting sleeps). See docs/features/server-status.md.

### Security
- Security hardening: GitHub Actions pinned to commit SHAs; README table escaping fixed (CodeQL); SECURITY.md; squash merges into dev. Docker build takes the public VITE_* values from Actions variables.

### Changed
- Rebranded to Neptune (package `neptune-fe`, app name, page title, footer); default locale fr; apiClient timeout 60 s for free-hosting cold starts (ADR 0008); the hello reference page moves to `/hello` and is mounted in dev/test builds only (001).
- Hello template replaces the placeholders: stack status (frontend / API / database from /api/ready), a name form that POSTs to the backend and shows "hello <name>", and the greetings list read from PostgreSQL; four-file components, TanStack Query, react-hook-form + zod, en/fr.
- Only necessary infrastructure kept: json-server mock, theme store and unused dependencies (date-fns, lucide-react, motion, zustand, react-query-devtools) removed; dark theme follows prefers-color-scheme.
- Test runner launched from the canonical path (scripts/run-vitest.mjs): Windows lowercase drive letters broke Vitest; ApiError registered as the TanStack Query error type.
- README: generated "Latest changes" section from this CHANGELOG; docs/architecture.md rewritten as the folder-by-folder guide.

### Fixed
- nginx /api and /socket.io proxies send the upstream's own Host (+ TLS SNI, browser host in X-Forwarded-Host): a backend behind a host-routed platform (Render) was unreachable through the frontend.
- Pilot task 004: session expiry is registered by the auth feature api layer (App.tsx could not import apiClient under the lint rules); SessionGate gets its own file (oxlint only-export-components); NEW-PROJECT renames the index.html title.
- Pilot task 002: co-located *.test.ts(x) files may import the src/test harness (boundaries file category); Spinner and themeStore headers no longer contradict their CSS / point at a file the agent does not own.
- First real CI run (pilot project): Trivy action tag v0.36.0; Dependabot targets dev and ignores Node majors; Docker install step failed on the prepare hook (git-hooks.mjs now copied into the image).
- Lockfiles written on Windows broke npm ci on Linux CI: new `npm run lock:sync` (Linux lockfile via Docker, then npm ci); the pre-push hook checks the lockfile with the CI npm (10.9.8) on every push.
- nginx runtime image 1.27 -> 1.31-alpine + apk upgrade at build (Trivy gate failed on fixable CRITICAL CVEs).
- Own .gitattributes (LF everywhere; CHANGELOG union merge) - Windows checkouts no longer rewrite every line.
- ESLint boundaries: single files classified with file descriptors (plugin 7); no-console enforced in src/; stricter ts-comment rule.
- Node engine floor 22.22.2 (dev dependencies require it).

### Added
- Git hooks installed by npm install (commit format, no AI attribution, no secrets/.env/BOM, branch naming, CHANGELOG line, lockfile sync, up to date with dev, local pipeline before push) and a unified policy check (no file-wide lint disables, no .only/.skip tests, no BOM).
- CI: verify on every push to dev (on-dev-push.yml); policy job.
- Template baseline: feature-sliced React 19 architecture with documented placeholders for the auth
  reference slice and home page, design tokens (light/dark), `@custom-media` breakpoints, en/fr locales,
  contract-following json-server mock, unprivileged nginx image, CI (verify, policy, CodeQL, Docker build +
  Trivy), generated README sections from `docs/`.
