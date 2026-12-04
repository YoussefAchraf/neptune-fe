---
feature: assistant
title: In-app assistant
status: in-progress
since: unreleased
task: 020
summary: Floating "Ask Neptune" bubble on every screen that opens a chat about spots, forecasts and the user's own sessions.
routes: every route (floating launcher, shown only when GET /v1/assistant reports enabled)
---

# In-app assistant

## Overview

A floating bubble (bottom right; above the bottom navigation on phones when signed in, above the map
attribution on `/map`) opens a modal chat panel. The welcome card offers suggested questions (different for
guests and signed-in users). Answers are typed out, can contain bullet lists, **bold** and links to app pages,
and end with chips that open the spots they mention. The backend (et-be `docs/features/assistant.md`) only
answers about Neptune and reads the user's own sessions only when signed in.

## Screens & states

| Screen | States designed | Notes |
|---|---|---|
| Launcher | hidden (assistant off), idle (pulse ring on first view) | label "Ask Neptune" from tablet, icon only on phones |
| Panel | welcome + suggestions, conversation, thinking (three dots), typing (caret), error + retry, new conversation | full screen on phones, docked 420 px window from tablet; native `<dialog>` (focus trap, Esc) |

## API usage

- `GET /v1/assistant` - `{ enabled }`, cached 10 min (`assistantQueries.status`).
- `POST /v1/assistant/chat` - the conversation (last 12 successful turns, starting with a user turn) + the UI
  language; answer `{ reply, links, refused, signedIn }`. `ASSISTANT_UNAVAILABLE` and network errors show an
  inline error with a retry.

## Privacy

The conversation lives in memory only (no storage); closing the tab forgets it. The composer reminds users not
to share health details.

## Code map

| Part | Files |
|---|---|
| API | `src/features/assistant/api/` (`assistantApi.ts`, `assistantQueries.ts`) |
| Conversation | `src/features/assistant/hooks/useAssistantChat.ts` |
| Components | `src/features/assistant/components/AssistantLauncher/`, `AssistantMessage/` |
| Text | `src/shared/i18n/locales/{en,fr}/assistant.json` |
| Mount | `src/routes/router.tsx` (inside ServerGate, on every route) |
| Tests | `AssistantLauncher.test.tsx`, MSW `src/test/handlers/assistantHandlers.ts` |
