# KiwiEngine capability findings

Findings recorded while building the Phase 2 homepage. Facts below were read
from the workspace manifests and the repository docs on 2026-12-25. They are
observations, not proposed fixes; none of them changes a package.

## 1. `docs/status.json` versions drift from the workspace manifests

`docs/status.json` is the generated status matrix source. Its versions are
stale relative to the sibling `package.json` files:

| Workspace | Package | `docs/status.json` | `package.json` |
| --- | --- | --- | --- |
| `engines/webengine` | `@citrusworx/webengine` | 0.3.2 | 0.3.2 |
| `libraries/juice` | `@citrusworx/juiceui` | **1.0.2** | **2.0.0** |
| `libraries/sig` | `@citrusworx/sigjs` | **1.1.2** | **2.0.0** |
| `libraries/nectarine` | `@citrusworx/nectarine` | **0.8.0** | **0.9.0** |
| `libraries/seltzer` | `@citrusworx/seltzer` | **0.12.1** | **0.12.0** |
| `libraries/grapevine` | `@citrusworx/grapevine` | 0.4.0 | 0.4.0 |
| `libraries/types` | `@citrusworx/types` | 0.2.0 | 0.2.0 |
| `libraries/dns` | `@citrusworx/dns` | 0.1.0 | 0.1.0 |
| `libraries/stenzil` | `@citrusworx/stenzil` | 0.1.0 | 0.1.0 |
| `packages/kiwipress` | `@citrusworx/kiwipress` | 1.0.2 | 1.0.2 |

Four manifests drift: Juice, Sig.js, Nectarine and Seltzer. The engine is not
one of them. The Phase 2 brief said the engine manifest was `0.3.0`; it is
`0.3.2`, and `docs/status.json` also says `0.3.2`. The brief was wrong on that
one value.

**Superseded by section 8.1 (Phase 4.1).** The site no longer reads
`docs/status.json` for package versions, and `front/src/content/stack.mjs` no
longer stores a version at all. `front/scripts/versions.mjs` resolves every
version from the workspace manifest at build time; the drift table is generated
from `docs/status.json` and the manifests. Reconciling `docs/status.json` with
the manifests remains a separate task.

## 2. Library docs prose lags the manifests

- `docs/juice/README.md` names npm latest `1.0.0` and describes the shared
  overlay stack as shipped in `0.9.7`; `libraries/juice/package.json` is
  `2.0.0`.
- `docs/seltzer/README.md` names the source-tree package `0.12.0` and npm
  latest `0.12.1`; the manifest is `0.12.0`. The hello-world snippet in that
  page matches the `0.12.0` source.
- `docs/README.md` carries the generated status matrix, so it repeats the
  stale versions from finding 1.

The homepage uses the workspace versions, not the prose. The quick start was
checked against `libraries/juice/package.json` and the shipped theme exports in
that manifest.

## 3. Licence declarations are partial

Only Juice, Nectarine and Seltzer declare `"license": "MIT"`. WebEngine,
Sig.js, GrapeVine, Types, DNS, Stenzil and KiwiPress declare no licence field,
and the repository has no root `LICENSE` file. The status panel therefore says
"MIT where declared" and names the exception in its note. Adding a repository
licence is a separate, human decision.

## 4. `[btn="secondary"]` is not a Juice 2.0.0 value

`front/src/theme-ext.css` still contains selectors for `btn="secondary"`.
`libraries/juice/dist/index.css` (2.0.0) defines `btn` values `flat`,
`metallic`, `outline` and `text`; `secondary` is not one of them. The homepage
does not use the value. The existing selectors are inert, not a Phase 2
regression. Removing or replacing them is a separate cleanup.

## 5. Two external destinations are not verifiable from the build host

- `https://docs.kiwiengine.org` is required by the brief. In Phase 2 it was
  linked from the navigation and footer. It appears nowhere else in the
  repository and did not resolve from the build environment.
- `https://kiwipress.citrusworx.com` is the KiwiPress site named by
  `docs/status.json`; it also did not resolve from the build environment.

**Superseded by section 8.3 (Phase 4.1).** Both names were removed from every
`href`. `/docs/` is now a repository-index page, and the KiwiPress destination
is its repository package plus npm; the declared site is text marked planned.

`https://citrusworx.com` and the GitHub repository resolved. The npm package
pages returned HTTP 403 to `curl` (bot protection), which does not prove the
packages are absent. These are external facts, not site defects.

## 6. Phase 3.1 engine-state correction (2026-12-25)

