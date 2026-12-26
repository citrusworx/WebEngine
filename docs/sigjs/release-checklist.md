# Sig.js Release Checklist

Use this before publishing `@citrusworx/sigjs`.

Workspace `libraries/sig/package.json` is **2.0.0**. `libraries/sig/CHANGELOG.md` records **2.0.0**, **1.1.2**, **1.1.1**, **1.1.0** (never published; that entry is unchanged), **1.0.0**, **0.7.2**, **0.7.1**, and **0.7.0**. npm `latest` is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`).

**2.0.0** keeps the thirty-two-name Juice adapter from **1.1.2**, including sheet; it tracks Juice 2.0 and widens the optional Juice peer to `>=0.9.1 <3`. The JSX property filter no longer special-cases `data-`/`aria-` prefixes; the runtime change is behavior-preserving. Sheet binds on juiceui **0.9.6** or newer and throws on **0.9.5**. `juice:change` for sheet comes from `[sheet-overlay]`. **1.1.2** (published 2026-11-03 16:11 UTC, `gitHead` `e4c4a0fc`, PR #324) introduced the thirty-two names. **1.1.1** (published 2026-11-03 15:58 UTC, `gitHead` `850e91bb`) names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** is the **0.7.2** API (published 2026-10-29, `gitHead` `4ef7b2e7`). **1.1.0** was never published. Do **not** republish `1.1.1`, `1.0.0`, `0.7.2`, `0.7.1`, `0.7.0`, `0.6.0`, `0.4.0`, `0.3.0`, or `0.2.0`. Use **2.0.0**.

**0.7.0** was published 2026-10-21 (`gitHead` `747f2f71`, PR #270). **0.7.1** (2026-10-27, `gitHead` `b2f2b287`) is a stale build: the tarball matches **0.7.0** except the `version` field, and its published `dist/juice.d.ts` does not name icon-button, avatar, or table. **0.7.2** does. **1.0.0** keeps that **0.7.2** surface.

`.changeset/sig-juice-icon-avatar-table.md` (minor, the PR #295 `bind` work) and `.changeset/sigjs-npm-072-docs.md` (patch, the published-version notes from PR #298) are **consumed**. Do not re-add them.

Do **not** add a new Sig changeset for **2.0.0**, **1.1.2**, **1.1.1**, or the unpublished hand-set **1.1.0**. Sig versions are set by hand. Do **not** run `yarn version-packages` while other packages have pending changesets. A Sig changeset would move the manifest off **2.0.0**.

`yarn changeset status` (what Juice Package CI runs, with no `--since`) does not require a changeset for a hand-set version. `yarn changeset status --since=origin/master` exits 1 on a diff that touches `libraries/sig` and adds no changeset.

`@changesets/cli` 2.29.6 does not treat a hand-set `package.json` version as covering that diff. Do not add a changeset to silence `--since`. Juice Package CI does not pass `--since`.

The Changeset that produced `0.4.0` (`sigjs-juice-adapter`) is **consumed**. Do not re-add it.

The three Changesets that produced `0.3.0` (`sigjs-reactive-props-routes`, `sigjs-runtime-polish`, `sigjs-standalone-docs`) are **consumed**. Do not re-add them. The three that describe the `0.7.0` tree (`sigjs-bind-list`, `sigjs-v1-api-cleanup`, `sigjs-api-surface`) are **consumed** in the changelog. Do not re-add them.

**0.6.0** was published 2026-10-21 from an unversioned local build (`gitHead` `3055fe2e`). `libraries/sig/package.json` never recorded `0.6.0`.

There is **no** Changesets GitHub Action and **no** `NPM_TOKEN` in this repo. Publish is manual, same as Juice / Nectarine. Do not invent CI credentials.

## Semver

**1.0.0** started the stable line; **2.0.0** is the current major. Before 1.0, a breaking change shipped as a **minor**, not as `1.0.0`.

`0.7.0` removed `captureCleanupScope` from the package root and stopped re-exporting `jsxDEV` from `.` (`jsxDEV` stayed on `./jsx-dev-runtime`). That was a minor under the 0.x rule.

A `^0.6.0` install does not receive it. A `^0.7.0` install does not receive **1.0.0**. That 0.x rule is finished.

From **1.0.0**, carried into **2.0.0**:

- **major** — a breaking change to the public API. `^1.0.0` does not install it.
- **minor** — a new public API that existing callers can ignore (a new documented export, or a new optional argument that does not change existing calls).
- **patch** — a fix, packaging change, or docs change that does not change the public API.

The public API is every documented export of these entries, including the behavior those docs promise:

- `.`
- `./jsx-runtime`
- `./jsx-dev-runtime`
- `./sig-router`
- `./juice` (`bind` and the types it documents)

`bindList` and `ListItem` are exported and tagged experimental. A breaking change to an experimental export can ship as a minor. A breaking change to a stable export is a major.

`captureCleanupScope` is not a public export. `Signal.set` always notifies, including when the value is unchanged. That behavior is part of the 1.x contract.

`^1.0.0` is `>=1.0.0 <2.0.0`. It installs minors and patches. It does not install `2.0.0`. `^2.0.0` is `>=2.0.0 <3.0.0`.

`^0.7.0` is `>=0.7.0 <0.8.0`. It installs npm **0.7.2** and never installs **1.0.0**. Older 0.x carets stay inside one minor: `^0.4.0` is `>=0.4.0 <0.5.0`, and `^0.6.0` does not install `0.7.0` or later.

The optional peer `@citrusworx/juiceui` is `>=0.9.1 <3`. Published `@citrusworx/sigjs@2.0.0` declares `>=0.9.1 <3`; **1.1.2** declared `>=0.9.1 <1`. Widening that range, with `bind` unchanged, is additive; 2.0.0 is a major because it tracks the Juice 2 line. Narrowing it is a major, because an install that worked can start failing.

The peer stays optional. The main entry does not import Juice.

Importing `./juice` against published Juice 0.9.1 fails anyway. That is recorded in [Runtime binding](./sig-juice-integration.md#runtime-binding). It does not change the declared range.

SSR, a virtual DOM, `<For>`, and `<Show>` are non-goals for 1.x and 2.x. Shipping one of them later is a new API (a minor) unless it changes a stable export.

## Required Checks

```bash
yarn changeset status
yarn verify:juice
yarn workspace @citrusworx/sigjs test
```

Juice Package CI is the path-filter gate (`libraries/sig/**` → `yarn verify:juice` + `yarn changeset status`).

## This version

The workspace version is **2.0.0**, matching npm `latest` (published 2026-12-12, `gitHead` `ff632c3e`). **1.1.2** is the previous registry cut. Do not bump `libraries/sig/package.json` in a docs-only change.

Do not run `yarn version-packages` while other packages have pending changesets. Do not add a Sig changeset for work already in **2.0.0**. A Sig changeset would move the manifest off **2.0.0** the next time that command runs.

Confirm with `npm view @citrusworx/sigjs version` before writing install lines. `npm install @citrusworx/sigjs` installs **2.0.0**. Do not add a Changeset to cover the hand-set **2.0.0**.

Workspace packages that publish (`@citrusworx/juiceui`, `@citrusworx/sugar`) declare `@citrusworx/sigjs` `^2.0.0` so Yarn links `libraries/sig`. `^1.0.0` does not.

**2.0.0** is on npm, so a published manifest that requires `^2.0.0` can resolve; `^1.0.0` stays on the 1.x line. Private apps may keep `workspace:*` or `workspace:^`; published packages should use a caret that matches the workspace version.

## Publish Flow

Drew publishes. This checklist does not publish.

1. Do not add a Sig changeset. **2.0.0** is already in `package.json` and `CHANGELOG.md`, set by hand to match npm. A changeset would bump it again on the next `yarn version-packages`.
2. Merge with Juice Package CI green (`yarn install --immutable`, `yarn verify:juice`, `yarn changeset status`).
3. On a clean `master`, do not run `yarn version-packages`. That command versions every package with a pending changeset (grapevine, kiwipress, nectarine, webengine, juice, sugar, and the rest) and would move `@citrusworx/sigjs` off **2.0.0** if a Sig changeset existed.
4. Review `libraries/sig/package.json` and `CHANGELOG.md` against `npm view @citrusworx/sigjs version`. The manifest and npm `latest` are **2.0.0**. **1.1.2** is published and introduced sheet. **1.1.0** was never published. Do not republish **1.1.2** or **1.0.0**. Do not publish **2.0.0** again.
5. Do not publish from a dirty worktree.
6. Build is `prepack` (`tsc`). Publish **Sig only**:

   ```bash
   yarn npm login
   yarn workspace @citrusworx/sigjs npm publish --access public
   ```

   `yarn release-packages` publishes **every** versioned public package in that commit. Use it only when that is intended.

7. `libraries/sig/examples/counter` pins `@citrusworx/sigjs@^2.0.0`, and its `package-lock.json` records **2.0.0**. `examples/todo-app` and the ToDo course still pin `^1.0.0` pending the example sweep. Neither folder is a Yarn workspace member.
8. If you used `changeset publish`, push any tags it created. The **1.0.0** publish did not use it.

## Notes

- Do **not** run `npm publish` from CI in this repository until a documented workflow exists with a real org token.
- Keep published packages on a caret range that matches the workspace version being published (`^2.0.0`). Do not use `workspace:^` on packages that `changeset publish` will pack; npm does not rewrite Yarn workspace protocol.
- Private apps may keep `workspace:*` / `workspace:^`.
- `libraries/sig/examples/counter` installs `@citrusworx/sigjs@^2.0.0` from the registry. The committed `package-lock.json` records `@citrusworx/sigjs@2.0.0`, and `npm ci` in that folder installs it.
