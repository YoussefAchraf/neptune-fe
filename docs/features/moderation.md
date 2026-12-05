---
feature: moderation
title: Spot suggestions and moderation
status: released
since: 0.4.0
task: 014
summary: Signed-in users suggest a missing spot from the map; moderators review suggested spots and flagged pollution reports of their regions at /moderation; super admins assign moderators at /admin/moderators.
routes: /map [public, suggestion when signed in], /moderation [moderator, super_admin], /admin/moderators [super_admin]
---

# Spot suggestions and moderation

## Overview

- **Suggest a spot** (map toolbar, signed-in users): a dialog opens at the map centre; "Pick on the map" closes
  it until the next map click, which reopens it with that position (typing the coordinates is the keyboard
  alternative). Name, town, country, area code, timezone (browser default), seabed and break type; client
  checks mirror the API. The dialog lists the user's suggestions with their status (waiting, on the map, not
  accepted). A suggestion stays off the map until a moderator approves it.
- **/moderation** (moderators and super admins, nav "Moderation"): the regions the caller reviews, then two
  tabs - suggested spots (Approve -> on the map, Reject; link to the place on OpenStreetMap) and flagged
  pollution reports (Validate / Reject; the report and its spot only, never who reported it). Oldest first,
  "Load more". Approving refreshes the cached map data.
- **/admin/moderators** (super admins, nav "Moderators"): make an account moderator by email with regions
  (`FR-64, ES-*`), edit regions in a dialog, remove the role (empty regions).

## Code map

| Part | Files |
|---|---|
| API | `src/features/moderation/api/moderationApi.ts`; `src/features/spots/api/spotsApi.ts` (`submit`, `mySubmissions`) |
| Hooks | `src/features/moderation/hooks/useModeration.ts`; `src/features/spots/hooks/useSuggestSpot.ts` |
| Components | `src/features/spots/components/SuggestSpotDialog/`; `useSpotMap` `onMapClick` |
| Pages | `MapPage` (suggest button, pick mode), `src/features/moderation/pages/ModerationPage/`, `.../AdminModeratorsPage/` |
| Routing | `paths.moderation`, `paths.adminModerators`, `ModeratorOnly` guard (`routes/Shells.tsx`), AppShell nav |
| Shared | `src/shared/lib/regions.ts` (region text parser, also used by organizations), `IReviewSpot` in `shared/types/spot.ts` |
| i18n | `moderation.json`, `spots.json` (`suggest.*`), `common.json` (`nav.moderation`, `nav.moderators`, `ui.cancel`) |

## Testing

`SuggestSpotDialog.test.tsx`, `ModerationPage.test.tsx`, `AdminModeratorsPage.test.tsx` with
`src/test/handlers/moderationHandlers.ts` (`moderationDb`).