Recorded after reading `engines/webengine/src/` at manifest `0.3.3`. This
section does not rewrite finding 1; it records what the earlier copy got wrong
and what the source now contains.

### 6.1 Version drift as it now stands

`engines/webengine/package.json` is `0.3.3`. `docs/status.json` still records
`0.3.2`, so the engine is now one patch behind. The generated matrix also
differs from Juice (`1.0.2` vs `2.0.0`), Sig.js (`1.1.2` vs `2.0.0`), Seltzer
(`0.12.1` vs `0.13.0`) and KiwiPress (`1.0.2` vs `1.0.3`). Nectarine matches at
`0.9.0`. The site register uses the manifest `0.3.3`, and the build-time guard
passes against that manifest. `docs/status.json` was not edited; reconciling it
remains a separate task.

The engine's editorial label stays **Early scaffold**. Its agreed meaning is:
"Early scaffold: the local kernel runs and is tested; no infrastructure is
provisioned, deployed or secured." No new label was introduced.

### 6.2 The README described a pre-kernel package

`docs/webengine/README.md` said the package was "not a working kernel", that
`src/index.ts` was "the only file under `src/`", that `dist/kernel/` and
`dist/config/` were compiled leftovers, that `parse` used `JSON.parse` only,
and that `init()` was unsafe. All five claims were false at `0.3.3`: the
kernel, config loader, registry and toposort are in `src/`, `init()` returns
normally on both the config and blueprint-only paths, and `parse` handles
JSON, YAML and TOML. The README has been corrected; `v1-progress.md` no longer
calls it docs drift. JSON5 is still not a `parse` target.

### 6.3 `native` is a module slot, not a product

`src/kernel/modules/native-runtime-module.ts` registers `id: "native"` with
`core` as its dependency, has a no-op `scaffold`, and reads
`native.runtime.yaml` during `bootstrap` (through `resolveRuntimeConfigPath`).
It is a kernel slot for a native runtime config, not a built `native` surface,
host or DNS record. The site's Proposed `native.kiwiengine.org` family remains
a label and is still separate from this module.

### 6.4 There is no `sys` module

The built-in registry is `core`, `web`, `native`, `embedded`, `nectarine`
(`src/kernel/registry.ts`). No `sys` module exists in `src/` or the registry.
The site's Future `sys.kiwiengine.org` family is only a label.

### 6.5 The site understated the engine

Until this correction, the homepage, architecture and status pages said the
engine stored contracts and named stages but did not run anything. That was
true two releases ago. At `0.3.3` a local kernel loads and validates
`kiwi.config.toml`, computes the module closure, topologically sorts it, and
runs `scaffold → bootstrap → health`. The eight infrastructure methods still
return `Promise.resolve()`, there is no CLI, and nothing is provisioned,
deployed or secured. The site now says both halves: the kernel runs, and the
infrastructure does not.

## 7. Drift-table addendum (2026-12-25)

The drift set moved while Phase 3.1 was in progress: a concurrent release
reconciled Nectarine to `0.9.0`, bumped WebEngine to `0.3.3`, Seltzer to
`0.13.0`, and KiwiPress to `1.0.3`. The `/status/` table was frozen from
earlier observations, so it still listed Nectarine and omitted WebEngine and
KiwiPress. It later had five hand-written rows and a check in
`front/scripts/check-content.mjs`; the build failed on a missing, extra, or
stale row. `docs/status.json` itself was not edited.

**Superseded by section 8.1 (Phase 4.1).** The rows are no longer hand-written.
`front/scripts/versions.mjs` generates them from `docs/status.json` and the
manifests; the check asserts the generated output. The current drift set is
listed in section 8.1.

## 8. Phase 4.1 remediation (2026-12-25)

An independent review returned CONDITIONAL PASS with a red build. This section
records the findings it raised, what was repaired, and what remains open. No
package version, `docs/status.json`, library or engine source was edited.

### 8.1 Version duplication and the four remaining drifts (blocking, repaired)

`front/src/content/stack.mjs` stored a `version` for every entry and a
build-time equality guard compared it with the workspace manifest. That is a
copy, not a contract: the build went red when `docs/status.json` and the release
train moved (`drift table: Seltzer is extra`). Phase 4.1 removes the stored
version entirely. `front/scripts/versions.mjs` reads each `entry.repo` manifest
once and is the single source for the renderer, the Vite plugin, the server's
`/api/stack` projection and `check-content.mjs`. Hand-written version displays
use `{{version:<id>}}` tokens resolved at build time. The `/status/` drift table
is generated from `docs/status.json` compared with the same manifests, so the
page cannot disagree with either source.

