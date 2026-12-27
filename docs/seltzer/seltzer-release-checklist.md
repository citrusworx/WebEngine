# Seltzer release checklist

Release gate for `@citrusworx/seltzer`, the small Node HTTP runtime. The
workspace-wide bar lives in [library-release-gates.md](../webengine/library-release-gates.md);
this page records Seltzer's own policy and the state of the current cut.

- **Published version:** **1.0.0** (npm `latest`, published 2026-12-26, `gitHead` `f13b1fc8`). The tarball removes the deprecated `handler(config)` alias, requires Node `>=24`, includes the MIT `LICENSE`, and its `dist` matches the `1.0.0` source cut.
- **Source version:** **1.0.0** — source and npm match. The 2026-12-26 cut consumed the coordinated Seltzer major changeset and the WebEngine/KiwiPress dependent patches; 1.0.0 is a stability declaration with no API break from 0.13.0.
- **Provenance:** npm `gitHead` is `f13b1fc8`, the merge commit that contains the cut commit `a256e14e`. The earlier 0.13.0 publish (`gitHead` `35b23e3a`, one commit before its cut commit `03d56e0b`) remains historical.

For the v1 readiness evidence, see [v1 readiness](./seltzer-v1-readiness.md). The 0.12.x notes below are historical; 1.0.0 is the current published release.

## Published 0.12.x reconciliation (2026-12-25)

Verified against npm on 2026-12-25:

