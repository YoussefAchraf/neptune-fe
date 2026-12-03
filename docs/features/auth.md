---
feature: auth
title: Sign in and session
status: released
since: 0.1.0
task: 002, 003, 004
summary: Account creation with email verification, sign-in, password reset, a profile and security page, and a session that survives reloads and silently renews.
routes: /sign-in [guest], /register [guest], /forgot-password [guest], /reset-password [public], /verify-email [public], /account [protected]
---

# Sign in and session

## Overview

Watermen, moderators and super admins sign in with email and password. The session lives in httpOnly cookies set
by the backend: JavaScript never sees or stores a token (no localStorage, no sessionStorage). On start-up the app
asks `whoami`; a reload therefore keeps the user signed in. When the 15-minute access token expires, the API
client renews the session in the background and replays the request; the user notices nothing. Account creation,
email verification and password reset arrive in task 003.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/sign-in` (GuestRoute) | idle, client validation errors, submitting, backend refusal (alert), success -> redirect | A signed-in user is sent home. After sign-in the user returns to the page that asked for it (`location.state.from`, internal paths only), else home. Password cleared after a refusal. Labels, `aria-invalid` + `aria-describedby`, `role="alert"`, `autocomplete` username / current-password. |
| Header slot (`UserMenu`) | unknown (renders nothing), visitor (sign-in link), signed in (display name + sign out) | Passed to `AppLayout` by `router.tsx` (layouts never import features). |
| ProtectedRoute wrapper | resolving (spinner), visitor -> `/sign-in` with `from`, signed in -> page | Ready for the first signed-in screens (task 005+). |

## API usage

- Contract: `contracts/openapi/auth.yaml` 2.0.0 - operations consumed: `login`, `whoami`, `logout`; `refreshSession`
  is called only by `src/shared/lib/apiClient.ts`.
- Error codes handled on the form: `INVALID_CREDENTIALS`, `EMAIL_NOT_VERIFIED` (verify first; the resend link comes
  with task 003), `FORBIDDEN` (disabled account), `RATE_LIMITED` (wait 15 minutes) -> `auth:errors.<CODE>`; any other
  code -> `common:errors.<CODE>`.
- `whoami` 401 (after the refresh attempt) means "visitor" and resolves to `null`, not an error.

## How the session works in the client

- CSRF (double submit): `apiClient` copies the readable `csrfToken` cookie into `X-CSRF-Token` on POST/PUT/PATCH/DELETE.
- Refresh: a 401 `UNAUTHENTICATED` triggers ONE shared `POST /v1/auth/refresh` (parallel 401s wait for the same
  call), then the original request is retried once. Never for login/refresh/logout, and skipped when there is no
  `csrfToken` cookie (no session at all: saves a request on the free backend).
- A failed refresh raises `shared/lib/sessionEvents.ts`; `useCurrentUser` hears it and sets the session to `null`,
  so the header and guards switch to the signed-out state.

## Code map

| Part | Files |
|---|---|
| API + queries | `src/features/auth/api/authApi.ts`, `authQueries.ts` |
| Hooks | `src/features/auth/hooks/{useCurrentUser,useLogin,useLogout}.ts` |
| Schema | `src/features/auth/signInSchema.ts` |
| Components | `src/features/auth/components/SignInForm/`, `components/UserMenu/` |
| Pages | `src/features/auth/pages/SignInPage/` |
| Routing | `src/routes/paths.ts` (`signIn`), `src/routes/RouteGuards.tsx`, `src/routes/router.tsx` |
| Shared | `src/shared/lib/apiClient.ts` (CSRF + refresh), `src/shared/lib/sessionEvents.ts`, `src/shared/types/user.ts` |
| i18n | `src/shared/i18n/locales/{en,fr}/auth.json` |

## State & caching

- Query key `['auth', 'me']` holds the user or `null`; `staleTime: Infinity` (it only changes through login/logout,
  which write it, or by expiring, which apiClient signals): no background refetch.
- Login writes the returned user into the cache (no extra whoami). Logout sets it to `null` and removes inactive
  queries. It does NOT `clear()` the cache: that would reset the ServerGate readiness query and replay the splash.
- RULE for future features: every USER-SCOPED query key includes the user id (for example
  `['sessions', userId, 'list']`), so a cached answer can never be shown to another user signing in on the same browser.

## Testing

- `src/test/handlers/authHandlers.ts`: stateful MSW backend (`authDb`, `signInAs()`, `TEST_PASSWORD`).
- `src/shared/lib/apiClient.test.ts`: CSRF echo, single-flight refresh, failed refresh, no refresh without a session.
- `SignInPage.test.tsx`, `UserMenu.test.tsx`, `src/routes/RouteGuards.test.tsx`. Run `npm test`.
- Local stack: `npm run db:seed-dev` in et-be creates accounts with the password `neptune-dev-password`
  (`waterman@neptune.local`, `moderator@neptune.local`, `admin@neptune.local`, `unverified@neptune.local`).