At the time of the Phase 4.1 build the drift set is exactly:

| Package | `docs/status.json` | `package.json` |
| --- | --- | --- |
| WebEngine | 0.3.2 | 0.3.3 |
| Juice | 1.0.2 | 2.0.0 |
| Sig.js | 1.1.2 | 2.0.0 |
| KiwiPress | 1.0.2 | 1.0.3 |

Seltzer (`0.13.0`) and Nectarine (`0.9.0`) match. `docs/status.json` was not
edited; its `updatedAt` is `2026-12-06`, which is a value in the file, not the
build time. **Severity: high** while the build was red; **resolved
structurally**.

### 8.2 Focus ring on deep surfaces (blocking, accessibility, repaired)

The generator binds `--jx-focus-ring` to `--jx-accent` with no dark-surface
variant. In the light theme the accent is `#20241F`, and `[hero]`, `[cta]`,
`footer`, `surface="kw-research"` and `surface="kw-stage"` are also `#20241F`
(the research band is `#121510`). The ring was 1:1 on the most prominent bands.
This is a **generator limitation** (one accent-bound ring, no surface-aware
variant), repaired at application level in `front/src/theme-ext.css`: deep
surfaces use `--kw-green` (`#3DDC84`), and the dark CTA uses carbon `#121510`
because its band is green. `design/verify-theme.mjs` now resolves `--kw-*`
values from `theme-ext.css` and fails every deep-surface pair below 3:1.
**Severity: high (accessibility); resolved at app level, generator work
remains.**

### 8.3 Unresolvable external hosts (blocking, repaired)

Public DNS returns NXDOMAIN for the `kiwiengine.org` zone and
`kiwipress.citrusworx.com` does not resolve. The navigation linked
`https://docs.kiwiengine.org`; the footer repeated it, and KiwiPress "canonical
site" links pointed at `kiwipress.citrusworx.com`. Phase 4.1 replaces the nav
and footer Docs links with the built `/docs/` page. That page is a curated
repository index (GitHub tree URLs for `docs/juice`, `docs/sigjs`,
`docs/seltzer`, `docs/nectarine`, `docs/grapevine`, `docs/types`, `docs/dns`,
`docs/stenzil`, `docs/webengine`, `docs/kiwipress`); it names
`docs.kiwiengine.org` as planned in text only. KiwiPress destinations are the
repository package and npm; `kiwipress.citrusworx.com` is rendered as text
marked planned. `check-content.mjs` now fails if a built page links to any host
in the explicit unresolvable blocklist. **Severity: high (dead links);
resolved in code, DNS remains a separate human/infrastructure task.**

### 8.4 Renderer escaping (should-fix, repaired)

`front/scripts/render-library-pages.mjs` interpolated `entry.version`,
`item.source`, `item.partial` and the page path without escaping; a crafted
register value survived as raw `<script>` markup. Every interpolation now goes
through text, attribute or comment escaping, URLs are restricted to
`http(s)`, `/` or `#`, and the partial name is stripped to a filename token.
**Severity: medium (source is trusted today, but the file is edited by people);
resolved.**

### 8.5 `og.png`, favicon and stale screenshots (should-fix, repaired)

`front/public/og.png` was missing. It is now generated at 1200x630 from the
committed dark-theme tokens by `design/og.mjs` (root Playwright only). The
favicon is a provisional geometric mark built from the theme tokens; no
designed brand mark exists yet and that remains open. The previous
`phase3-*` captures predate the corrected copy and were not evidence for the
current build. Phase 4.1 captures are dated
`phase4.1-2026-12-25-<route>-<theme>-<width>.png` under
`design/review/phase4.1-2026-12-25/`, with the report
`design/review/phase4.1-2026-12-25-report.json`. **Severity: medium (evidence
hygiene); resolved for this phase.**

### 8.6 Other Phase 4.1 repairs

- `vite.config.ts` writes generated library pages only when
  `command === "build"`; `vite dev` and `vite preview` no longer write into the
  source tree. Writes are atomic (temp file plus rename).
- `specimen.html` is no longer a Vite input. It was publicly served, unguarded
  and carried stale versions.
- Theme toggle renders one glyph at a time, binds `aria-pressed` to the actual
  mode, and its label states the action ("Switch to dark/light theme").
- Primary-nav links carry `aria-current="page"`; library pages mark Stack.
- Nested navigation landmarks are collapsed: the toggle is a button control and
  the mobile sheet is `role="presentation"` inside the one Primary landmark.
