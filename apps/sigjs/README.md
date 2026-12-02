# Sig.js site

The documentation and demo site for `@citrusworx/sigjs`.

| Layer | Library |
| --- | --- |
| Markup and theme | Juice (`@citrusworx/juiceui`) |
| Reactivity and routing | Sig.js (`@citrusworx/sigjs`) |
| HTTP | Seltzer (`@citrusworx/seltzer`) |
| Data contracts and SQL | Nectarine (`@citrusworx/nectarine`) |

## Layout

```text
apps/sigjs/
  design/sigjs.theme.yaml   Juice theme source
  front/                    Vite + Sig.js site
  back/                     Seltzer API and Nectarine resource
```

## Run

```bash
yarn workspace @citrusworx/sigjs-site dev
yarn workspace @citrusworx/sigjs-site-back dev
```

The front end runs on `http://localhost:5177` and proxies `/api` to the
Seltzer process on `http://localhost:3011`.

The front end is a client-routed SPA. A production host must rewrite unknown
paths to `index.html`; `SigRouter` owns `/`, `/learn/*`, `/examples`,
`/reference`, and the `"*"` fallback.

## Theme

The app-owned theme is generated from `design/sigjs.theme.yaml`:

```bash
yarn workspace @citrusworx/sigjs-site theme
```

That writes `front/src/generated/sigjs-theme.css` and `.yaml`.

## API

`GET /api/health` reports the Seltzer process, Nectarine resource, and store
kind. `GET /api/examples` and `GET /api/examples/:slug` read the `example`
resource.

With no `PG_*` environment variables the API serves the seed examples from an
in-process store. Set all five `PG_*` variables to use the Nectarine Postgres
adapter. Partial credentials fail boot. Production requires a database unless
`ALLOW_SEED_FALLBACK=1` is explicit.

## Styling

The front end has no custom stylesheet, no `class` attributes, and no class
selectors. Layout, spacing, surfaces, controls, and identity come from Juice
attributes and the generated Sig.js theme. The only CSS loaded is
`@citrusworx/juiceui/styles` and the generated `sigjs-theme.css`.
