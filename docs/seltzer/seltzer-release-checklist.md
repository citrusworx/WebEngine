# Seltzer release checklist

Release gate for `@citrusworx/seltzer`, the small Node HTTP runtime. The
workspace-wide bar lives in [library-release-gates.md](../webengine/library-release-gates.md);
this page records Seltzer's own policy and the state of the current cut.

- **Published version:** **0.12.1** (npm `latest`, published 2026-12-04, `gitHead` `96a387bc`). It is a docs-only patch over 0.12.0: the published tarball keeps the deprecated `handler(config)` alias and declares `engines.node >=18`. `libraries/seltzer/package.json` is **0.12.0** — the workspace manifest is behind the published patch and carries unpublished hardening changes.
- **Source version:** **0.12.0** — two pending minor Seltzer changesets target the next cut (`0.13.0`). Source and published versions do not match; see [Published 0.12.x reconciliation](#published-012x-reconciliation-2026-12-25).

For the unpublished v1 hardening candidate, see [v1 readiness](./seltzer-v1-readiness.md). Its open gates are separate from the published 0.12.x evidence and source-tree release evidence below.

## Published 0.12.x reconciliation (2026-12-25)

Verified against npm on 2026-12-25:

- `@citrusworx/seltzer@0.12.0` was published 2026-12-03T15:48:31.719Z. Its tarball CHANGELOG says "Version bump only; no functional changes. `handler(config)` remains a deprecated alias of `adapter(config)`; removal is deferred to a later minor."
- `@citrusworx/seltzer@0.12.1` was published 2026-12-04T01:29:08.096Z (`gitHead` `96a387bc`, not present in this checkout's history). It is a docs-only patch; the tarball keeps `handler(config)` in `dist/core/seltzer.d.ts` and declares `engines.node >=18`.

The workspace tree differs from both published tarballs:

- `libraries/seltzer/package.json` is `0.12.0`; the source removes `handler(config)`, requires Node `>=24`, and includes the unpublished hardening changes in `.changeset/seltzer-v1-*.md`. The next version cut (`0.13.0`) is not approved or performed.
- Repository `CHANGELOG.md` `## 0.12.0` describes the source-tree alias removal, but the published `0.12.0` and `0.12.1` tarballs did not remove it. Treat published docs as accurate for published consumers and source docs as accurate for this tree until `0.13.0` is cut and published.
- The exact history of npm `gitHead` `96a387bc` is unverified in this checkout. Whether to record the deferred removal in a changeset/changelog note or publish `0.13.0` first is a maintainer decision.

## Shared bar

| Box | State | Evidence |
|---|---|---|
| Honest status label | met | [Status](./seltzer-status.md), [Roadmap](./seltzer-roadmap.md), and [API](./seltzer-api.md) describe the source tree and mark the published 0.12.1 divergence. Client, idempotency, and `adapter()` stay **Emerging**; a version bump does not promote them. The alias removal and Node 24+ floor are source-tree changes pending `0.13.0`; published 0.12.1 still carries the alias and declares `engines.node >=18`. |
| `exports` / README / `dist` agree | met | `package.json` exports `.` → `dist/index.js` / `dist/index.d.ts`; `prepack` runs `yarn build`. `docs-drift.test.ts` guards the README install pin, public names, and every current-version statement in the docs set. Committed `dist/` is rebuilt from `src/`. |
| Verify script green | met locally and in hosted CI | `yarn verify:seltzer` (`typecheck` → `build` → `test` → `pack:check`). `.github/workflows/seltzer-package.yml` runs `yarn install --immutable` + `verify` + `changeset status`; run 51851826018 on merge commit `2fad9283` passed `verify (24)` and `verify (26)`. |
| Changeset + changelog | met | `libraries/seltzer/CHANGELOG.md` has `## Unreleased` (pending 0.13.0 hardening) and `## 0.12.0` (source-tree alias removal and migration). The published 0.12.1 tarball carries a docs-only changelog entry that defers alias removal. Released changelog entries are kept as published; the stray `changeset overdue` placeholder was removed from source as a one-time cleanup. |
| Golden-path example | met | [examples/hello-world](../../libraries/seltzer/examples/hello-world/README.md): a fresh consumer installs the published tarball and runs `init().route().listen()`. |
| Semver policy written | met | Below. |
| License and package metadata | met | `libraries/seltzer/LICENSE` is MIT and `package.json` declares `"license": "MIT"`. `npm pack --dry-run` includes the license file. |

## Semver policy (0.x)

Seltzer is pre-1.0. The rule is the repo-wide 0.x convention, also recorded for
Sig in [library-release-gates.md](../webengine/library-release-gates.md#2--sig--citrusworxsigjs):

- **Breaking change to a documented stable export → `minor`** (e.g. 0.11.0 → 0.12.0). Removing a deprecated API is breaking even when a removal window was announced.
- **A new public API or an additive feature → `minor`** (e.g. the 0.11.0 `idempotency` stage).
- **A bug fix, or a docs/tooling-only change → `patch`**.
- Under `^0.11.0`, npm installs `>=0.11.0 <0.12.0`, so **0.12.0 is not picked up automatically**. Consumers that need the breaking release must bump the range explicitly and follow the migration note.
- Every change ships through a **changeset**; never hand-edit `package.json` `version`. `version-packages` bumps the manifest and dependent ranges, `release-packages` publishes. Both are explicit, authorized steps.

## Alias removal and migration (source tree; pending 0.13.0)

- **Removed in the source tree (pending `0.13.0`):** the deprecated `app.handler(config)` alias of `adapter(config)`. Its documented removal window ("next minor after 0.10.0" = 0.11.0) was missed — 0.11.0, 0.12.0, and published 0.12.1 shipped with the alias intact — so the removal lands in the next minor.
- **Published 0.12.1 status:** npm `latest` still carries `handler(config)` as a deprecated alias of `adapter(config)` and declares `engines.node >=18`. Migration to `app.adapter(config)` is safe on both published 0.12.1 and this source tree.
- `app.handler()` now takes no arguments and returns the Node `(req, res) => void` request listener. A config argument is a type error and is not stored on `ctx.options`.
- **Migrate:** replace `app.handler({ adapter, options })` with `app.adapter({ adapter, options })`. No-arg `app.handler()` and `app.adapter(config)` are unchanged; `handleRequest` stays private.
- See [CHANGELOG.md `## 0.12.0`](../../libraries/seltzer/CHANGELOG.md) and the [Seltzer README](../../libraries/seltzer/README.md#bring-your-own-server).

## Release-train hold (2026-12-25)

The approved `0.13.0` minor cannot be cut through the normal monorepo
`version-packages` path yet. `yarn changeset status` includes WebEngine and
KiwiPress patch bumps, and a trial cut generated WebEngine 0.3.1 and KiwiPress
0.5.1 while npm latest is 0.3.2 and 1.0.2. Workspace Nectarine is 0.9.0 while
npm latest is 0.8.0. The trial was reverted before publish; no version cut is
present. Reconcile those baselines, or approve a documented Seltzer-only release
exception, before cutting.

## Verify before cutting

```bash
yarn install --immutable
yarn verify:seltzer
yarn changeset status
```

`yarn verify:seltzer` runs `typecheck` → `build` → `test` → `pack:check`.
`pack:check` is `npm pack --dry-run --ignore-scripts`: it checks the publish
tarball (`dist/`, `README.md`, `CHANGELOG.md`, `package.json`) without
re-running `prepack`. The committed `dist/` must match `src/` — verify builds
it first, so a stale `dist/` fails the artifact check or the consumer tests.

### Version cut procedure

`version-packages` is **not** a Seltzer-only operation. It consumes every
pending changeset in `.changeset/` and bumps all affected packages and their
dependents. Inspect the plan first:

```bash
yarn changeset status --output=.release-plan.json
# read .release-plan.json, then delete it
```

The **2026-12-02 cut** consumed **four** changesets (one Seltzer `minor`, three
Juice `patch`) and produced **ten** releases: Seltzer 0.11.0 → 0.12.0,
`juiceui` 1.0.0 → 1.0.1, and eight dependent patch bumps.

`yarn release-packages` (`changeset publish`) could not complete: it failed at
the npm login step (the CLI also reported `E401 Unauthorized` for `npm whoami`).
`@citrusworx/seltzer@0.12.0` was therefore **published manually** and is live as
npm `latest`; the other nine cut versions were **not** published. Whether the
monorepo publish path is broadly unsupported is not verified from this
checkout — record the exact command and error if it recurs. Do not assume those
nine versions will appear via a retry; a broken login step means they never
reach the registry. Publishing them, or reverting their version bumps, is a
separate decision.

`docs-drift.test.ts` guards two version classes:

- **Source version** (`package.json`, 0.12.0): statements in `docs/seltzer/**`
  and `libraries/seltzer/README.md` that describe this tree. These must match
  the manifest.
- **Published version** (0.12.1): the `**Published version:**` line here, the
  "is the current publish" / "Release label" claims in the two WebEngine docs,
  and every standalone consumer install pin (`examples/todo-app/**`,
  `docs/webengine/todo-course/00-setup.md`,
  `docs/webengine/make-a-web-app.md`,
  `libraries/seltzer/examples/hello-world/README.md`). Those pins must point at
  a version that is really on npm, because
  `examples/todo-app/package-lock.json` carries a real integrity hash.

`PUBLISHED_VERSION` in `docs-drift.test.ts` is the single switch. Between a cut
and its publish or when a published patch lands ahead of the manifest (as with
0.12.1 versus source 0.12.0), it differs from the manifest; bump it in the same
commit as every consumer install pin, and regenerate
`examples/todo-app/package-lock.json` with `npm install --package-lock-only` so
the integrity is real. Never point the lockfile at an unpublished version.

`yarn changeset status` is **expected to be red** after a cut: `version-packages`
consumes every changeset and bumps the manifests, so Changesets reports "packages
changed but no changesets found". This is not a regression — do not add an empty
changeset to force it green. `.github/workflows/seltzer-package.yml` exempts
version-cut PRs by detecting the deleted `.changeset/*.md` files; the check still
applies to every normal source PR. `yarn verify:seltzer` and
`yarn install --immutable` remain the green gates.

Full procedure for the next cut:

1. Inspect `yarn changeset status --output=.release-plan.json`; check scope.
2. `yarn version-packages` (explicit authorization only).
3. Bump source-tree version statements to the new version; fold the
   `## Unreleased` migration note into the new `## <version>` section.
4. Re-run `yarn verify:seltzer` and `yarn install --immutable`. All must be green.
5. Publish (only under a second, separate instruction), then bump
   `PUBLISHED_VERSION` and the consumer pins together.
6. Re-run `yarn verify:seltzer` and `yarn install --immutable` (both green).
   `yarn changeset status` stays red until the next changeset is added — see the
   note above; that is expected, not a failure.

Do not publish from a local run.