- `/seltzer/`'s published-version sentence was corrected against the manifest
  and changelog: the workspace manifest requires Node 24+, the `handler(config)`
  alias was removed in 0.12.0 (use `app.adapter(config)`), and 0.13.0 raised the
  runtime floor to Node 24+.
- The `/status/` provenance paragraph now says what is true: package versions
  come from the manifests, and the drift table reads `docs/status.json` too.
- The homepage no longer says the engine "composes" the libraries;
  `buildApplication()` is a resolved promise, so it says "would compose".
- `server/src/hosts.ts` adds host routing: `web.kiwiengine.org` serves,
  `docs.kiwiengine.org` 301s to `/docs/`, loopback serves, and an unknown Host
  301s to the canonical host. 7 unit tests run with `node --test`.

## 9. Hand-copied measurements, third instance (2026-12-26)

The first instance of this class was hand-copied package versions in
`front/src/content/stack.mjs` (section 8.1). The second was hand-copied external
host names that DNS did not resolve (section 8.3). The third is contrast ratios
copied out of the theme instead of read from it.

`front/src/theme-ext.css` carried four wrong ratios in comments:

| Location | Claimed | Computed |
| --- | --- | --- |
| light focus ring on `#20241F` bands | 9.10 | 8.83 |
| light focus ring on the `#121510` research band | 7.94 | 10.32 |
| dark focus ring on `#0A0C09` bands | 10.56 | 11.00 |
| dark error ink `#FF9B8A` on the page | 8.4 on Graphite | 7.73 on `#20241F`, 9.04 on `#121510` |

The `7.94` appears to be the neighbouring badge pair (`#3DDC84` on `#193022` =
7.91) copied from an adjacent line. All four errors were conservative or
ambiguous, so no contrast decision changed.

The class fix, not just the four instances:

- CSS comments no longer carry measured ratios; they state the WCAG threshold
  the decision depends on and the reason. `theme:verify` prints the ratios.
- The generated theme authoring rules (`design/*.theme.yaml`) and the
  `server/scripts/precompress.mjs` header lost their copied measurements in
  the same pass. The precompress comment claimed 117 kB brotli; the current
  stylesheet was 116 kB.
- `design/verify-theme.mjs` now parses the measured table in
  `design/README.md` and the pair blocks in `front/specimen.html`, recomputes
  every documented pair, and fails when a documented ratio differs by more
  than 0.05. It names the file, line, row and both values. A temporary README
  edit from `10.32` to `9.10` failed the check; restoring it passed.

Reported but not changed: the word "five" in the site title, hero, footer and
`design/og.mjs`, and the 592px hero measurement in `front/src/home.css`. No
script derives either number today, so the table guard does not own them; a
tier or layout change would still need a prose edit.

## 10. The `grape` CLI exits 0 without running through a symlink (2026-12-26)

**Library defect, pre-existing.** `libraries/grapevine/dist/bin/cli.js` runs the
program only under its main-module guard (`isMainModule()` at line 34; the
comparison is lines 35-36):

```js
const entry = process.argv[1];
return Boolean(entry) && import.meta.url === pathToFileURL(entry).href;
```

`import.meta.url` is the file the module was loaded from; `process.argv[1]` is
the path the caller typed. Through a symlink they differ, the guard is false,
the module body is skipped, and the process reaches the end of the file and
exits **0**. Nothing is printed, because nothing ran.

Verified against the built 0.4.0 CLI with one invalid config (a `provider` value
the schema rejects):

| Invocation | Output | Exit |
| --- | --- | --- |
| `node ./libraries/grapevine/dist/bin/cli.js validate -c <bad>` | `provider: Invalid input: expected "digitalocean"` | 1 |
| `node ./node_modules/@citrusworx/grapevine/dist/bin/cli.js validate -c <bad>` | none | 0 |
| `./node_modules/.bin/grape validate -c <bad>` | none | 0 |

**Impact.** The two failing rows are the two shapes a script normally uses — a
`node_modules/.bin` shim, or an explicit path under `node_modules`. Any script,
Makefile target, `package.json` script or CI gate in that shape returns success
without validating or planning. A CI gate is the sharp edge: a config that does
not parse passes the gate, so the gate reports green while proving nothing.
Locally it looks like `validate` is quiet and fast, which is why the defect
survived.

