# Mia Makes

A kitchen site for Mia's recipes and the people she shares them with, built on
WebEngine. Accounts are real: people sign in, share recipes, and leave the
memories behind them. The aim is a working site by Christmas 2026.

The original prototype (Create React App, Express, MongoDB) and the first
phone-first build are in git history at `8db7cbf5`. The current build starts
from the same design source in `design/`.

## Layout

- `front/` — Sig.js pages and Juice styling (`@citrusworx/sigjs`, `@citrusworx/juiceui`)
- `back/` — Seltzer HTTP API and Nectarine Postgres (`@citrusworx/seltzer`, `@citrusworx/nectarine`)
- `shared/` — the recipe, account, and memory contract used by every client
- `design/` — the theme source, fonts, and the generated-theme drift checks
- `mobile/` — Expo SDK 58 / React Native client (Expo Router, bearer sessions)

The web client is rebuilt for the desktop first: a Home link, a Recipes tab,
account pages, recipe CRUD, and the memory thread. The mobile client
(Expo / React Native) is the next workspace after that.

## Web client

- `/` — public landing page with the shelves.
- `/recipes` — the shared recipe box plus your private drafts, with shelf filters.
- `/recipes/category/:category` — one shelf.
- `/recipes/:slug` — the recipe, its ingredients, steps, and memories.
- `/recipes/new`, `/recipes/:slug/edit` — the form with a live preview and photo
  picker; only the owner can edit.
- `/login`, `/register` — cookie sessions, no token in browser JavaScript.

The header uses the brand as the Home link and **Recipes** as the primary tab.
Below 768px the header nav gives way to a two-item bottom bar (Home, Recipes).
The layout is desktop-first: a 1280px container, an auto-fit card grid, a
two-column recipe detail at 1024px, and a sticky live preview on the form.
Lighthouse on the recipe list currently reports 100 for accessibility, best
practices, and SEO. Print styles hide the chrome and the memory thread.

The theme is shared with the mobile client through `design/miamakes.theme.yaml`.
Small coral text and solid coral buttons use WCAG AA variants (`#b93a3a` on
white, `#cf4141` behind white) while the softer `#e15e5e` stays on decorative
surfaces.

## Mobile client

`mobile/` is an Expo SDK 58 app (React Native 0.88, React 19.3) using Expo
Router. The tabs are **Home** and **Recipes**; recipe detail, create, and edit
are stack screens with a themed header.

- Auth uses bearer tokens. The API includes the token in the login response when
  the request sends `X-Client: mobile`; the app stores it in `expo-secure-store`
  (the web preview falls back to `localStorage`).
- Photos come from the library, are edited to 4:3, resized to 1600px, and
  uploaded as JPEG.
- The theme bridge is generated: `design/miamakes.theme.yaml` produces the web
  CSS and `mobile/src/theme/generated.ts`. Run
  `yarn workspace @citrusworx/miamakes-mobile theme:native`; `theme:native:check`
  catches drift.
- Playfair Display and Poppins come from `design/fonts`, so the native type
  matches the web.
- Banner art is generated from the same CSS gradient strings as structured
  layers (`bannerArt`) and rendered with `expo-linear-gradient` plus the original
  radial blobs. No bitmap banner assets are checked in.
- Spacing and radii are explicit layout tokens in `mobile/src/theme/index.ts`.

```bash
yarn workspace @citrusworx/miamakes-mobile typecheck
yarn workspace @citrusworx/miamakes-mobile theme:native:check
yarn workspace @citrusworx/miamakes-mobile export:android
cd apps/miamakes/mobile && npx expo-doctor
```

The Android bundle exports cleanly and `expo-doctor` passes 20/20. A device or
emulator pass is still the next step; this environment has no simulator. Expo's
dev-mode web HMR currently hits a monorepo `pretty-format` interop bug, so use
`npx expo export --platform web` for a web preview instead of `expo start --web`.

## Photos

Recipe photos are uploaded, not just linked.

- `POST /api/media` takes base64 JSON (`{ data }`), requires a session, and
  accepts JPEG, PNG, or WebP up to 5 MB decoded. The server sniffs the magic
  bytes; the client filename and MIME type are not trusted.
- The local store writes to `MEDIA_DIR` (default `back/media`); the container
  stack uses `MEDIA_DRIVER=s3` with MinIO. Both serve `/media/<uuid>.<ext>` with
  immutable caching.
- The web form resizes to 1600px and encodes JPEG at 0.82 before upload. The
  Expo form picks from the library, edits to 4:3, resizes to 1600px, and uploads
  the same way.
- `photo_url` accepts `/media/...` or an absolute http(s) URL. Removing a photo
  clears the recipe field; the old file is left in the store.
- The media URL is a public capability URL: the random name is unguessable, but
  anyone with the link can read the image. A recipe-scoped authenticated media
  route is the stricter follow-up.