- `@citrusworx/seltzer@0.12.0` was published 2026-12-03T15:48:31.719Z. Its tarball CHANGELOG says "Version bump only; no functional changes. `handler(config)` remains a deprecated alias of `adapter(config)`; removal is deferred to a later minor."
- `@citrusworx/seltzer@0.12.1` was published 2026-12-04T01:29:08.096Z (`gitHead` `96a387bc`, not present in this checkout's history). It is a docs-only patch; the tarball keeps `handler(config)` in `dist/core/seltzer.d.ts` and declares `engines.node >=18`.

At the 2026-12-25 reconciliation, the workspace tree differed from both published tarballs:

- `libraries/seltzer/package.json` was `0.13.0`; the source removed `handler(config)`, required Node `>=24`, and included the hardening changes. That cut was published as 0.13.0; the workspace manifest has since moved to 1.0.0, published 2026-12-26 (see above).
- Repository `CHANGELOG.md` `## 0.12.0` describes the source-tree alias removal, but the published `0.12.0` and `0.12.1` tarballs did not remove it. The 0.13.0 tarball removes it; this 0.12.x reconciliation is historical.
- The exact history of npm `gitHead` `96a387bc` is unverified in this checkout. Whether to record the deferred removal in a changeset/changelog note or publish `0.13.0` first is a maintainer decision.

## Shared bar

| Box | State | Evidence |
|---|---|---|
| Honest status label | met | [Status](./seltzer-status.md), [Roadmap](./seltzer-roadmap.md), and [API](./seltzer-api.md) describe the published 1.0.0 runtime and keep published claims and consumer pins at 1.0.0. Client, idempotency, and `adapter()` stay **Emerging**; 1.0.0 is a stability declaration with no API change from 0.13.0 and does not promote them. The alias removal and Node 24+ floor are in 1.0.0. |
| `exports` / README / `dist` agree | met | `package.json` exports `.` → `dist/index.js` / `dist/index.d.ts`; `prepack` runs `yarn build`. `docs-drift.test.ts` guards the README install pin, public names, and every current-version statement in the docs set; source-tree statements and published claims/consumer pins all match 1.0.0. Committed `dist/` is rebuilt from `src/`. |
| Verify script green | met locally | `yarn verify:seltzer` (`typecheck` → `build` → `test` → `pack:check`). On Node 24.24.0 the 2026-12-26 cut passed `yarn install --immutable`, typecheck, build, 208/208 tests across 22 suites, and a pack dry-run of `@citrusworx/seltzer@1.0.0` (61 files, MIT `LICENSE`). WebEngine typecheck and 58/58 tests passed; KiwiPress build and 133/133 tests passed; `bash libraries/seltzer/test/packed-nectarine.sh` passed 9/9. Hosted CI: the cut PR run `51992788349` passed `Verify Seltzer package` on Node 24 and 26 but failed only `Check changeset status` because the single-commit cut has no deleted `.changeset/*.md` in the final diff; the post-merge master run `51992882147` passed `verify (24)` and `verify (26)`. Earlier run 51851826018 also passed; the 2026-12-25 cut merge `60f63f6d` install failed until the `yarn.lock` Seltzer range was corrected in the post-publish reconciliation. |
| Changeset + changelog | met | `libraries/seltzer/CHANGELOG.md` has `## 1.0.0` (2026-12-26 coordinated release, published), `## 0.13.0` (published 2026-12-25), and `## 0.12.0` (historical source-tree alias-removal entry). The published 0.12.1 tarball carried a docs-only changelog entry that deferred alias removal; 0.13.0 removed it. The cut consumed the coordinated Seltzer major, WebEngine patch, and KiwiPress patch changesets. |
| Golden-path example | met | [examples/hello-world](../../libraries/seltzer/examples/hello-world/README.md): a fresh consumer installs the published tarball and runs `init().route().listen()`. |
| Semver policy written | met | Below. |
| License and package metadata | met | `libraries/seltzer/LICENSE` is MIT and `package.json` declares `"license": "MIT"`. `npm pack --dry-run` includes the license file. |

## Semver policy (0.x history and post-1.0)

### 0.x history (through 0.13.0)

Seltzer was pre-1.0 through 0.13.0. The rule was the repo-wide 0.x convention,
also recorded for Sig in
[library-release-gates.md](../webengine/library-release-gates.md#2--sig--citrusworxsigjs):

- **Breaking change to a documented stable export → `minor`** (e.g. 0.11.0 → 0.12.0). Removing a deprecated API is breaking even when a removal window was announced.
- **A new public API or an additive feature → `minor`** (e.g. the 0.11.0 `idempotency` stage).
- **A bug fix, or a docs/tooling-only change → `patch`**.
- Under `^0.11.0`, npm installs `>=0.11.0 <0.12.0`, so **0.12.0 is not picked up automatically**. Consumers that need a breaking 0.x release must bump the range explicitly and follow the migration note.

### 1.x and later (from 1.0.0)

1.0.0 is a stability declaration, not a new API break. See
the [v1 contract freeze](./seltzer-v1-readiness.md) for the approved decisions.

- **Breaking change to a documented Stable export → `major`** (`1.0.0` → `2.0.0`). The Stable rows in [seltzer-status.md](./seltzer-status.md) are the compatibility promise.
- **New public API or additive feature → `minor`** (`1.0.0` → `1.1.0`).
- **Bug fix, or docs/tooling-only change → `patch`** (`1.0.0` → `1.0.1`).
- **Emerging APIs are excluded from the 1.x compatibility promise:** `Server idempotency`, `Replacement validate`, `client.* + HttpError`, and `app.adapter()` may change in a minor release. Draft, Not yet, and Non-goal rows are outside the promise as well.
- Under `^1.0.0`, npm installs `>=1.0.0 <2.0.0`: fixes and additive minors arrive automatically, and majors require an explicit range update.
- Node `>=24`, the MIT license, zero runtime dependencies, and the existing non-goals (including host-owned TLS) remain unchanged.
- Every change ships through a **changeset**; never hand-edit `package.json` `version`. `version-packages` bumps the manifest and dependent ranges, `release-packages` publishes. Both are explicit, authorized steps.

## Alias removal and migration (0.13.0)

- **Removed in 0.13.0:** the deprecated `app.handler(config)` alias of `adapter(config)`. Its documented removal window ("next minor after 0.10.0" = 0.11.0) was missed; 0.11.0 and 0.12.0 shipped with the alias intact, and 0.13.0 removes it.
- **Historical 0.12.1 status:** 0.12.1 carried `handler(config)` as a deprecated alias and declared `engines.node >=18`. Migration to `app.adapter(config)` is safe on both 0.12.1 and 0.13.0.
- `app.handler()` now takes no arguments and returns the Node `(req, res) => void` request listener. A config argument is a type error and is not stored on `ctx.options`.
- **Migrate:** replace `app.handler({ adapter, options })` with `app.adapter({ adapter, options })`. No-arg `app.handler()` and `app.adapter(config)` are unchanged; `handleRequest` stays private.
- See [CHANGELOG.md `## 0.13.0`](../../libraries/seltzer/CHANGELOG.md) and the [Seltzer README](../../libraries/seltzer/README.md#bring-your-own-server).

## Coordinated 1.0.0 release (2026-12-26)

The approved v1 train consumed three changesets in `.changeset/`: one Seltzer
major (`@citrusworx/seltzer` 0.13.0 → 1.0.0) and dependent patches
(`@citrusworx/webengine` 0.3.3 → 0.3.4, `@citrusworx/kiwipress` 1.0.3 → 1.0.4).
WebEngine and KiwiPress dependency ranges now resolve `@citrusworx/seltzer`
`^1.0.0`. The never-published 0.3.3 and 1.0.3 cuts are superseded. Seltzer
1.0.0 is a stability declaration with no API break from 0.13.0.

The cut was published on 2026-12-26: Seltzer 1.0.0 at 19:21Z, KiwiPress 1.0.4
at 19:21Z, and WebEngine 0.3.4 at 19:23Z, all from `gitHead` `f13b1fc8`. npm
`latest` now points at 1.0.0, 1.0.4, and 0.3.4. No git tag was created.
`yarn changeset status` remains expected to be red after consuming all
changesets.

## Release-train reconciliation (2026-12-25)

The baseline regression is fixed. Nectarine **0.9.0** is published with npm
`latest` at 0.9.0. The 2026-12-25 cut produced WebEngine **0.3.3**, KiwiPress
**1.0.3**, and Seltzer **0.13.0** from the published baselines. Seltzer 0.13.0
is published; WebEngine 0.3.3 and KiwiPress 1.0.3 were never published and were
superseded by the coordinated 1.0.0 train, which was published on 2026-12-26.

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
Before publishing a 1.0.x release, also run
`bash libraries/seltzer/test/packed-nectarine.sh` on Node 24. It is the accepted
local consumer gate for v1 (it needs npm access and loopback HTTP) and is not a
hosted CI job.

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

- **Source version** (`package.json`, 1.0.0): statements in `docs/seltzer/**`
  and `libraries/seltzer/README.md` that describe this tree. These must match
  the manifest.
- **Published version** (1.0.0, now equal to the manifest): the `**Published version:**` line here, the
  "is the current publish" / "Release label" claims in the two WebEngine docs,
  and every standalone consumer install pin (`examples/todo-app/**`,
  `docs/webengine/todo-course/00-setup.md`,
  `docs/webengine/make-a-web-app.md`,
  `libraries/seltzer/examples/hello-world/README.md`). Those pins must point at
  a version that is really on npm, because
  `examples/todo-app/package-lock.json` carries a real integrity hash.

`PUBLISHED_VERSION` in `docs-drift.test.ts` is the single switch. Between a cut
and its publish it differs from the manifest; at 1.0.0 both are the same. Bump it
in the same commit as every consumer install pin, and regenerate
`examples/todo-app/package-lock.json` with `npm install --package-lock-only` so
the integrity is real. Never point the lockfile at an unpublished version.

`yarn changeset status` is **expected to be red** after a cut: `version-packages`
consumes every changeset and bumps the manifests, so Changesets reports "packages
changed but no changesets found". This is not a regression — do not add an empty
changeset to force it green. `.github/workflows/seltzer-package.yml` exempts
version-cut PRs by detecting deleted `.changeset/*.md` files, or a changed
Seltzer manifest version together with a changed `CHANGELOG.md`; the check still
applies to every normal source PR. The 2026-12-26 cut exposed the single-commit
gap, and the manifest/changelog signal covers it. `yarn verify:seltzer` and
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