**Status.** Pre-existing, not introduced by the KiwiEngine deployment pack, and
already recorded in `docs/webengine/todo-course/glossary.md` ("The npm
`.bin/grape` symlink exits without printing."). The KiwiEngine pack's runbook
therefore uses the real path only, `node ./libraries/grapevine/dist/bin/cli.js`,
and its README carries the warning and this table.

**Proposed fix — not applied, requires its own authorization.** Compare resolved
paths instead of the raw argument, in `dist/bin/cli.js` (and the `src/bin/cli.ts`
it is built from):

```js
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

function isMainModule() {
    const entry = process.argv[1];
    if (!entry) return false;
    try {
        return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
    } catch {
        return false;
    }
}
```

The `try/catch` covers a deleted or unreadable entry. This changes a published
library's entry point, needs a test (real path, symlinked `node_modules` path,
`.bin` shim, missing argument), a rebuild of `dist/`, a version bump and a
release. Not proposed as part of this documentation pass, and `libraries/` was
not modified.

## 11. The bootstrap documented a registry login it never performed (2026-12-26)

**Blocking, repaired in the deployment pack only.** Found while preparing the
first `apply`. Recorded after the change, so this section states the defect, the
fix and what remains unverified.

### 11.1 The gap

`apps/kiwiengine/grape/scripts/bootstrap.sh` carried this comment at the pull
step:

```sh
# No `|| true` on pull: an image that cannot be fetched means the deploy cannot
# succeed. A private registry needs `docker login` on the host first.
docker compose pull
```

The comment named the requirement and nothing performed it. `REGISTRY_USERNAME`
and `REGISTRY_PASSWORD` did not exist in the `.env` contract, `stack/.env.example`
had no entry for them, and `bootstrap.sh` went straight from
`docker compose config` to `docker compose pull`.

The image this pack deploys,
`registry.digitalocean.com/kiwiengine/kiwiengine-site:phase5b-2026-12-26`, is in
a **private** DigitalOcean registry, so an unauthenticated pull returns
`unauthorized`. **Had `apply` run, the tags, SSH key, VPC, droplet and firewall
would all have been created, and the failures would have appeared at the pull —
leaving a billable droplet with a stopped stack.** The bootstrap's teardown path
handles a failed pull inside the run, but it cannot undo the droplet: recovery
is `grape destroy`, and the operator pays for the interval in between.

### 11.2 The credentials are only available at creation

On the DigitalOcean API version this pack targets, both plausible read
endpoints return **404**:

| Request | Result |
| --- | --- |
| `GET /v2/registry/<name>/docker-credentials` | 404 |
| `GET /v2/registry/<name>/credentials` | 404 |

