# Changesets

Use `yarn changeset` to create a release note for any package changes.

Use `yarn version-packages` to apply the pending version bumps locally. It is
all-or-nothing: it consumes every pending changeset and bumps every affected
package, including dependents. Review the plan first with
`yarn changeset status`.

## Publishing

Do **not** use `yarn release-packages` (`changeset publish`). The workspace-root
publish path is not usable in this repo: a publish attempt resolves packages to
their current manifest version and fails on versions that are already on npm.

Publish each public package individually after `yarn version-packages`:

```bash
yarn npm login   # once per machine
yarn workspace @citrusworx/<package> npm publish --access public
```

`yarn npm publish` packs and uploads the active workspace only. It does not
check the registry first, so confirm the version in `package.json` is not
already on npm. Add a git tag after each successful publish:

```bash
git tag -a "@citrusworx/<package>@<version>" -m "@citrusworx/<package>@<version>"
```

## Publish order and verification

Publish dependencies before dependents. After each publish, confirm the version
is live:

```bash
npm view @citrusworx/<package>@<version> version
```

A version that is cut but never published leaves any dependent tarball that
declares it uninstallable with `ETARGET`. Nectarine 0.7.0 and Juice 1.0.1 were
skipped this way; the published WebEngine 0.3.1 and KiwiPress 1.0.1 tarballs
declared `@citrusworx/nectarine@^0.7.0` and could not be installed. Do not cut a
dependent release against a version that is not on the registry.

Package-specific checklists:

- Juice: [`docs/juice/release-checklist.md`](../docs/juice/release-checklist.md)
- Sig.js: [`docs/sigjs/release-checklist.md`](../docs/sigjs/release-checklist.md)
- Nectarine: [`docs/nectarine/release-checklist.md`](../docs/nectarine/release-checklist.md)

To publish only Nectarine after `yarn version-packages`:

```bash
yarn workspace @citrusworx/nectarine npm publish --access public
```
