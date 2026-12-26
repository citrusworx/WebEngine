# Juice Release Checklist

Use this before publishing `@citrusworx/juiceui`.

## Semver

- `patch`: bug fixes, packaging fixes, test-only hardening, accessibility/runtime fixes that do not change the public API shape
- `minor`: new stable exports, new attribute contracts, new design-system capabilities, new shipped assets, new documented browser-support guarantees
- `major`: breaking API changes, removed exports, renamed runtime attributes, breaking asset-path changes, browser-support drops

## Required Checks

Run this first:

```bash
yarn workspace @citrusworx/juiceui verify
```

That must pass before publishing.

## Release Review

- confirm `libraries/juice/package.json` versioning is being driven by Changesets
- confirm `libraries/juice/CHANGELOG.md` describes user-facing changes clearly
- confirm `dist/index.css`, `dist/index.js`, and `dist/icons/` are present after build
- confirm artifact budgets still pass in `src/juice.artifacts.test.ts`
- confirm interactive runtime tests still pass for navigation, accordion, tabs, modal, drawer, toast, popover, wizard, tooltip, combobox, banner, menu, switch, slider, checkbox, radio, breadcrumb, progress, pagination, disclosure, spinner, select, input, textarea, field, icon button, avatar, table, pressable, touchable row, keyboard avoider, and sheet behavior
- confirm any new assets are intentionally part of the published contract
- confirm README examples and package entrypoints still match the build output

## Publish Flow

1. Create a Changeset for Juice when the change is release-worthy.
2. Merge with CI passing.
3. Run `yarn version-packages` when preparing the release branch or release commit.
4. Review the generated Juice changelog entry.
5. Publish with `yarn release-packages`.

## Notes

- Do not publish Juice from a dirty worktree.
- Do not bypass `verify` for “docs-only” changes if the package version is changing.
- If browser targets or shipped asset directories change, update the README and artifact tests in the same change.
- 2.0.0 removes every `data-*` runtime attribute. Update markup, selectors, and `MutationObserver` attribute filters per [Juice 2.0 attribute renames](./juice-2.0-attribute-renames.md).
- `sideEffects` must include `./dist/index.js` as well as the CSS entries.
- The JS entry auto-starts navigation, accordion, tabs, modal, drawer, toast, popover, wizard, tooltip, combobox, banner, menu, switch, slider, checkbox, radio, breadcrumb, progress, pagination, disclosure, spinner, select, input, textarea, field, icon button, avatar, table, pressable, touchable row, keyboard avoider, and sheet; bundlers that trust `sideEffects` can drop that auto-enhance if the JS file is treated as pure.
- Disclosure, spinner, select, input, textarea, field, and motion core shipped in 0.9.2. Icon button, avatar, and table shipped in 0.9.3. Pressable and touchable row shipped in 0.9.4. Keyboard avoider shipped in 0.9.5. Sheet shipped in 0.9.6. Icon button, avatar, table, pressable, touchable row, keyboard avoider, and sheet auto-start with that entry.
- See [Avatar](./juice-avatar.md) [Table](./juice-table.md)
- [Pressable](./juice-pressable.md), [Touchable Row](./juice-touchable-row.md), [Keyboard avoider](./juice-keyboard-avoider-runtime.md), and [Sheet](./juice-sheet-runtime.md). Sheet shipped in 0.9.6.
- npm `@citrusworx/sigjs` **1.1.2** `bind()` names all thirty-two runtimes, including sheet. Sheet binds on `@citrusworx/juiceui` **0.9.6** or newer and throws on **0.9.5**. `juice:change` for sheet comes from `[sheet-overlay]`. **1.1.1** names thirty-one, through keyboard-avoider, and does not bind sheet. **1.0.0** names twenty-eight, through `table`. Skeleton (`[skeleton]`) is CSS-only loading chrome.
- It does not auto-start, it is not one of those runtimes, and it shipped in 0.9.3. See [Skeleton](./juice-skeleton.md).
- List (`[list]`) is CSS-only stacked rows. It does not auto-start, it is not one of those runtimes, and it shipped in 0.9.3.
- See [List](./juice-list.md). Badge (`[badge]`) is CSS-only label chrome.
- It does not auto-start, it is not one of those runtimes. The base layout shipped in npm 0.9.2.
- Core `--juice-badge-*` roles shipped in 0.9.3. See [Badge](./juice-badge.md).
- Safe area (`[safe-area]`) is CSS-only inset chrome. It does not auto-start, it is not one of those runtimes, and it shipped in 0.9.3.
- See [Safe Area](./juice-safe-area.md).
- Keep `@citrusworx/sigjs` on a caret range that matches the workspace version being published (currently `^2.0.0`), not `workspace:^`. This repo publishes with `changeset publish`, which uses `npm publish` and does not rewrite Yarn workspace protocol.
- Yarn resolves `^2.0.0` to the local `libraries/sig` workspace during development. `^1.0.0` does not include workspace **2.0.0** and would install a nested registry copy.
- `@citrusworx/sigjs@2.0.0` is on npm (published 2026-12-12). `@citrusworx/juiceui@2.0.0` is the current Juice latest (published 2026-12-12, `gitHead` `ff632c3e`). Workspace `libraries/juice/package.json` matches **2.0.0**. Sig 2.0.0 declares the optional `@citrusworx/juiceui` peer `>=0.9.1 <3`; the workspace peer matches.
- The shared overlay stack shipped in **0.9.7**. npm latest is **2.0.0** (published 2026-12-12, `gitHead` `ff632c3e`). Last-opened-wins Escape and outside pointer cover modal, drawer, sheet, popover, menu, and combobox. The dismiss reason is `'cascade'`. A cascaded dialog skips focus restore. A non-modal sheet suspends the modal trap under it. Tooltip and toast stay off that stack. All thirty-two Emerging runtimes stay Emerging. That stack shipped in the 0.9.7 tarball and is in the published 2.0.0 tarball.
