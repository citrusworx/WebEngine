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

Package-specific checklists:

- Juice: [`docs/juice/release-checklist.md`](../docs/juice/release-checklist.md)
- Sig.js: [`docs/sigjs/release-checklist.md`](../docs/sigjs/release-checklist.md)
- Nectarine: [`docs/nectarine/release-checklist.md`](../docs/nectarine/release-checklist.md)

To publish only Nectarine after `yarn version-packages`:

```bash
yarn workspace @citrusworx/nectarine npm publish --access public
```
