---
feature: health
title: Health check-ins
status: released
since: 0.4.0
task: 009
summary: Opt in to health check-ins (explicit, versioned consent), then say after each session whether you had otitis, gastroenteritis or skin irritation; withdraw at any time.
routes: /check-in [protected]
---

# Health check-ins

## Overview

Behind the backend `health` feature flag (`GET /v1/features`); when it is off, nothing health-related shows.
A member gives explicit consent (GDPR Art. 9) in Account > Health or on `/check-in`: what is collected, who
sees it, the text version, a checkbox, then "I agree". With consent, sessions that ended 12 h - 7 days ago
are listed on `/check-in`, one card each; "No symptoms" is exclusive. A banner in the signed-in shell invites
to answer when check-ins are waiting (one request at app load, no polling). Withdrawing is confirmed in a
dialog that states every past answer is deleted. The daily reminder email links to `/check-in`.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/check-in` | loading, feature off, consent needed, pending list, all done, error | one fieldset per session (legend = question) |
| `/account` (Health tab) | consent form, consented + withdraw dialog | tab only when the feature is on |
| Shell banner | hidden, waiting (1 / n) | hidden on `/check-in`, without consent or when off |

## API usage

- Contract: `contracts/openapi/health.yaml` (workspace) - operations consumed: `getFeatureFlags`,
  `grantHealthConsent`, `withdrawHealthConsent`, `listPendingFollowUps`, `submitFollowUp`.
- Error codes handled and their UX: `CONSENT_REQUIRED`, `VALIDATION_ERROR`, `NOT_FOUND` -> `common:errors.<CODE>`
  in a danger banner.

## Code map

| Part | Files |
|---|---|
| API + queries | `src/features/health/api/healthApi.ts`, `healthQueries.ts` |
| Hooks | `src/features/health/hooks/useHealth.ts` |
| Components | `src/features/health/components/{CheckInForm,HealthConsentPanel,CheckInBanner}/` |
| Pages | `src/features/health/pages/CheckInPage/` |
| Routing | `src/routes/paths.ts` (`checkIn`), `router.tsx`, `AccountRoute.tsx`, `Shells.tsx` (banner) |
| i18n | `src/shared/i18n/locales/{en,fr}/health.json` |

## State & caching

`['features']` (flags) and `['health', userId, 'pending']`. Granting consent writes the returned user into the
current-user cache; withdrawing clears `healthConsent` there and drops the pending list; a submitted check-in
invalidates the pending list.

## Testing

`CheckInPage.test.tsx` (flag off, consent then list, exclusive "No symptoms" submit, banner shown / hidden) and
`HealthConsentPanel.test.tsx` (withdraw dialog, flag off) with the MSW `healthHandlers` (`healthDb`).
Run `npm test -- src/features/health`.