The registry's docker credentials therefore exist only in the **`POST
/v2/registry` creation response** (`credentials.username`,
`credentials.password`). They cannot be retrieved later. That is an operational
constraint on any future redeploy: a lost or discarded pair must be regenerated,
and a rebuilt environment has to be handed the same values through
`stack/.env` rather than re-read from the API. It also means this class of
defect is invisible to a check that asks the API whether the credentials exist —
the API will not answer.

They are registry-scoped docker credentials, not an account API token. `DO_TOKEN`
is the project-scoped provisioning token and cannot stand in for them.

### 11.3 The fix

`scripts/bootstrap.sh` now has a registry stage between the env guard and the
pull, and a login as part of the Docker stage:

- The registry host is the first path segment of `REGISTRY_IMAGE`.
- For `registry.digitalocean.com` only, both credentials are required and must
  not still match `REPLACE_*` / `*REPLACE_WITH*`.
- Missing or placeholder values fail **before Docker is installed** and before
  any pull is attempted, with a message that names
  `apps/kiwiengine/grape/stack/.env`.
- Any other host (Docker Hub, GHCR) keeps working with no credentials.
- The login passes the password on **stdin**
  (`printf '%s' "$REGISTRY_PASSWORD" | docker login "$host" --username
  "$REGISTRY_USERNAME" --password-stdin`), so it never reaches `argv`, `ps` or
  the log. No error path prints the value, and the script now forces `set +x`
  before sourcing `.env` in case cloud-init hands down an exported `SHELLOPTS`
  with `xtrace`.
- A rejected login aborts the run with `fail`, which is the same non-zero exit
  an operator already expects.

The ordering is the point: the failure that used to arrive after the droplet
existed now arrives in the credential check, which runs before anything is
installed or created on the host.

### 11.4 Verification and what is still unverified

Verified locally: `bash -n` on the script; two stubbed runs (missing
`REGISTRY_USERNAME`, then placeholder values) with a `docker` stub that records
invocations, both exiting non-zero with a message naming `stack/.env` and neither
reaching `pull`; `docker compose config` against the stack; and `grape validate`
against `grape.config.yaml`.

Not verified, and not claimed: no `plan`, `apply`, `destroy` or `status` was
run, so the login has never executed against the real registry, and the first
real `docker compose pull` on a droplet is still the proof. The success path
(login accepted, pull succeeds) is unexercised.

### 11.5 One outstanding operator action

Checked on 2026-12-26 without reading any value: the operator's
`apps/kiwiengine/grape/stack/.env` holds five keys — `REGISTRY_IMAGE`,
`ACME_EMAIL`, `TRAEFIK_HOST`, `CANONICAL_ORIGIN`, `DOCS_HOST` — and neither
`REGISTRY_USERNAME` nor `REGISTRY_PASSWORD`. The image reference is already the
private DigitalOcean one.

So the defect is fixed but the deploy is not yet unblocked: with this script the
first `apply` stops at stage 3 with the message naming `stack/.env`, which is the
correct and cheap place to stop. The two lines have to be added by the operator
(that file is theirs and was not edited here). If the pair was never captured
from the creation response, it cannot be fetched from the API (11.2) and must be
regenerated.

## 12. The `web` root was still branded as the umbrella (2026-12-26)

**Copy defect, repaired, guarded.** After the split into `kiwiengine.org`,
`web.kiwiengine.org` and `docs.kiwiengine.org`, the `web` root kept the umbrella
brand. The host model is: KiwiEngine is the umbrella, WebEngine is the web
family, and each root names its own site.

### 12.1 What the web root said

- `front/partials/nav-web.html` rendered the brand text `KiwiEngine` and
  `aria-label="KiwiEngine home"` in the top navigation and again in the mobile
  sheet.
- `front/partials/footer-web.html` used the same brand and `aria-label`.
- Every title on the root read `X — KiwiEngine`; the homepage title was
  `KiwiEngine — five libraries, one engine.`, which made the umbrella look like
  the site.
- `SITES.web.name` in `front/src/site.config.mjs` was `KiwiEngine`, so
  `og:site_name` on every indexable page named the umbrella, and the route
  table's descriptions said "KiwiEngine is the WebEngine home." The homepage
  meta description repeated the same inverted sentence.

The titles are also the route table's titles: the eight library pages take
theirs from `detail.title` in `front/src/content/stack.mjs`, so a title could
not be corrected in the page template alone. The error document was one shared
constant for all three roots, so it could not carry a per-root brand either.
Both were restructured rather than string-patched.

### 12.2 The inverted footer sentence

`front/partials/footer-web.html` ended with:

> KiwiEngine is the public face of WebEngine.

That reverses the host model: the umbrella is not a face of one family. It now
reads:

> WebEngine is the web family of KiwiEngine, and KiwiEngine is the umbrella over
> the families.

The same block keeps a visible `KiwiEngine` link to `https://kiwiengine.org/`,
and the `web` footer copyright now names WebEngine. The `umbrella` and `docs`
partials, route tables and titles were not changed; `Documentation — KiwiEngine`
remains correct on the docs host.

### 12.3 The guard

`front/scripts/check-content.mjs` gained a brand check (item 20 in its header
list). For every built page it asserts:

- each `nav-brand` anchor's visible text is `WebEngine` on the `web` root and
  `KiwiEngine` on the `umbrella` root — this covers the top nav, the mobile
  duplicate and the footer brand, because all three use `nav-brand`;
- every `web` `<title>` ends with `— WebEngine`, with one named exception: the
  homepage must equal its configured `WebEngine — five libraries, one engine.`,
  which is the title the editorial brief fixes;
- no `web` `<title>` matches `KiwiEngine`, and `og:site_name` is `WebEngine`
  wherever the tag is emitted (the `404` is `noindex` and carries no SEO tags);
- the `umbrella` titles still name KiwiEngine and never WebEngine.

A failure names the root and route, the offending string and the built file, so
a reviewer does not have to search for it. Demonstration: reverting the Stack
title in `front/stack/index.html` and the route table to `Stack — KiwiEngine`,
rebuilding only the `web` root, produced:

```
Content check failed:
  - brand (web:/stack/): <title> names the umbrella instead of the site: "Stack — KiwiEngine" (dist/web/stack/index.html)
  - brand (web:/stack/): <title> "Stack — KiwiEngine" does not end with "— WebEngine" (dist/web/stack/index.html)
```

The source and route table were restored and all three roots rebuilt before the
final check.

### 12.4 Verification

- `yarn workspace @citrusworx/kiwiengine-front typecheck` — exit 0.
- `yarn workspace @citrusworx/kiwiengine-front build` — exit 0; content check
  passed (18 pages, 3 roots, 10 manifests).
