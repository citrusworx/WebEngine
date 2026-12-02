# Seltzer release checklist

Release gate for `@citrusworx/seltzer`, the small Node HTTP runtime. The
workspace-wide bar lives in [library-release-gates.md](../webengine/library-release-gates.md);
this page records Seltzer's own policy and the state of the current cut.

- **Published version:** **0.11.0** (2026-11-04, npm `latest`). Workspace `libraries/seltzer/package.json` is **0.11.0**.
- **Next release:** **0.12.0**, a pending `minor` changeset (`.changeset/seltzer-remove-handler-config.md`). `version-packages` has not run; the manifest is intentionally still 0.11.0.

## Shared bar

| Box | State | Evidence |
|---|---|---|
| Honest status label | met | [Status](./seltzer-status.md), [Roadmap](./seltzer-roadmap.md), and [API](./seltzer-api.md) describe the published 0.11.0 surface. Client, idempotency, and `adapter()` stay **Emerging**; a version bump does not promote them. The 0.12.0 breaking candidate is called out explicitly. |
| `exports` / README / `dist` agree | met | `package.json` exports `.` → `dist/index.js` / `dist/index.d.ts`; `prepack` runs `yarn build`. `docs-drift.test.ts` guards the README install pin, public names, and every current-version statement in the docs set. Committed `dist/` is rebuilt from `src/`. |
| Verify script green | met locally | `yarn verify:seltzer` (`typecheck` → `build` → `test`). `.github/workflows/seltzer-package.yml` runs `yarn install --immutable` + `verify` + `changeset status`; a green master run is still pending. |
| Changeset + changelog | met | `.changeset/seltzer-remove-handler-config.md`; `libraries/seltzer/CHANGELOG.md` `## Unreleased` with a 0.12.0 migration step. Released changelog entries are never rewritten. |
| Golden-path example | met | [examples/hello-world](../../libraries/seltzer/examples/hello-world/README.md): a fresh consumer installs the published tarball and runs `init().route().listen()`. |
| Semver policy written | met | Below. |

## Semver policy (0.x)

Seltzer is pre-1.0. The rule is the repo-wide 0.x convention, also recorded for
Sig in [library-release-gates.md](../webengine/library-release-gates.md#2--sig--citrusworxsigjs):

- **Breaking change to a documented stable export → `minor`** (e.g. 0.11.0 → 0.12.0). Removing a deprecated API is breaking even when a removal window was announced.
- **A new public API or an additive feature → `minor`** (e.g. the 0.11.0 `idempotency` stage).
- **A bug fix, or a docs/tooling-only change → `patch`**.
- Under `^0.11.0`, npm installs `>=0.11.0 <0.12.0`, so **0.12.0 is not picked up automatically**. Consumers that need the breaking release must bump the range explicitly and follow the migration note.
- Every change ships through a **changeset**; never hand-edit `package.json` `version`. `version-packages` bumps the manifest and dependent ranges, `release-packages` publishes. Both are explicit, authorized steps.

## 0.12.0 breaking change and migration

- **Removed:** the deprecated `app.handler(config)` alias of `adapter(config)`. Its documented removal window ("next minor after 0.10.0" = 0.11.0) was missed — 0.11.0 shipped with the alias intact — so the removal lands in 0.12.0.
- `app.handler()` now takes no arguments and returns the Node `(req, res) => void` request listener. A config argument is a type error and is not stored on `ctx.options`.
- **Migrate:** replace `app.handler({ adapter, options })` with `app.adapter({ adapter, options })`. No-arg `app.handler()` and `app.adapter(config)` are unchanged; `handleRequest` stays private.
- See [CHANGELOG.md `## Unreleased`](../../libraries/seltzer/CHANGELOG.md) and the [Seltzer README](../../libraries/seltzer/README.md#bring-your-own-server).

## Verify before cutting

```bash
yarn install --immutable
yarn verify:seltzer
yarn changeset status
```

Then, only with explicit authorization: `yarn version-packages` followed by
`yarn release-packages`. Do not publish from a local run.
