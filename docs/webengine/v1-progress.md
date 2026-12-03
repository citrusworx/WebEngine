# WebEngine -> v1 progress

Living %-based scorecard toward a honest WebEngine v1. Recompute from [library-release-gates.md](./library-release-gates.md), package manifests, status docs, and npm. Prefer conservative scores when gate checkboxes are still open or docs/version drift exists. Do not invent green checkboxes.

**As-of:** 2026-10-21 (~09:30 PT pass, `origin/master` `4edae24a`, PR #273), with a 2026-10-27 Sig docs pass on `origin/master` `c83fac88` (PR #296), and a 2026-10-29 Sig publish pass. npm `latest` for `@citrusworx/sigjs` is **1.0.0** (published 2026-10-29, `gitHead` `4ef7b2e7`). The Sig scoreboard row is **100%**. Other rows stay at the 2026-10-21 figures. Seltzer row from release gate 8 at npm `@citrusworx/seltzer@0.10.0`.

**Published state (2026-12-03):** `@citrusworx/juiceui@1.0.2`, `@citrusworx/nectarine@0.8.0`, `@citrusworx/sugar@0.3.1`, `@citrusworx/seltzer@0.12.0`, `@citrusworx/webengine@0.3.1`, and `@citrusworx/kiwipress@1.0.1`. The 1.0.1 Juice cut and the 0.7.0 Nectarine cut were never published; 1.0.2 and 0.8.0 are the registry versions. The published `webengine@0.3.1` and `kiwipress@1.0.1` tarballs declare `@citrusworx/nectarine@^0.7.0`, which was never published, so both fail `npm install` with `ETARGET`; corrective `webengine@0.3.2` and `kiwipress@1.0.2` are cut in the workspace and not yet published. The scoreboard rows below remain the 2026-10-21 snapshot, and this paragraph supersedes their version claims.

## Weights (stable)

| Component | Weight |
|---|---|
| Juice | 14 |
| Sig | 14 |
| Seltzer | 14 |
| Nectarine | 16 |
| Grapevine | 10 |
| Shared (`@citrusworx/types`) | 8 |
| Kernel (`@citrusworx/webengine`) | 24 |
| **Total** | **100** |

## Scoreboard

| Component | Score | Evidence (this pass) |
|---|---|---|
| Juice | ~95% | npm `@citrusworx/juiceui@0.9.2` (published 2026-10-14 10:26 PT, `gitHead` `03cf749c`), but the `origin/master` manifest still says **0.9.1**, [juice-beta.md](../juice/juice-beta.md) still names 0.9.1 as the public cut and calls disclosure / spinner / select / input / textarea / field and motion core unpublished, and their changesets are still pending -- **new npm-ahead-of-repo drift** (Shared bar: no surprise versions on publish). Tarball check: 0.9.2 does contain the input, textarea, and field runtimes and shared motion, so the 10-06 git-only runtime gap is closed on npm. Master is ahead again: `@citrusworx/juiceui/sig` adapter subpath (PR #248) and `juice:change` events from runtime hosts plus a field `getState` fix (PR #247), both unpublished. Gates still **0/7**. Held at ~95%: one gap closed, one honesty drift opened. |
| Sig | 100% | Gates **8/8** (list story decided via experimental keyed `bindList`; v1 API surface frozen per [api-surface.md](../sigjs/api-surface.md), guarded by `exports.test.ts` / `jsx-namespace.test.ts`). Workspace `libraries/sig/package.json` and `CHANGELOG.md` are **1.0.0**: the frozen API, no change from **0.7.2**. npm `@citrusworx/sigjs@1.0.0` is `latest` (published 2026-10-29, `gitHead` `4ef7b2e7`). The changelog also records **0.7.2** (2026-10-27, `gitHead` `c794c06f`, PR #295), **0.7.1** (stale build, no PR #295), and **0.7.0**. No Sig changeset was added. `yarn version-packages` would move the manifest off **1.0.0**. |
| Seltzer | 100% | npm `@citrusworx/seltzer@0.10.0` (2026-10-21) matches the workspace manifest. Gates **8/8**. 0.10.0 adds no-arg `app.handler()` and `app.adapter(config)`. `handler(config)` is a deprecated alias. `handleRequest` stays private. Client stays Emerging. |
| Nectarine | ~84% | npm `@citrusworx/nectarine@0.5.0` = manifest. [nectarine-status.md](../nectarine/nectarine-status.md) and `libraries/nectarine/README.md` now say published **0.5.0**, INSERT `onConflict` in the tarball (PR #228). **Master CI:** GitHub Actions run 37223531237, **Nectarine Package**, push to `master` at `9656bd32` (2026-10-04 11:12 PT) concluded **success**; that workflow runs `yarn install --immutable` then `yarn verify:nectarine`. This is the first green master run (the 10:06 PT run on `77d73e1a` failed). Gates doc still shows **7/8** -- the CI box is unticked and gates prose (lines on Nectarine status) still says published **0.4.0**. +6, not to 100%, until the gate box and prose are updated in-repo. Since 10-06, master added UPDATE / DELETE `returning` and first-class `json` / `jsonb` binds (PR #245, changeset pending) plus a MiaMakes second-golden-host audit (PR #246), unpublished versus 0.5.0; gates doc unchanged, held. |
| Grapevine | ~85% | npm + workspace `@citrusworx/grapevine@0.2.2`. DO catalog / offerings / telemetry on master, unpublished. Gates still **0/7**. No Grapevine changes in `fb9f989f..e1a19908`. |
| Shared | ~45% | `@citrusworx/types@0.2.0` npm = workspace. Shared bar **0/6**. No changes in range. The Juice 0.9.2 publish without a repo version bump is a fresh Shared-bar miss (changeset + changelog, no surprise versions). |
| Kernel | ~52% | `@citrusworx/webengine@0.2.1` (npm matches). Since `dc904633`: `generate-routes.recipe.test.ts` (productAPI fixture) and `api-operation-assignability.ts` exercise the Nectarine `listApiOperations` -> Seltzer `generateRoutes` join, which is real evidence toward kernel-gate item 2, but no version bump and the gate is not marked. PaaS lifecycle methods still silent `Promise.resolve()`. [README.md](./README.md) still claims stubs / no kernel in `src/` -- **docs drift**. Held. |
| **Overall** | **~79%** | Weighted 79.32. Sig **100%** after npm **1.0.0** (2026-10-29). The 2026-10-21 pass was 78.90: Seltzer ~74% -> 100%, Sig then held at ~97%. |

### Weighted check

`14x0.95 + 14x1.00 + 14x1.00 + 16x0.84 + 10x0.85 + 8x0.45 + 24x0.52 = 79.32`

## 2026-11-16 pass

- **Tip:** local `master` (`dd0ddafd`), working tree clean before the lockfile fix below.
- **npm:** unchanged. `@citrusworx/juiceui@0.9.7` is `latest` (published 2026-11-03, `gitHead` `403cbdb9`); master `libraries/juice/package.json` is **0.9.7** and matches npm. Sig workspace **1.1.2** / npm `latest` **1.1.2** unchanged; Sig gates **8/8**.
- **Lockfile:** `yarn install` resynced `yarn.lock`, which had gone stale after the client-app removal; the stale lockfile failed `yarn install --immutable` before the Juice verify step could run. This is why the Juice Package CI gate was not verifiable from a clean tree this pass.
- **Gates:** Juice **7/7** ticked in [library-release-gates.md](./library-release-gates.md) after a green `yarn workspace @citrusworx/juiceui verify` (build + 839 tests / 48 files) and the docs / package-entrypoint / maturity-matrix checks the boxes rest on. Sig **8/8** and Seltzer **8/8** unchanged; Nectarine **7/8** (CI box still open) and Grapevine **0/7** unchanged. The library-side blocker for the kernel-scaffolding gate (Juice + Sig + Seltzer + Nectarine) is cleared; the remaining blocker is the kernel lifecycle stubs themselves.
- **Not done here:** release label still says Beta until forms + nav feel settled; the 1.0 attribute-contract freeze is recorded in [juice-public-contract.md](../juice/juice-public-contract.md) (PR #334) but the package is not version-bumped or published.

## What moved since the 2026-10-20 pass (`dc904633`)

- **Tip:** `dc904633` -> `4edae24a` (2026-10-21 09:14 PT), PRs through #273: Seltzer release gates 1-8 closed, outbound client hardened, no-arg `app.handler()` and `app.adapter(config)` (unreleased 0.10.0); Sig keyed `bindList`, v1 API cleanup, 0.7.0 version commit, Juice peer-range fix; Juice icon-button runtime (twenty-sixth) and CSS-only skeleton chrome (both unpublished vs 0.9.2), 0.9.2 docs refresh; WebEngine `generateRoutes` host-recipe test.
- **npm:** `@citrusworx/seltzer` **0.8.1 -> 0.9.0** (2026-10-21 07:33 PT); `@citrusworx/sigjs` **0.4.0 -> 0.6.0 -> 0.7.0** (07:30 and 08:56 PT). Unchanged: juiceui 0.9.2, nectarine 0.5.0, grapevine 0.2.2, types 0.2.0, webengine 0.2.1. All seven `origin/master` manifests match npm.
- **Gates:** Shared 0/6, Juice 0/7, Sig **8/8** (was 7/7; one new box, ticked), Seltzer **8/8** (was 0/8), Nectarine 7/8 (CI box still open, prose still says 0.4.0), Grapevine 0/7.
- **Drift opened:** Sig gates doc says 0.7.0 is not on npm; it is.
- **Not scored:** the local working tree has uncommitted manifest bumps (`sigjs` 0.8.0, `seltzer` 0.10.0) and rebuilt Seltzer `dist/`; they are not on `origin/master` or npm.
- Overall ~76% -> ~79% (75.68 -> 78.90).

## Earlier: what moved since the 2026-10-06 pass (`fb9f989f`)

- **Tip:** `fb9f989f` -> `e1a19908` (2026-10-15 07:40 PT), PRs #235-#248: Juice field runtime + docs, motion tokens / core / docs, `juice:change` events, Juice Sig adapter subpath; Nectarine UPDATE / DELETE `returning` + json binds and the MiaMakes gap audit; the MiaMakes app and the kiwipress-bridge plugin.
- **npm:** `@citrusworx/juiceui` **0.9.1 -> 0.9.2** (2026-10-14 10:26 PT, `gitHead` `03cf749c`). Every other package unchanged (sigjs 0.3.0, seltzer 0.8.1, nectarine 0.5.0, grapevine 0.2.2, types 0.2.0, webengine 0.2.1).
- **Drift opened:** Juice manifest on master is still 0.9.1, juice-beta.md still names 0.9.1, and the field / input / textarea / motion changesets were not consumed -- npm is ahead of the repo.
- **Gates:** `library-release-gates.md` unchanged since 2026-09-22 (`07e9dc32`) -- Nectarine CI box still unticked, prose still says 0.4.0.
- All component scores held; overall ~76% (75.68).

## Earlier: what moved since the 2026-10-05 pass (`14000878`)

- **Tip:** `14000878` -> `fb9f989f` (PR #234, docs-only: textarea runtime docs + changeset; one-line textarea-runtime.ts comment). No package version bumps.
- **npm:** unchanged (juiceui 0.9.1, sigjs 0.3.0, seltzer 0.8.1, nectarine 0.5.0, grapevine 0.2.2, types 0.2.0, webengine 0.2.1); manifests on master match.
- **Gates:** `library-release-gates.md` unchanged since 2026-10-04 -- Nectarine CI box still unticked, prose still says 0.4.0.
- All component scores held; overall ~76% (75.68).

## Earlier: what moved since the 2026-10-04 ~10:07 PT pass (`77d73e1a`)

- **Tip:** `origin/master` `77d73e1a` -> `14000878` (2026-10-04 19:35 PT), PRs #227-#233. Local `master` has not been pulled.
- **npm:** unchanged. juiceui 0.9.1, nectarine 0.5.0, sigjs 0.3.0, seltzer 0.8.1, grapevine 0.2.2, types 0.2.0, webengine 0.2.1.
- **Docs drift closed:** Juice beta doc and Nectarine status/README now match npm 0.9.1 / 0.5.0 (PRs #227, #228). Lockfile refreshed for the 0.5.0 bump.
- **CI:** first green **Nectarine Package** run on `master` (`9656bd32`). Juice Package green on every master push since `bed7ea03`.
- **Juice:** input and textarea runtimes merged (unpublished vs 0.9.1).
- **Gates:** `library-release-gates.md` unchanged -- Shared 0/6, Juice 0/7, Sig 7/7, Seltzer 0/8, Nectarine 7/8 (CI evidence now exists for the eighth box, not yet ticked), Grapevine 0/7.
- Juice / Sig / Seltzer / Grapevine / Shared / Kernel scores: held.

## Biggest blocker left to v1

Juice's release gates are now **7/7** (ticked 2026-11-16 after a green `yarn workspace @citrusworx/juiceui verify` and the docs / package-entrypoint / maturity-matrix checks the boxes rest on). Seltzer (8/8 at published **0.10.0**) and Sig are fully ticked and Nectarine is one box away, so the library-side blocker for the kernel-scaffolding gate (Juice + Sig + Seltzer + Nectarine) is cleared; the remaining blocker is the kernel lifecycle stubs themselves. On Seltzer: `handleRequest` stays private, no-arg `app.handler()` shipped in 0.10.0, `app.adapter(config)` is the options stash, and `handler(config)` is a deprecated alias -- that split is not a gate miss. Next steps: land the pending Juice changesets through version/publish prep if the Beta line moves; tick the Nectarine master-CI box (cite run 37223531237) and refresh its 0.4.0 gate prose; fix the kernel README drift. Kernel lifecycle stubs (24 weight at ~52%) remain the largest single score gap before kernel scaffolding.

## Method notes

- Gate checkboxes are evidence, not aspiration. Open boxes cap the score even when the code looks strong. Verified external evidence (for example a green master CI run) can lift a score partway, but not to the full gate value until the box is ticked in-repo.
- npm vs workspace vs status-doc disagreement is an honesty penalty until fixed in-repo. A matching manifest on `master` closes version drift. Features on `master` that are absent from the published tarball are not scored as shipped.
- Kernel weight stays high because v1 is "honest glue," not library feature count alone.
- 2026-10-21 ~09:30 PT pass: machine `Drew`; `git fetch` (no pull; local `master` is origin + 2 local commits with uncommitted Sig/Seltzer manifest and `dist/` edits left alone); scored from `origin/master` via `git show` / `git diff dc904633`; npm `view` for all seven packages; gates checkbox scan.
- 2026-10-15 ~09:20 PT pass: machine `Drew`; `git fetch` (no pull; local `master` 10 behind with uncommitted Juice `dist/` edits left alone); `git diff fb9f989f origin/master`; npm `view` for all seven packages; `npm pack @citrusworx/juiceui@0.9.2` to inspect tarball contents; gates checkbox scan.
- 2026-10-06 ~09:30 PT pass: machine `Drew`; `git fetch` (master already 0/0 with origin); `git diff 14000878 origin/master`; npm `view` for all seven packages; gates checkbox scan.
- 2026-10-05 ~09:35 PT pass: machine `Drew`; `git fetch` (read-only, no pull); scored from `origin/master` via `git show` / `git diff`; npm `view` for all seven packages; GitHub Actions run list for `master` read via the GitHub connector (Nectarine master CI now verified green).

## Related

- [library-release-gates.md](./library-release-gates.md)
- [nectarine-kernel-contract.md](./nectarine-kernel-contract.md)
- [README.md](./README.md) (reality check -- currently drifts vs `engines/webengine/src`)