- `grep` over `front/dist`: no `web` title ends `— KiwiEngine` (0 files), no
  `web` page renders `<span logo="text">KiwiEngine</span>` (0 files); all 14
  `web` titles name WebEngine and all 13 `og:site_name` values are `WebEngine`.
  `dist/umbrella` and `dist/docs` still carry `— KiwiEngine` titles and the
  KiwiEngine brand.
- `yarn workspace @citrusworx/kiwiengine-front theme:check` — exit 0.
- The built site was served locally on port 3811 and requested by `Host`
  header: `web.kiwiengine.org` returned `WebEngine — five libraries, one
  engine.`, `Stack — WebEngine` and `Page not found — WebEngine`;
  `kiwiengine.org` returned `KiwiEngine — software engines and libraries.` and
  the KiwiEngine brand; `docs.kiwiengine.org` returned
  `Documentation — KiwiEngine`.

### 12.5 Copy that still speaks as the umbrella

Left in place because the repair was limited to the brand surfaces listed
above, and recorded here so it is a known observation rather than a surprise:

- `front/index.html:28` — the hero eyebrow reads `KiwiEngine / the WebEngine
  home`. On the WebEngine host that still frames the umbrella as the site.
- `front/stack/index.html:39` — the catalog caption reads `KiwiEngine packages
  and the engine`. The packages are WebEngine packages.

Neither is checked by the new guard; both are copy decisions for the owner.

## 13. The wildcard record made the legacy names reachable but unserved (2026-12-26)

**Configuration defect, repaired in the deployment pack only.** Not deployed,
not restarted, no DNS record changed, no token read.

### 13.1 What the wildcard changed

The `*.kiwiengine.org` wildcard record now points every name at the droplet.
Before it existed, the five retired library hostnames —
`juice`, `sigjs`, `seltzer`, `nectarine` and `grapevine` — returned NXDOMAIN. A
name that does not resolve is a clearly broken name.

With the wildcard they resolve, so a client completes TCP and starts a TLS
handshake. Traefik has neither a router nor a certificate for those names, so the
handshake fails against the default certificate. That is a worse failure than
NXDOMAIN: the name looks live and then errors, and it cannot be mistaken for a
retired name. The wildcard did not create serving; it moved the failure later.

### 13.2 The repair

`apps/kiwiengine/grape/stack/traefik/dynamic/routes.yml.tmpl` gains a
`legacy-redirect` `redirectRegex` middleware, and
`apps/kiwiengine/grape/stack/docker-compose.yml` gains a `legacy` router on the
`site` service:

| Host | Permanent target |
| --- | --- |
| `juice.kiwiengine.org` | `https://web.kiwiengine.org/juice/` |
| `sigjs.kiwiengine.org` | `https://web.kiwiengine.org/sigjs/` |
| `seltzer.kiwiengine.org` | `https://web.kiwiengine.org/seltzer/` |
| `nectarine.kiwiengine.org` | `https://web.kiwiengine.org/nectarine/` |
| `grapevine.kiwiengine.org` | `https://web.kiwiengine.org/grapevine/` |

The path and query are preserved:
`https://juice.kiwiengine.org/getting-started` becomes
`https://web.kiwiengine.org/juice/getting-started`, and
`https://sigjs.kiwiengine.org/a/b?x=1` becomes
`https://web.kiwiengine.org/sigjs/a/b?x=1`. The regex is anchored and escapes the
dots, so `web.kiwiengine.org`, `eviljuice.kiwiengine.org` and
`juice.kiwiengine.org.evil.com` do not match. The redirect is terminal; no
request reaches the `site` container.

**Superseded by section 14.** Preserving the path produced a 301 to a 404 on the
live stack. The replacement no longer emits the path or query.

### 13.3 `HostRegexp` does not yield ACME domains

This is the part that makes the difference between a router that works and one
that still fails the handshake. Traefik's certificate resolver derives domains
from `Host` and `HostSNI` matchers only, or from an explicit `tls.domains` list;
it does **not** infer them from `HostRegexp` (confirmed against the Traefik
documentation and the project's own forum answers, not against a running
instance). A `HostRegexp`-only router with `tls.certresolver` therefore matches
requests but has no certificate for the matched name, which reproduces the
original handshake failure.

The router consequently lists all five names under `tls.domains`, which is what
produces the five additional certificate orders. That is also the honest count:
five legacy names, five new certificates, on top of the four the served names
already hold.

