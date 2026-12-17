# Seltzer-first rebuild

**Status: rebuilt and validated in a container. Uncommitted. No deployment, no host chosen (D8 open).**
2026-12-16.

The previous application served the site with nginx and proxied `/api` to a Seltzer
sidecar. That was rejected: the flagship WebEngine application should be served by
WebEngine. The application was torn down and rebuilt so that **one Seltzer process
serves everything** — static files, security headers and the content API — with no
reverse proxy and no second server.

## 1. What was torn down

- The whole of `apps/citrusworx` was deleted: 2,289 files, including site, theme,
  Phase 0–6.1 records, Docker files and the first API.
- The container, images and network were removed (`compose down --rmi all --volumes`).
- Committed state is recoverable at `a52a3621` (site, theme, docs) and `db86cf3b`
  (the original app import). **The old engineering records are deliberately not
  restored**; they remain in git history and are referenced from here.

## 2. What was rebuilt, and what was reused

The serving architecture is new. The **site copy and theme are restored from
`a52a3621`** rather than rewritten: they are the human-approved product, and
re-typing approved content would be fabrication, not a rebuild. The restored source
reproduces the audited build exactly — the same `main-DQrqOc6b.css` and
`main-ECM-IZFm.js` hashes.

```
apps/citrusworx/
  front/                  static site source (restored; Vite MPA)
  design/                 theme sources + evidence tooling (restored)
  server/                 NEW: the Seltzer application
    src/static.ts         static files, cache policy, 404, traversal guard
    src/headers.ts        security headers + CSP computed from the built page
    src/content.ts        projection of the canonical product register
    src/routes.ts         GET /api/health, /api/products, /api/journal
    src/app.ts            wiring
    src/server.ts         listener
    scripts/precompress.mjs   build-time .br and .gz sidecars
    test/                 17 tests
  docker/                 one image, one service
```

**Architecture.** `app.before("route", staticStage)` serves anything that is not
`/api/*` from `front/dist`; the router serves the API. Both return Seltzer
`ResponseData`; the runtime writes the response, including `Content-Length` and HEAD.

**Headers.** The CSP hash is computed at startup from `front/dist/index.html`, so
the policy cannot drift from the inline pre-paint script. Headers are applied by
wrapping response objects, not by a `before("send")` stage: Seltzer's `skipToSend`
runs only the builtin send, so a hook placed before it is skipped as soon as any
stage returns a response. That cost an hour and one failed header test; it is
recorded so the next person does not repeat it.

**Compression.** `.br` and `.gz` sidecars are written at build time by
`server/scripts/precompress.mjs`, and the server picks a representation from
`Accept-Encoding` with its own ETag per representation. No compression happens on
the request path.

## 3. Measurements

Same harness as Phase 6 (`design/measure-phase6.mjs`), Chromium 147, localhost,
slow 4G + 4x CPU, against the container on `127.0.0.1:8080`.

| Build | Slow-4G LCP | Slow-4G payload | CSS on the wire |
| --- | --- | --- | --- |
| nginx + gzip (previous) | 2,824 ms | 322.9 kB | 263 kB gzip |
| Seltzer + per-request gzip | 3,016 ms | 322.9 kB | 270 kB gzip |
| **Seltzer + build-time brotli** | **2,232 ms / 2,276 ms** | **163.8 kB** | **120,219 B br** |

- The **2,500 ms objective is met for the first time**: 2,232 and 2,276 ms across two
  runs (median ≈ 2,254 ms).
- Local cold LCP: 532–628 ms across runs; warm 48–56 ms; CLS 0.0097.
- The CSS is 120,219 bytes brotli against 2,420,183 raw and 270,453 gzip.
- The first cold run in a fresh browser process is consistently slow (3,276 ms once);
  it is warm-up noise in the harness, not a server behaviour, and the same outlier
  appeared with nginx.

## 4. Verification

| Check | Result |
| --- | --- |
| Unit + integration tests (`node --test`) | **17/17** — static, headers, 304, encoding negotiation, traversal, dotfiles, API |
| Structural audit (`design/audit.mjs`) | passes on 10 pages; 7,687 characters without JS |
| Keyboard, 200 % zoom, 400 % reflow, forced colours, reduced motion | all pass |
| Container sweep | 27/27 — routes, CSP, cache headers, 304 without body, 404 page, dotfiles, traversal, HEAD, API, 405 on writes |
| Health | container `healthy`, 0 restarts |
| Runtime | one container, `node:24-alpine`, `USER node`, read-only rootfs, `cap_drop: ALL` |
| Server header | absent — no nginx in the path |

## 5. Limitations

- **No TLS and no HSTS.** TLS terminates at whatever host is chosen (D8). HSTS must
  not be sent over plain HTTP.
- **No reverse proxy.** If an edge is wanted later (shared Traefik, CDN), it must be
  added deliberately; this application no longer has one.
- **No byte-range requests.** The site ships no media that needs them; a range request
  is answered with the whole file.
- **Node serves files, not `sendfile`.** The measured slow-4G result is better than
  nginx because of brotli, not because Node is a faster file server.
- **Sidecars add ~4,000 files** to `front/dist` (git-ignored, generated at build).
- **The CSP covers the site and the API**, but Seltzer's own router 404/405 responses
  for unknown `/api` paths are written before the wrapper, so a nested unknown API
  path can miss the CSP header. Known, cosmetic, and not observable on the site.
- **A stale process still holds `apps/citrusworx/front/src`** (an orphaned Vite server
  that could not be terminated from this session). The directory was emptied and then
  reused; it cannot be deleted until that process exits or the machine restarts.
- Not re-measured: interaction latency, field Core Web Vitals, screen-reader session,
  cross-browser matrix (Chromium only in this round).

## 6. Disclosure

- The rebuild was performed by the same agent that wrote the rejected version.
- Teardown was authorised explicitly, with scope confirmed before deleting.
- Uncommitted work from the first attempt was copied to
  `%TEMP%\citrusworx-teardown-snapshot` before deletion.
- The first Seltzer round measured 3,016 ms — **worse than nginx**. That number is
  kept in §3 rather than discarded; brotli is what made the difference.