# Seltzer release checklist

Release gate for `@citrusworx/seltzer`, the small Node HTTP runtime. The
workspace-wide bar lives in [library-release-gates.md](../webengine/library-release-gates.md);
this page records Seltzer's own policy and the state of the current cut.

- **Published version:** **0.11.0** (2026-11-04, npm `latest`). `release-packages` has not run, so 0.12.0 is not on npm yet.
- **Source version:** **0.12.0** — `version-packages` has cut the release (the `minor` changeset was consumed); `libraries/seltzer/package.json` is **0.12.0**. Publish is pending: at the time of the cut npm auth returned `E401` and `@citrusworx/seltzer@0.12.0` returned `E404`.

## Shared bar

| Box | State | Evidence |
|---|---|---|
| Honest status label | met | [Status](./seltzer-status.md), [Roadmap](./seltzer-roadmap.md), and [API](./seltzer-api.md) describe the 0.12.0 release-candidate surface and state that it is cut but unpublished. Client, idempotency, and `adapter()` stay **Emerging**; a version bump does not promote them. The 0.12.0 breaking change is called out explicitly. |
| `exports` / README / `dist` agree | met | `package.json` exports `.` → `dist/index.js` / `dist/index.d.ts`; `prepack` runs `yarn build`. `docs-drift.test.ts` guards the README install pin, public names, and every current-version statement in the docs set. Committed `dist/` is rebuilt from `src/`. |
| Verify script green | met locally | `yarn verify:seltzer` (`typecheck` → `build` → `test` → `pack:check`). `.github/workflows/seltzer-package.yml` runs `yarn install --immutable` + `verify` + `changeset status`; a green master run is still pending. |
| Changeset + changelog | met | `libraries/seltzer/CHANGELOG.md` `## 0.12.0` with the breaking change and a migration step. Released changelog entries are kept as published; the stray `changeset overdue` placeholder was removed as a one-time cleanup. |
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
- See [CHANGELOG.md `## 0.12.0`](../../libraries/seltzer/CHANGELOG.md) and the [Seltzer README](../../libraries/seltzer/README.md#bring-your-own-server).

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
`juiceui` 1.0.0 → 1.0.1, and eight dependent patch bumps. The changesets are
consumed and the manifests, changelogs, and dependent ranges are updated.
`release-packages` has **not** run: npm auth returned `E401` and 0.12.0 returns
`E404`, so 0.11.0 is still the published tarball.

`docs-drift.test.ts` distinguishes the two versions during this window:

- **Source version** (`package.json`, 0.12.0): statements in `docs/seltzer/**`
  and `libraries/seltzer/README.md` that describe this tree. These must match
  the manifest and were bumped by the cut.
- **Published version** (0.11.0): the `**Published version:**` line here, the
  "is the current publish" / "Release label" claims in the two WebEngine docs,
  and every standalone consumer install pin (`examples/todo-app/**`,
  `docs/webengine/todo-course/00-setup.md`,
  `docs/webengine/make-a-web-app.md`,
  `libraries/seltzer/examples/hello-world/README.md`). Those stay on 0.11.0
  because `examples/todo-app/package-lock.json` carries a real npm integrity
  hash; pointing it at an unpublished version would fabricate that hash.

`PUBLISHED_VERSION` in `docs-drift.test.ts` is the single switch. **When
`release-packages` publishes 0.12.0**, bump it to 0.12.0 in the same commit as
every consumer install pin (and regenerate `examples/todo-app/package-lock.json`
with `npm install --package-lock-only`). Until then, do not bump those pins.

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
4. Re-run `yarn verify:seltzer`, `yarn install --immutable`, and
   `yarn changeset status`. All must be green.
5. `yarn release-packages` (publish) only under a second, separate instruction,
   together with the consumer-pin bump above.

Do not publish from a local run.