### 13.4 What is verified and what is not

Verified locally, without Docker or Traefik: both files parse with the
repository's `js-yaml`; the parsed `legacy-redirect` middleware and `legacy`
router labels are as intended; the redirect regex and the `HostRegexp` pattern
were exercised against the five names plus the negative cases above. `grape
validate` against `grape.config.yaml` still passes, which proves the unchanged
blueprint still parses next to the edited stack files.

Not verified: no Traefik instance evaluated the rule, so router priority, the
actual `tls.domains` certificate orders, the 301 status line and the composed
`Location` header are unproven at runtime. No deploy, restart, image build or DNS
change was performed.

## 14. The legacy redirect preserved paths that do not exist (2026-12-26)

**Configuration defect, repaired in the deployment pack only — template and docs
only.** Nothing was deployed or restarted, no token was read, no DNS record was
changed.

### 14.1 What was observed on the live stack

The `legacy-redirect` middleware from section 13 was live and did what it was
written to do. Without a path it was correct:

```
https://juice.kiwiengine.org/  ->  301  https://web.kiwiengine.org/juice/
```

With a legacy path it still answered 301, and the destination returned 404:

```
https://juice.kiwiengine.org/getting-started
  -> 301 -> https://web.kiwiengine.org/juice/getting-started
  -> 404
```

The redirect never failed. It faithfully carried a path to a page that does not
exist. Section 13.2 treated path preservation as a feature; that was the defect.

### 14.2 Why no target page exists

The retired library sites were **multi-page**. Their public routes included
`/reference`, `/themes`, `/demos`, `/playground` and `/getting-started` (each
library had its own set). The WebEngine site that replaced them has exactly **one
page per library** — `/juice/`, `/sigjs/`, `/seltzer/`, `/nectarine/`,
`/grapevine/`, generated from the library register.

The two route sets therefore intersect only at the bare host. Any path the old
site served is a 404 on the new one, so path preservation guaranteed a dead end
for every deep link a reader actually had bookmarked. A 301 to a 404 is worse
than a 301 to the entry page: it looks like a working migration and then fails,
and the 301 is cached, so the failure sticks.

### 14.3 The decision

The path and query are **discarded**. Every legacy URL on the five hosts lands on
its library entry page:

| From | To |
| --- | --- |
| `juice.kiwiengine.org/anything?...` | `https://web.kiwiengine.org/juice/` |
| `sigjs.kiwiengine.org/anything?...` | `https://web.kiwiengine.org/sigjs/` |
| `seltzer.kiwiengine.org/anything?...` | `https://web.kiwiengine.org/seltzer/` |
| `nectarine.kiwiengine.org/anything?...` | `https://web.kiwiengine.org/nectarine/` |
| `grapevine.kiwiengine.org/anything?...` | `https://web.kiwiengine.org/grapevine/` |

`stack/traefik/dynamic/routes.yml.tmpl` keeps the anchored, host-restrictive regex
and `permanent: true`; only the replacement changed, from
`https://web.kiwiengine.org/${1}/${3}` to `https://web.kiwiengine.org/${1}/`. The
regex still captures the path in groups 2 and 3, but the replacement emits
neither.

The trade-off, stated plainly: **legacy deep links are not preserved.** A reader
following `juice.kiwiengine.org/reference` arrives at the Juice entry page and
navigates from there instead of landing on a 404. The entry page is the closest
honest destination the current site has, and reaching it costs one click rather
than a dead end.

### 14.4 Fragments cannot be preserved

A fragment (`#anchor`) is not carried by the redirect and could not be. It never
reaches the server, so Traefik's `redirectRegex` never sees it, and the browser
drops it when it follows the 301. Preserving an anchor was never possible, with
or without the path; the comment in `routes.yml.tmpl` says so rather than
implying it survives.

### 14.5 What is verified and what is not

Verified locally, without Docker or Traefik: both edited files parse with
`js-yaml`; the composed replacement was exercised for
`https://juice.kiwiengine.org/getting-started`,
`https://sigjs.kiwiengine.org/a/b?x=1` and `https://grapevine.kiwiengine.org/`;
the regex still rejects `https://eviljuice.kiwiengine.org/` and
`https://juice.kiwiengine.org.evil.com/path`; and `grape validate` against
`grape.config.yaml` still passes.

Not verified: no Traefik instance evaluated the new replacement, so the live 301
`Location` header for a deep link is unproven at runtime. The observation in 14.1
is of the *old* rule; the fix is proven only against the regex and the rendered
template. No deploy, restart, image build or DNS change was performed.
