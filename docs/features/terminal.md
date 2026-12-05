---
feature: terminal
title: Terminal version (curl)
status: released
since: 0.5.0
task: 028
summary: The same site URLs answer curl with Neptune as text (served by the backend), while browsers keep the web app; a pollution report sent from the terminal shows on the map and the spot page.
routes: / [public], /spots [public], /spots/:spot [public], /signals [public], /help [public], /wave [public]
---

# Terminal version (curl)

## Overview

`curl -sL <site>` gets Neptune as text on 80 columns (UTF-8, ANSI colors), never HTML; a browser at the same
URL gets the web app. The text screens are built by the backend (et-be `docs/features/terminal.md`,
`contracts/openapi/terminal.yaml`); this repository only routes the request. Nothing changes in the React
app: an anonymous report sent with `curl -d "type=debris" <site>/spots/<spot>/report` is part of the spot
water-quality signal, so the map warning dot and the spot page "Water quality signal" card show it
(task 021 screens).

## How it works

- **Client detection**, the same rule in two places (keep them identical):
  - production: `docker/nginx/default.conf.template` - `map` `$neptune_terminal`; in `location /`, a terminal
    client is sent to `location @terminal`, which proxies `/<path>?<query>` to
    `${BACKEND_UPSTREAM}/v1/terminal/<path>?<query>` (no buffering, so `/wave` streams; `X-Forwarded-Host` =
    the site host with its port, used in the example commands on the screens);
  - development and `vite preview`: `vite.config.ts` - `isTerminalClient()` and the `^/(?!api/|socket\.io/)`
    proxy entry, whose `bypass` hands every browser request back to Vite.
- A terminal client: User-Agent containing curl, wget, HTTPie, xh or PowerShell, or no User-Agent, **and** an
  Accept header without `text/html`. Browsers always accept text/html; `curl -H "Accept: text/html"` gets the
  HTML page.
- `/api`, `/socket.io`, `/assets` and `/healthz` are never affected. HTML answers carry
  `Vary: Accept, User-Agent` so a cache never mixes the two versions.

## Code map

| Concern | Files |
|---|---|
| Production routing | `docker/nginx/default.conf.template` |
| Dev / preview routing | `vite.config.ts` |

## Testing

- By hand, dev: `curl -sL http://localhost:3000`, `curl -sL http://localhost:3000/spots`,
  `curl -sL -d "type=debris" http://localhost:3000/spots/1/report`, then open the map in a browser.
- Production image: `docker compose up` then the same commands on the frontend port; a browser on the same
  URL must still get the web app.
- The screens themselves are tested in et-be (unit, e2e, integration).
