---
feature: billing
title: Organization billing
status: released
since: 0.4.0
task: 012
summary: Organization admins choose the pro or enterprise plan and leave for the payment provider's checkout, then manage billing in its portal; members see plan, status, seats and regions.
routes: /org/:orgSlug/billing [protected]
---

# Organization billing

## Overview

`/org/:orgSlug/billing` (OrgShell nav "Billing") shows the plan, the subscription status (badge), seats used /
limit and the region limit. Admins:

- without a live subscription: two offers (Pro 5 seats / 1 region, Enterprise 25 seats / 10 regions) with
  "Choose <plan>" -> `POST checkout-session` -> the browser leaves for the returned URL (Stripe Checkout);
- with one: "Manage billing" -> `POST portal-session` -> the Stripe customer portal (plan change, invoices,
  cancelation).

The provider sends the browser back to `?checkout=success` (confirmation) or `?checkout=canceled`. Analysts see
the same facts and offers without buttons. ngo_free organizations see "Granted by Neptune" and no offers.
`provider: fake` (no Stripe keys on the server) shows a "Test mode" notice: the plan activates at once.
Warnings: payment overdue (`past_due`) and, once canceled, "Dashboard and exports paused"; the dashboard then
shows one paused state linking here (402 `SUBSCRIPTION_INACTIVE`).

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/org/:orgSlug/billing` | loading, error, offers (admin / analyst), subscribed (portal), ngo_free, test mode, success / canceled return, overdue, paused, action error banner | no prices shown: Stripe Checkout displays them |
| `/org/:orgSlug` | paused (402) | link to billing |

## API usage

- Contract: `contracts/openapi/billing.yaml` - `getOrganizationBilling`, `createBillingCheckoutSession`,
  `createBillingPortalSession`.
- Errors: `FORBIDDEN`, `CONFLICT` -> `common:errors.<CODE>` banner; `SUBSCRIPTION_INACTIVE` on the dashboard.

## Code map

| Part | Files |
|---|---|
| API | `src/features/organizations/api/billingApi.ts`, key `organizationKeys.billing` |
| Hooks | `src/features/organizations/hooks/useBilling.ts` (view, checkout, portal; refreshes the organization caches before leaving) |
| Page | `src/features/organizations/pages/OrgBillingPage/` |
| Navigation | `src/shared/lib/browserNavigation.ts` (full-page navigation, replaced in tests) |
| Routing | `paths.organizationBilling`, `pathTo.organizationBilling`, `router.tsx`, OrgShell nav |

## Testing

`OrgBillingPage.test.tsx` (admin checkout redirect, analyst read-only, portal + success notice, paused /
canceled, ngo_free) and the paused dashboard case in `OrgDashboardPage.test.tsx`, with the MSW
`orgBillingHandlers` (`billingDb`).
