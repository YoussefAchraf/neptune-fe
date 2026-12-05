---
feature: gdpr
title: Your data (export and account deletion)
status: released
since: 0.4.0
task: 013
summary: Account > Your data lets a user download everything Neptune holds about them and delete their account with a typed confirmation; an explanation page follows the sign-out.
routes: /account?tab=data [protected], /account-deleted [public]
---

# Your data (export and account deletion)

## Overview

`/account?tab=data` ("Your data", GDPR access, portability and erasure):

- **Download my data**: `GET /v1/account/export` as a Blob saved as `neptune-account-export.json` (profile,
  consents, sessions with the saved conditions, health check-ins, organization, submitted spots). 429 / 401
  codes are recovered from the status (Blob error body).
- **Delete my account**: password + the typed word (DELETE / SUPPRIMER, per language); the button stays
  disabled until both are there. `POST /v1/account/deletion`: a wrong password shows on the field (and clears
  it), 409 explains the last-admin rule. On success the cached user becomes null, user data is dropped and
  `/account-deleted` explains what happens next (signed out everywhere, erased within 30 days, sessions kept
  anonymous, confirmation email). Sign-in afterwards shows `common:errors.ACCOUNT_DELETED`.

## Code map

| Part | Files |
|---|---|
| API | `src/features/auth/api/accountApi.ts` (`exportData`, `requestDeletion`) |
| Hooks | `src/features/auth/hooks/useAccount.ts` (`useExportAccount`, `useDeleteAccount`) |
| Components | `src/features/auth/components/AccountDataPanel/` |
| Pages | `AccountPage` (tab `data`), `src/features/auth/pages/AccountDeletedPage/` |
| Routing | `paths.accountDeleted`, `router.tsx` (auth shell, public) |
| i18n | `auth.json` (`account.tabData`, `data.*`, `deleted.*`), `common.json` (`errors.ACCOUNT_DELETED`) |

## Testing

`AccountDataPanel.test.tsx` (export download, typed confirmation, wrong password, success redirect, last-admin
409) and `AccountDeletedPage.test.tsx`.
