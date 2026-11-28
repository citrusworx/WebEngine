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
- `/recipes/new`, `/recipes/:slug/edit` — the form with a live preview; only the
  owner can edit.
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
| `PORT` | API port, default `3010` |
| `CORS_ORIGIN` | Exact browser origin when the site is not using the Vite proxy |
| `REQUIRE_DATABASE` | Set to `1` to refuse the in-process store |
| `ALLOW_SEED_FALLBACK` | Set to `1` to allow the in-process store when `NODE_ENV=production` |
| `SEED_DEMO` | Set to `1` to seed the demo account in production |
| `COOKIE_SECURE` | Set to `0` to drop `Secure` in production, or `1` to force it |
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

## Accounts

- `POST /api/auth/register` creates an account and signs it in.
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

`name` is required. Ingredients and steps are JSON arrays of strings, stored as
JSONB. Times are whole minutes. `category` defaults to `entrees`. `visibility`
defaults to `shared`. `before_you_begin` is the note above the steps.
`photo_url` is an optional seam for uploads.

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

## Seams left for later

- `photo_url` — uploads, not a file pipeline
- Explicit share lists — app-wide sharing is the current model
- Cookbooks — no `cookbook_id` until that table exists
- Decorative things (gardening, crafts) — named in the home hero, not a resource yet
- Stories / posts — memories cover the recipe stories; a separate feed is later
- Password reset and email verification — accounts exist, recovery does not

## Roadmap to Christmas 2026

1. **Done** — accounts, sharing, memories, the desktop web client, and the Expo client.
2. **Mobile pass** — run the Android/iOS build on a device or emulator.
3. **Photos** — upload into `photo_url`.
4. **Cookbooks** — real groupings of recipes.
5. **Decorative things** — gardening and crafts as their own resource.
6. **Polish** — search, a print-friendly recipe page, empty states.
7. **Deploy** — hosting, domain, and backups.
8. **Mia's recipes** — real dishes and her words, replacing the samples.
9. **Freeze** — no new features the week of Christmas.
