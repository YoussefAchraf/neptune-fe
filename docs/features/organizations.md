---
feature: organizations
title: Organizations
status: released
since: 0.4.0
task: 010
summary: Associations and customers get an organization space - overview, members with roles, email invites with seat limits; super admins create organizations and set their plan and regions.
routes: /org/:orgSlug/about [protected], /org/:orgSlug/members [protected], /org-invite [protected], /admin/organizations [role:super_admin]
---

# Organizations

## Overview

Organizations (Surfrider and other associations, paying customers) are the B2B side of Neptune (ADR 0006).
A super admin creates one at `/admin/organizations` (name, slug suggested from the name, plan, regions such as
`FR-64, ES-*`) and edits its regions later. Members open `/org/:orgSlug` (link in the user menu): an overview
(plan, subscription, seats, regions, my role, what the data covers) and a Members section. Admins change roles,
remove members, invite by email (seat limit per plan shown as an error) and revoke pending invites; any member
can leave. The invite email links to `/org-invite#token=...`; a visitor signs in first and comes back to the
same link (ProtectedRoute keeps the fragment), then joins. Unknown slugs and non-members get one "not found"
state, like the API's 404.

## Screens & states

| Screen (route) | States designed | Notes |
|---|---|---|
| `/org/:orgSlug/about` | loading, not found, error, overview | OrgShell header + section links (Dashboard - see org-analytics.md, Members, About) |
| `/org/:orgSlug/members` | loading, error, list, admin controls, analyst read-only, remove/leave dialog, invite errors | role select per member (admins), pending invites with revoke |
| `/org-invite` | missing token, ready, joining, joined, TOKEN_INVALID / FORBIDDEN / CONFLICT | token read from the URL fragment only |
| `/admin/organizations` | loading, empty, error, list, create errors (slug conflict), regions dialog | admin nav "Organizations" |

## API usage

- Contract: `contracts/openapi/organizations.yaml` (workspace) - operations consumed: `createOrganization`,
  `listOrganizations`, `setOrganizationRegions`, `getOrganization`, `listOrganizationMembers`,
  `changeOrganizationMemberRole`, `removeOrganizationMember`, `inviteOrganizationMember`,
  `revokeOrganizationInvite`, `acceptOrganizationInvite`.
- Error codes handled and their UX: `NOT_FOUND` -> not found state; `SEAT_LIMIT_REACHED`, `CONFLICT` (last admin,
  slug used), `FORBIDDEN` -> `common:errors.<CODE>` banners; invite acceptance has dedicated messages.

## Code map

| Part | Files |
|---|---|
| API + queries | `src/features/organizations/api/organizationsApi.ts`, `organizationsQueries.ts` |
| Hooks | `src/features/organizations/hooks/useOrganizations.ts`, `useRegionLabel.ts` (labels, parser) |
| Components | `src/features/organizations/components/OrgShell/` |
| Pages | `src/features/organizations/pages/{OrgOverviewPage,OrgMembersPage,AcceptInvitePage,AdminOrganizationsPage}/` |
| Routing | `src/routes/paths.ts` (`orgInvite`, `adminOrganizations`, `pathTo.organization*`), `router.tsx`, `RouteGuards.tsx` (keeps the hash) |
| i18n | `src/shared/i18n/locales/{en,fr}/organizations.json` |

## State & caching

`['organizations', slug]` (detail), `['organizations', slug, 'members']`, `['organizations', 'admin']`. Member and
invite mutations refetch the members and the detail (seats). Accepting an invite writes the returned user (with
its organization) into the current-user cache; leaving clears it.

## Testing

`OrgShell.test.tsx` (overview, not found, invite + seat limit, revoke, remove dialog, analyst read-only, last
admin), `AcceptInvitePage.test.tsx`, `AdminOrganizationsPage.test.tsx` (helpers, create, slug conflict, regions
dialog) with the MSW `organizationHandlers` (`orgDb`). Run `npm test -- src/features/organizations`.
