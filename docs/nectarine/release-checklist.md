# Nectarine Release Checklist

Use this before publishing `@citrusworx/nectarine`.

npm `latest` is **0.6.0**. The workspace manifest is **0.7.0** (cut, pending publish); `yarn version-packages` consumed the Nectarine minor and the WebEngine patch.

**Never publish a version that git does not record.** Commit the `package.json` and `CHANGELOG.md` bump before `npm publish`. Publishing 0.4.0 without that commit is why this manifest had to be restored by hand.

There is **no** Changesets GitHub Action and **no** `NPM_TOKEN` in this repo. Publish is manual: `yarn version-packages`, then `yarn workspace @citrusworx/nectarine npm publish --access public`. The root `yarn release-packages` path is not usable in this repo. Do not invent CI credentials.

## Semver

- `patch`: packaging fixes, docs, bug fixes that do not change the public API shape
- `minor`: new stable exports (for example `./config`, `./api`), compiler/adapter capabilities, optional-peer packaging
- `major`: breaking API changes for a 1.x line

`0.x` minors may include breaking import-path changes. **0.2.0** stops re-exporting adapters from `@citrusworx/nectarine`. Consumers must import them from `@citrusworx/nectarine/adapters/pg` (or `/ms`, `/mg`).

## Required Checks

Run this first:

```bash
yarn verify:nectarine
```

That must pass before publishing. It typechecks, rebuilds `dist/` (`prepack` runs the same `yarn build`), runs Vitest, and dry-runs `npm pack`.

For the 1.0 database gates, record a passing [Nectarine Package workflow](../../.github/workflows/nectarine-package.yml) with live MySQL 8.4 and MongoDB 8.0. To run the same check against disposable local databases, set `NECTARINE_SMOKE_HOST`, `NECTARINE_SMOKE_DATABASE`, `NECTARINE_SMOKE_USER`, and `NECTARINE_SMOKE_PASSWORD`. The database name and credentials must work on both servers. Override the default ports with `NECTARINE_SMOKE_MYSQL_PORT` and `NECTARINE_SMOKE_MONGO_PORT` if needed.

```bash
yarn workspace @citrusworx/nectarine build
yarn workspace @citrusworx/webengine build
yarn workspace @citrusworx/nectarine test:databases
```

The smoke test creates uniquely named tables and collections in the supplied databases. See the [release gates](../webengine/library-release-gates.md#4-nectarine--citrusworxnectarine) for the acceptance criteria.

## Release Review

- confirm Changesets generated the version in `libraries/nectarine/package.json`
- confirm `LICENSE` is MIT and `license` / `publishConfig.access` are set
- confirm `files` is `["dist"]` and every `exports` target exists after build
- confirm `js-yaml` is a runtime `dependency` (not only a devDependency)
- confirm `pg` / `mysql2` / `mongodb` are **optional** peerDependencies
- confirm the root entry does **not** `require` adapter modules
- confirm README install examples work for npm / yarn / pnpm consumers (not only `yarn workspace`)

## Publish Flow

1. Land nectarine Changesets on the release branch.
2. Merge with CI passing (`Nectarine Package` workflow).
3. From the repo root, apply versions:

   ```bash
   yarn version-packages
   ```

   Changesets updates each package with a pending change and writes its changelog. Verify that the generated WebEngine dependency range includes the Nectarine release before publishing WebEngine.

4. Review the generated Nectarine changelog and `package.json` version. Do not publish from a dirty worktree.
5. Commit the version files Changesets wrote (`package.json`, `CHANGELOG.md`, deleted `.changeset/*.md`) **before** publishing. Never publish without that commit.
6. Publish:

   **Nectarine only:**

   ```bash
   yarn npm login
   yarn workspace @citrusworx/nectarine npm publish --access public
   ```

   `prepack` rebuilds `dist/` immediately before the tarball is packed. npm also includes `LICENSE` and `README.md` even though `files` is `["dist"]`.

   **Each other package this cut bumped** — publish them one at a time:

   ```bash
   yarn workspace @citrusworx/webengine npm publish --access public
   yarn workspace @citrusworx/kiwipress npm publish --access public
   yarn workspace @citrusworx/sugar npm publish --access public
   ```

   `yarn release-packages` (`changeset publish`) is **not** usable here. It does not publish the workspace versions and fails on already-published ones. Do not retry it.

7. Push the version commit, then create and push a tag for each package you published:

   ```bash
   git tag -a "@citrusworx/nectarine@0.7.0" -m "@citrusworx/nectarine@0.7.0"
   ```

## Notes

- Never publish without committing the version bump. A published number that git still shows as the previous version makes the next `yarn version-packages` reuse that number.
- Do **not** run `npm publish` / `yarn npm publish` from CI in this repository until a documented workflow exists with a real org token.
- `prepack` is the source of truth for `dist/`. Committed `dist/` is for workspace consumers; the packed tarball is always rebuilt.
- Database drivers stay optional. Postgres consumers: `npm install @citrusworx/nectarine pg`. The MongoDB 7 peer wants Node 20.19+; the package `engines` floor is Node 18 for Postgres/MySQL.
- Changesets `baseBranch` is `master`. On `cursor/blackwater-phase0-backend`, pass the PR base to `yarn changeset status --since=…` (the Nectarine Package workflow already does this).