- `MediaStore` in `back/src/media/` is the seam: local disk, S3/MinIO, and an
  in-memory adapter for tests.

## Local dev

From the WebEngine repo root, after `yarn install`:

```bash
# API on http://localhost:3010
yarn workspace @citrusworx/miamakes-back dev

# Site on http://localhost:5174 (proxies /api to the API)
yarn workspace @citrusworx/miamakes dev

# Mobile client (Expo)
yarn workspace @citrusworx/miamakes-mobile start
```

For a device or emulator, copy `mobile/.env.example` to `mobile/.env` and set
`EXPO_PUBLIC_API_URL` to the API address that device can reach (`10.0.2.2` for
the Android emulator, or the machine's LAN IP for a phone).

With no `PG_*` variables set, the API runs an in-process store and seeds a demo
account:

| Email | Password |
| --- | --- |
| `mia@example.com` | `miamakes-demo` |

The in-process store keeps accounts, sessions, recipes, and memories for the
life of the process. Restarting the API resets it. The demo account is never
seeded in production unless `SEED_DEMO=1`.

## Environment

Copy `back/.env.example` to `back/.env` when you want Postgres. Nectarine reads
the key names from `back/nectarine.config.yaml`:

| Variable | Purpose |
| --- | --- |
| `PG_USER` | Postgres user |
| `PG_PASS` | Postgres password |
| `PG_HOST` | Postgres host |
| `PG_PORT` | Postgres port |
| `PG_DB` | Database name |
| `PG_SSL` | Set to `1` when Postgres requires TLS (managed providers); leave unset for the local Docker database |
| `PORT` | API port, default `3010` |
| `CORS_ORIGIN` | Exact browser origin when the site is not using the Vite proxy |
| `REQUIRE_DATABASE` | Set to `1` to refuse the in-process store |
| `ALLOW_SEED_FALLBACK` | Set to `1` to allow the in-process store when `NODE_ENV=production` |
| `SEED_DEMO` | Set to `1` to seed the demo account in production |
| `INVITE_CODE` | Registration code; required in production |
| `COOKIE_SECURE` | Set to `0` to drop `Secure` in production, or `1` to force it |
| `MEDIA_DIR` | Uploaded photo directory for the local store, default `back/media` |
| `MEDIA_DRIVER` | `local` (default) or `s3` |
| `S3_ENDPOINT` | MinIO/S3 endpoint when `MEDIA_DRIVER=s3` |
| `S3_REGION` | S3 region, default `us-east-1` |
| `S3_BUCKET` | Media bucket |
| `S3_ACCESS_KEY` | S3 access key |
| `S3_SECRET_KEY` | S3 secret key |
| `S3_FORCE_PATH_STYLE` | `true` for MinIO (default), `false` for virtual-host S3 |
| `NECTARINE_CONFIG` | Optional path to the YAML config |
| `MIAMAKES_API_URL` | Optional Vite proxy target, default `http://localhost:3010` |
| `VITE_API_BASE` | Optional absolute API prefix for the browser. Leave empty when Vite proxies `/api`. |
| `EXPO_PUBLIC_API_URL` | Mobile API base, default `http://localhost:3010` |

All five `PG_*` values must be set together. A partial set fails boot. Production
(`NODE_ENV=production`) requires Postgres unless `ALLOW_SEED_FALLBACK=1`.

Example local database:

```bash
createdb miamakes
```

Then put the matching `PG_*` values in `back/.env`. `tsx` does not load `.env`
by itself; export the variables or use your process manager before `dev` /
`migrate`.

## Migrations and seed

Schema lives in three files:

- `back/src/schemas/user/userSchema.yml` — users and sessions
- `back/src/schemas/recipe/recipeSchema.yml` — recipes
- `back/src/schemas/memory/memorySchema.yml` — memories

Nectarine compiles them to `CREATE TABLE` / indexes, ordered by foreign key.
There is no SQL in the app. On API boot the server connects, runs migrations,
and seeds the demo account when the store is empty.

To migrate without starting the server:

```bash
export PG_USER=miamakes PG_PASS=change-me-postgres PG_HOST=localhost PG_PORT=5432 PG_DB=miamakes
yarn workspace @citrusworx/miamakes-back migrate
```

Later renames, drops, and type changes go in `back/src/db/migrations/*.yml` as
Nectarine migration documents. The initial tables are the schema files, not a
hand-written SQL script. `password_hash`, `token_hash`, `ingredients`, `steps`,
and memory `body` are protected columns.

`category` is a short slug (`salads`, `entrees`, `appetizers`, and any later
shelf), not a closed enum, so a new shelf does not need a migration.
`visibility` is `shared` or `private`.

## Sharing model

- Every signed-in account sees all `shared` recipes plus its own `private` drafts.
- Only the owner may edit or delete a recipe.
- Anyone who can see a recipe may add a memory to it. Only the memory's author
  may edit or delete it.
- Explicit per-person sharing (a share list) is not built yet; sharing is
  app-wide among signed-in people, with private drafts for work in progress.
- Friends and direct messages are not built. The social feature is the memory
  thread on a recipe, not an inbox.

## Accounts

- `POST /api/auth/register` creates an account and signs it in.
- Production requires `INVITE_CODE`; registration is invite-only and the server
  refuses to boot without it. In development an unset code leaves registration
  open for testing.
- `POST /api/auth/login` and `POST /api/auth/logout`.
- `GET /api/auth/me` returns the current account.
- Passwords are hashed with Node's `scrypt`; plaintext is never stored.
- Sessions are opaque 256-bit tokens. Only the SHA-256 hash is stored.
- Web uses an `HttpOnly`, `SameSite=Lax` `mm_session` cookie. Mobile sends
  `Authorization: Bearer <token>`; the login response includes the token only
  when the request sends `X-Client: mobile`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service and store status |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Clear the session |
| GET | `/api/auth/me` | Current account |
| GET | `/api/recipes` | Shared shelf plus own drafts |
| GET | `/api/recipes/slug/:slug` | Recipe by slug |
| GET | `/api/recipes/:id` | Recipe by id |
| GET | `/api/recipes/category/:category` | Recipes on one shelf |
| POST | `/api/recipes` | Create a recipe |
| PUT | `/api/recipes/:id` | Replace a recipe (owner) |
| DELETE | `/api/recipes/:id` | Delete a recipe (owner) |
| GET | `/api/recipes/:recipeId/memories` | Memories for a recipe |
| POST | `/api/recipes/:recipeId/memories` | Add a memory |
| PUT | `/api/memories/:id` | Edit a memory (author) |
| DELETE | `/api/memories/:id` | Delete a memory (author) |
| GET | `/api/users/:id` | Public profile (no email) |
| POST | `/api/media` | Upload a recipe photo (auth) |
| GET | `/media/:name` | Serve an uploaded photo |

`name` is required. Ingredients and steps are JSON arrays of strings, stored as
JSONB. Times are whole minutes. `category` defaults to `entrees`. `visibility`
defaults to `shared`. `before_you_begin` is the note above the steps.
`photo_url` accepts an uploaded `/media/...` path or an absolute http(s) URL.

## Checks

```bash
yarn workspace @citrusworx/miamakes-shared test
yarn workspace @citrusworx/miamakes-shared typecheck
yarn workspace @citrusworx/miamakes-back test
yarn workspace @citrusworx/miamakes-back typecheck
yarn workspace @citrusworx/miamakes-back build
yarn workspace @citrusworx/miamakes typecheck
yarn workspace @citrusworx/miamakes build
yarn workspace @citrusworx/miamakes theme:check
yarn workspace @citrusworx/miamakes-mobile typecheck
yarn workspace @citrusworx/miamakes-mobile theme:native:check
```

## Deployment

`docker/` is the WebEngine container stack: Traefik, nginx front, the Seltzer
API, Postgres, MinIO, a one-shot bucket init, and a scheduled `pg_dump` + media
mirror.

- One host: `/` to the front, `/api` and `/media` to the API. Same origin, so
  cookies stay first-party and CORS stays off.
- Production requires `INVITE_CODE`; the demo account is not seeded.
- Migrations run on API boot; run one API replica.
- `MEDIA_DRIVER=s3`; MinIO holds the photos. Backups mirror the bucket and dump
  Postgres into `docker/backups`.
- The Expo app is built separately with `EXPO_PUBLIC_API_URL=https://<host>`.

See [docker/README.md](docker/README.md) for the runbook.

## Seams left for later

- Explicit share lists — app-wide sharing is the current model
- Friends and direct messages — not modeled; the app is a shared recipe box, not a social inbox
- Cookbooks — no `cookbook_id` until that table exists
- Decorative things (gardening, crafts) — named in the home hero, not a resource yet
- Stories / posts — memories cover the recipe stories; a separate feed is later
- Password reset and email verification — accounts exist, recovery does not

## Roadmap to Christmas 2026

1. **Done** — accounts, sharing, memories, the desktop web client, the Expo client, photo uploads, and the invite gate.
2. **Device pass** — verified on iPhone; Android still to try.
3. **Deploy** — point DNS at the `docker/` stack, set `INVITE_CODE`, and let Traefik issue the certificate.
4. **Friends and messages** — a friend graph and direct messages if the kitchen needs an inbox.
5. **Cookbooks** — real groupings of recipes.
6. **Decorative things** — gardening and crafts as their own resource.
7. **Polish** — search, a print-friendly recipe page, empty states.
8. **Hosting polish** — monitoring, off-host backup copies, Android pass.
9. **Mia's recipes** — real dishes and her words, replacing the samples.
10. **Freeze** — no new features the week of Christmas.
