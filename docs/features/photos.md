---
feature: photos
title: Pollution photos
status: released
since: 0.4.0
task: 015
summary: Up to 3 pollution photos per surf session, compressed in the browser (1280 px, WebP or JPEG, EXIF dropped) and uploaded right after logging or from the session page; moderators see them in the report queue.
routes: /sessions/new [protected, success sheet], /sessions/:sessionId [protected], /moderation [moderator, super_admin]
---

# Pollution photos

## Overview

- `shared/lib/imageCompression.ts`: JPEG / PNG / WebP up to 5 MB -> `createImageBitmap` -> canvas resized to
  at most 1280 px on the longest side -> WebP 0.72, or JPEG 0.75 when the browser cannot encode WebP. The
  canvas re-encode drops EXIF (GPS). Results above 300 kB are refused before upload (`PhotoInputError`).
- `SessionPhotos` (sessions feature): lazy thumbnails (`<img loading="lazy">` on `/api/v1/photos/{id}`, cookie
  auth, same origin), "Add a photo" (a real file input with a label styled as a button), progress text,
  remove buttons, the 3-photo limit, and messages for bad files and API errors (`PAYLOAD_TOO_LARGE`,
  `PHOTO_STORAGE_FULL`, `CONFLICT`).
- Shown in the logger's success sheet (add photos right after saving) and on the session detail page.
- `/moderation`: pollution reports show their photo thumbnails, each opening the full image.

## Code map

| Part | Files |
|---|---|
| Compression | `src/shared/lib/imageCompression.ts` (+ test with a mocked canvas) |
| API / hooks | `sessionsApi.photos / uploadPhoto / deletePhoto`, `src/features/sessions/hooks/useSessionPhotos.ts` |
| Component | `src/features/sessions/components/SessionPhotos/` |
| Pages | `LogSessionPage` (success sheet), `SessionDetailPage`, `ModerationPage` (thumbnails) |
| i18n | `sessions.json` (`photos.*`), `moderation.json` (`reports.photo`), `common.json` (`errors.PAYLOAD_TOO_LARGE`, `errors.PHOTO_STORAGE_FULL`) |

## Testing

`imageCompression.test.ts` (resize, WebP, JPEG fallback, refusals) and `SessionPhotos.test.tsx` (upload with the
compressed blob, remove, limit, error messages) with `src/test/handlers/photoHandlers.ts`.
