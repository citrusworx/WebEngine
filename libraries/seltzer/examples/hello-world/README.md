# Golden path: a fresh Seltzer consumer

This folder is what an outside developer copies. `server.mjs` imports only the
published package root and Node built-ins — no monorepo paths, no bundler, no
database, no WebEngine. The `.mjs` extension enables `import` without a
compiler or a `"type": "module"` setting.

## Run it

```bash
mkdir hello-seltzer && cd hello-seltzer
npm init -y
npm install @citrusworx/seltzer@0.13.0
# copy server.mjs into this folder
node server.mjs
```

In another shell:

```bash
curl http://127.0.0.1:3000/         # [{"message":"Hello World!"}]
curl http://127.0.0.1:3000/health  # {"ok":true}
```

`listen(3000)` binds `127.0.0.1` by default. Set `PORT` to use another port,
or pass `host: "0.0.0.0"` in the `listen` options to accept other machines.

## What it proves

- `Seltzer.init()` / `.route()` / `.listen()` resolve from the package root.
- Handlers return `ResponseData` (`{ body }`); the runtime writes the response.
- Parametric routes, JSON parsing, the named pipeline, and the outbound client
  come along with the same import.

More: [Seltzer README](../../README.md) ·
[Getting started](../../../../docs/seltzer/seltzer-getting-started.md) ·
[Release checklist](../../../../docs/seltzer/seltzer-release-checklist.md).

> **Note (0.13.0):** the published tarball removes the deprecated
> `handler(config)` alias and requires Node 24+. Store options with
> `app.adapter(config)`; `app.handler()` (no arguments) is the request listener.
> See the [migration note](../../CHANGELOG.md).
