# Seltzer v1 readiness — Gate 0 / hardening batches H1–H5

Date: 2026-12-25 (0.13.0 audit); updated 2026-12-26 for the coordinated 1.0.0
release. Baseline: `9287f6d6` on `master`, with the release-train reconciliation
merged as `35b23e3a`, the 0.13.0 version cut merged as `60f63f6d`, and the 1.0.0
cut merged as `f13b1fc8`. Published npm `latest` is **1.0.0** (2026-12-26); the
workspace manifest matches. The earlier 0.13.0 tarball was verified on
2026-12-25.

Published npm `latest` is **1.0.0** (published 2026-12-26, `gitHead`
`f13b1fc8`). The 61-file tarball removes the deprecated `handler(config)`
alias, requires Node `>=24`, includes the MIT `LICENSE`, and its `dist` matches
this source tree. The earlier 0.13.0 publish (2026-12-25, `gitHead` `35b23e3a`)
remains historical; its `gitHead` pointed at the reconciliation merge before
the version-cut commit `03d56e0b`. Historical 0.12.x reconciliation remains in
[seltzer-release-checklist.md](./seltzer-release-checklist.md#published-012x-reconciliation-2026-12-25).

## Evidence and state

| Gate | State | Evidence / exit requirement |
| --- | --- | --- |
| G0: baseline and scope | PASS | At the 2026-12-25 audit, source manifest and published `latest` were both 0.13.0; audited source, docs, release checklist, package workflow, registry metadata, and packed 0.13.0 tarball on 2026-12-25. Baseline is `9287f6d6` on `master`. The tarball's `dist` matches the source cut; only the `gitHead` provenance caveat remains. The coordinated 1.0.0 release followed and was published on 2026-12-26 (see below). |
| G1: request correctness | PASS on Node 24.24.0 and 26.15.1 | H1 fixes own-property validation, query/parameter special names, and case-insensitive exact JSON / structured `+json` matching. The full Seltzer suite runs green on WSL 2 with loopback available. Evidence is limited to this host. |
| G2: replay safety | PASS locally (scoped) | Opt-in replay with a resolved principal/tenant scope, versioned canonical fingerprints and scoped storage keys, opaque lease tokens required by `complete`/`release`, and bounded admission with a capacity outcome (503). Cached replay excludes 401/403/429, and duplicate `Idempotency-Key` header lines are rejected before any reservation. No exactly-once claim. Exit requirement: durable store responsibilities stay with the host. |
| G3: public API | PASS on Node 24.24.0 and 26.15.1 | Client response decoders and the route/adapter v1 contract are documented. `src/core/public-api.types.test.ts` freezes the public request/route/option/response/client/idempotency/pipeline type imports and every public error class through `tsconfig.types.json`. `src/core/public-api.conformance.test.ts` freezes the exact runtime root export set, constant values, error classes/codes/fields, outbound client surface and error mapping, and compatibility fixtures for the Emerging `MemoryIdempotencyStore` / `init({ idempotency })` / `.adapter()` / `.replace("validate")` / `generateRoutes` surfaces. |
| G4: HTTP failure semantics | PASS on Node 24.24.0 and 26.15.1 | Response status/header validation, serialize-before-settlement, body suppression, and CORS preflight/credential rules are covered. `src/core/http-failure.conformance.test.ts` covers malformed request targets (400, fixed origin, `Host` ignored for routing, doubled-slash parsing), chunked body over-limit (413) and exact-limit (200), silent client disconnect mid-body while the server survives, disconnect during an in-flight idempotent handler with cached replay, and skipping a wire write after abort while still caching the response for retry without a duplicate handler call. |
| G5: host lifecycle | PASS | `libraries/seltzer/README.md` documents receiving vs handler deadlines, graceful drain, cancellation, and the host-owned TLS recipe. `src/core/lifecycle.conformance.test.ts` verifies the Node `>=24` manifest floor, no runtime dependencies, receiving deadlines returning 408 for partial headers/body while an in-flight slow handler returns 200, and graceful drain with `server.close()` + `closeIdleConnections()`. `.github/workflows/seltzer-package.yml` runs the matrix on Node 24 and 26; local verification passed on Node 24.24.0 and 26.15.1. Hosted CI run 51851826018 on merge commit `2fad9283` passed `verify (24)` and `verify (26)`; the post-publish merge run 51884884786 on `240ccdda` also passed both jobs. |
| G6: WebEngine consumers | PASS locally (scoped) | The approved scope is Nectarine-generated reads and writes. `bash libraries/seltzer/test/packed-nectarine.sh` passed all 9 Node tests on Node 24.24.0 after the H1–H5 changes. Corner Slice checkout and KiwiPress adapter compatibility were not verified in this scope. For v1, this local packed-Nectarine run is the accepted consumer evidence; it is not a hosted CI job. |
| G7: package and CI | PASS | `yarn install --immutable` passes (only the existing peer-dependency warning). `yarn verify:seltzer` passes typecheck, build, 208/208 tests across 22 suites, and `npm pack --dry-run` on Node 24.24.0 and Node 26.15.1. Dependency and license audit: Seltzer has no runtime dependencies; direct devDependencies are `@types/node` (MIT), `ts-node` (MIT), `typescript` (Apache-2.0), and `vitest` (MIT). `libraries/seltzer/LICENSE` is MIT and the package manifest declares `"license": "MIT"`; the pack check includes the license file. Hosted CI run 51851826018 on merge commit `2fad9283` passed `verify (24)` and `verify (26)`; the post-publish merge run 51884884786 on `240ccdda` also passed both jobs after the lockfile correction. |
| G8: release approval | PASS (0.13.0 and 1.0.0 released) | Policy decisions approved 2026-12-25: stable/emerging/non-goal matrix, `0.13.0` minor with migration notes, Node `>=24`, MIT license, host-owned TLS, and document-only 0.12.1 reconciliation. Nectarine 0.9.0 and Seltzer 0.13.0 were published. WebEngine 0.3.3 and KiwiPress 1.0.3 were cut from the same train but never published and are superseded. On 2026-12-26 the maintainer approved and published the phase 3 train: Seltzer 1.0.0, WebEngine 0.3.4, and KiwiPress 1.0.4. |

## Approved decisions and release-train hold (2026-12-25)

The maintainer approved these release decisions on 2026-12-25:

- **License:** MIT. `libraries/seltzer/LICENSE` and `"license": "MIT"` are required.
- **Node floor:** keep `engines.node >=24`. Published 0.13.0 requires Node 24+.
- **API classifications:** keep the current Stable/Emerging/Draft/Non-goal matrix. Client, server idempotency, replacement `validate`, and `adapter()` stay Emerging.
- **Semver:** `0.13.0` is a minor release. It includes the alias removal, Node floor, idempotency store contract changes, and credentialed CORS behavior with the existing migration notes.
- **TLS:** native HTTPS `listen` remains a non-goal. Hosts mount `app.handler()` on `https.createServer`.
- **Published 0.13.0:** source and npm match. Historical 0.12.1 docs-only reconciliation is recorded in the release checklist.
- **Release train:** Nectarine 0.9.0 and Seltzer 0.13.0 were published. WebEngine 0.3.3 and KiwiPress 1.0.3 were cut and remained unpublished; the 2026-12-26 train superseded them and was published.

### Release-train evidence

| Package | Manifest on 2026-12-25 | npm latest | Consequence |
|---|---:|---:|---|
| `@citrusworx/seltzer` | 0.13.0 | 0.13.0 | Published 0.13.0. |
| `@citrusworx/nectarine` | 0.9.0 | 0.9.0 | Published 0.9.0. |
| `@citrusworx/webengine` | 0.3.3 | 0.3.2 | 0.3.3 cut remains unpublished. |
| `@citrusworx/kiwipress` | 1.0.3 | 1.0.2 | 1.0.3 cut remains unpublished. |

The 2026-12-25 cut consumed every pending changeset. Seltzer 0.13.0 is published; WebEngine 0.3.3 and KiwiPress 1.0.3 were never published and were superseded on 2026-12-26.

## Coordinated 1.0.0 release (2026-12-26)

The maintainer approved the phase 3 cut on 2026-12-26. `yarn changeset version`
consumed the coordinated Seltzer major changeset and the WebEngine/KiwiPress
dependent patch changesets:

| Package | 2026-12-25 manifest | 2026-12-26 manifest | npm latest | State |
|---|---:|---:|---:|---|
| `@citrusworx/seltzer` | 0.13.0 | 1.0.0 | 1.0.0 | Published 2026-12-26, `gitHead` `f13b1fc8`. |
| `@citrusworx/webengine` | 0.3.3 | 0.3.4 | 0.3.4 | Published 2026-12-26; Seltzer dependency range `^1.0.0`. |
| `@citrusworx/kiwipress` | 1.0.3 | 1.0.4 | 1.0.4 | Published 2026-12-26; Seltzer dependency range `^1.0.0`. |

The never-published 0.3.3 and 1.0.3 cuts are superseded. Seltzer 1.0.0 is a
stability declaration with no API break from 0.13.0. All three were published
on 2026-12-26: Seltzer 1.0.0 at 19:21Z, KiwiPress 1.0.4 at 19:21Z, and
WebEngine 0.3.4 at 19:23Z, all from `gitHead` `f13b1fc8`. No git tag was
created.

Cut validation on Node 24.24.0:

- `yarn install --immutable` passed (existing peer-dependency warning only).
- `yarn verify:seltzer` passed typecheck, build, 208/208 tests across 22 suites, and a pack dry-run of `@citrusworx/seltzer@1.0.0` (61 files, MIT `LICENSE`).
- `yarn workspace @citrusworx/webengine typecheck` and `test` passed (58/58 tests across 6 files).
- `yarn workspace @citrusworx/kiwipress build` and `test` passed (133/133 tests across 31 files).
- `bash libraries/seltzer/test/packed-nectarine.sh` passed 9/9 Node tests. This remains local evidence because the script needs npm access and loopback HTTP and is not a hosted CI job.
- `node scripts/check-status.mjs --offline` passed (registry check skipped; `docs/README.md` matrix current) and `git diff --check` passed.
- Hosted CI: the cut PR run `51992788349` passed `Verify Seltzer package` on Node 24 and 26 but failed only `Check changeset status` because the single-commit cut has no deleted `.changeset/*.md` in the final diff; the post-merge master run `51992882147` passed `verify (24)` and `verify (26)`. `yarn changeset status` remains expected red after consuming all changesets.

## v1 contract freeze (1.0.0, approved 2026-12-25)

The maintainer approved the Seltzer 1.0 policy on 2026-12-25:

- **Release scope:** Seltzer `1.0.0` is a stability declaration, not a new API break. It freezes the current **Stable** rows in [seltzer-status.md](./seltzer-status.md) for the 1.x line. No public API is removed, renamed, or changed in the 1.0.0 cut.
- **1.x compatibility promise:** a breaking change to a documented Stable export requires a major release (`2.0.0`). Additive public APIs are minor releases; fixes and docs/tooling changes are patches.
- **Excluded from the promise:** the four **Emerging** matrix rows stay outside the 1.x compatibility promise and may change in a minor release: `Server idempotency`, `Replacement validate`, `client.* + HttpError`, and `app.adapter()`. Draft, Not yet, and Non-goal rows remain outside the promise as well.
- **Unchanged policy:** Node `>=24`, MIT license, zero runtime dependencies, host-owned TLS (native HTTPS `listen` remains a non-goal), and the other non-goals remain unchanged.
- **Packed Nectarine consumer gate:** the local `packed-nectarine.sh` run on Node 24 is accepted as the v1 evidence. It stays a local pre-publish gate and is not added to hosted CI; this limitation is recorded below.
- **Release train:** the coordinated release (2026-12-26) is Seltzer `1.0.0` with WebEngine `0.3.4` and KiwiPress `1.0.4`; the never-published `0.3.3`/`1.0.3` cuts are superseded. All three were published on 2026-12-26.

### 1.0.0 release notes

Seltzer 1.0.0 is a stability declaration, not a new API break. The Stable HTTP core, routing, parsing, response, generate-routes, CORS, and no-arg handler contracts documented at 0.13.0 are frozen for 1.x. Existing 0.13.0 consumers on Node 24+ can upgrade without code changes. The Emerging client, server idempotency, replacement `validate`, and `adapter()` surfaces remain outside the 1.x compatibility promise. Node `>=24`, the MIT license, zero runtime dependencies, and the existing non-goals (including host-owned TLS) are unchanged. The 0.13.0 migration notes still apply.

## Baseline and validation history

Baseline full suite (2026-12-22): 165 tests, 58 passed, 107 failed, 3 unhandled
errors; HTTP connections were denied by the Windows sandbox (`EACCES` on
loopback). This was not evidence of 107 independent product regressions. After
H1, the targeted offline suite passed (6 files, 38 tests, including 10 new
regressions) and both TS checks and the package build passed. Subsequent WSL 2
verification completed successfully: baseline 165/165 tests across 17 suites;
H1 candidate 175/175 tests across 18 suites; H2 candidate 194/194 tests across
18 suites. Typecheck, build, and package verification passed. The H3–H5
candidate runs 208/208 tests across 22 suites on Node 24.24.0 and 26.15.1, with
immutable install, typecheck, build, and pack check passing. On Node 24.24.0,
the packed Nectarine consumer gate passed 9/9, `node scripts/check-status.mjs
--offline` passed, and `git diff --check` passed. The 208-test result includes
all H1/H2/H3/H4/H5 conformance and type-freeze tests added in this pass.

## H1 changes and compatibility

- A required JSON field must be an own property, not inherited from its prototype.
- Query and route param maps preserve special property names without invoking
  object prototype setters; duplicate query parameters still use the last value.
- Media type matching ignores case and parameters, recognizes `+json`, and does
  not interpret `application/json-seq` as ordinary JSON. This is a behavior change
  for consumers intentionally relying on raw structured JSON text; migration is
  recorded in the 0.13.0 changelog entry ([CHANGELOG.md](../../libraries/seltzer/CHANGELOG.md)).
- Memory replay snapshots copy bytes and continue bounded expiry sweeps across
  calls instead of repeatedly inspecting only the first 32 live records.
- Auth documentation warns about replay before `handle`. This is guidance, not a
  runtime fix for authenticated replay. CI filters include docs-drift inputs.

## H2 changes and compatibility

- Builtin replay is opt-in. `Seltzer.init()` alone no longer reserves or replays
  POST/PATCH; enable it with an `idempotency` object whose `scope` resolves
  `{ principalId, tenantId? }`. An unresolved scope is a controlled 500.
- `IdempotencyStore.begin` returns an opaque lease token; `complete` and
  `release` require it and no-op on a stale token. `begin` may return
  `capacity`, which the pipeline maps to 503.
- `MemoryIdempotencyStore` admits a bounded number of records, live pending
  reservations, and cached response bytes. Expired entries are swept before
  capacity rejection; live records are never evicted.
- Cached replay excludes 401, 403, and 429 so a corrected credential or later
  retry is not answered from a stored denial. Duplicate `Idempotency-Key` header
  lines are rejected with 400 before any reservation.
- Storage keys and request fingerprints carry version markers, so an upgrade can
  invalidate stored entries deliberately instead of colliding with them.
- TTL policy: an in-flight reservation expires `ttlMs` after `begin`; a completed
  response starts a fresh window of the same length. This is intentional and is
  documented in the package README.
- Migration is recorded in the 0.13.0 changelog entry ([CHANGELOG.md](../../libraries/seltzer/CHANGELOG.md)).

## H3–H5 changes and compatibility (2026-12-25)

- **Request target parsing (H3).** `src/pipeline/request-target.ts` parses
  origin-form, absolute-form, and asterisk-form targets. Origin-form targets
  parse against the fixed constant `http://seltzer.invalid`, so the request
  `Host` header cannot change the URL origin and a leading `//` remains a path
  instead of becoming protocol-relative. A target the parser cannot read is a
  controlled 400 `{"error":"Malformed request target"}` before routing, with no
  handler call and no error log. Idempotency query canonicalization uses the same
  parser.
- **Client disconnect handling (H4).** `parseStage` maps an aborted body read to
  an internal `RequestAbortedError` (`req.aborted`, `ECONNRESET`, or the
  Node `"aborted"` error on a destroyed request). `Pipeline.run` returns
  silently on that signal without logging or writing a response. A handler that
  finishes after the client disconnects still settles idempotency: the response
  is cached, and `writePreparedResponse` skips the wire write when the response
  is destroyed, ended, or has headers sent. A client retry replays the cached
  response without calling the handler twice.
- **Public API freeze (G3).** `src/core/public-api.types.test.ts` is included in
  `tsconfig.types.json` alongside `handler.types.test.ts`, so `yarn typecheck`
  checks both the source and the public type freeze. The runtime export set and
  Emerging compatibility fixtures live in `public-api.conformance.test.ts`.
- **Host lifecycle (G5).** The package README now documents receiving deadlines
  (`headersTimeout`/`requestTimeout`/`keepAliveTimeout` and Node's
  `connectionsCheckingInterval`) versus the host-owned handler deadline, graceful
  drain (`server.close`, `closeIdleConnections`, `closeAllConnections`),
  cancellation semantics, and the bring-your-own-`https.Server` recipe. The
  `Seltzer Package` workflow verifies Node 24 (minimum supported runtime) and
  Node 26 (current LTS) on each run.
- **Version reconciliation (G0/G7).** `docs-drift.test.ts` uses published
  version `1.0.0`. Standalone consumer pins and `examples/todo-app` (including
  its regenerated `package-lock.json` with the real 1.0.0 integrity) point at
  the published tarball. Source-tree and published documentation agree on
  1.0.0; the tarball removes `handler(config)` and requires Node `>=24`.

## Stop-the-release decisions (recommended defaults)

1. **Idempotency policy:** H2 implemented app/listen-level opt-in only. Enabled
   replay requires a resolved `{ principalId, tenantId? }` scope; auth and
   authorization should run in `before("idempotency", …)`. Storage keys include
   a version marker, tenant/principal scope, method, route pattern or path, and
   client key without credential strings or raw tokens. Request fingerprints now
   include a version marker, method, route pattern, path, canonical duplicate-aware
   query, normalized content type, and SHA-256 of raw body bytes.
2. **Reservation ownership:** H2 introduced opaque lease tokens on successful
   atomic `begin`; `complete`/`release` require the token so stale owners cannot
   settle newer reservations. `MemoryIdempotencyStore` now has bounded admission
   (`maxRecords`, `maxPendingRecords`, `maxCachedResponseBytes`), sweeps expired
   entries before capacity rejection, reports capacity, and does not evict live
   pending or completed records. This is an intentional pre-v1 breaking change to
   the Emerging custom-store interface.
3. **Wire response settlement:** H3 validates response status and headers and
   serializes the body before idempotency completion. Failures before bytes are
   sent become a controlled 500 and release idempotency reservations instead of
   caching a response that never succeeded. Pipeline short-circuit semantics are
   documented: short-circuit jumps directly to builtin `send` and skips
   intervening hooks, including `before("send")`.
4. **CORS:** H3 requires an explicit configured origin for credentialed CORS,
   preserves `Vary: Origin` alongside response `Vary`, and keeps disallowed or
   missing origins as "no CORS headers" rather than authentication failures.
   CORS remains transport policy, not auth.
5. **Client:** retain `unknown` as a safe default. Prefer an optional application
   decoder/parser returning inferred typed data, not an unchecked assertion
   presented as validation. Keep deadline and abort distinctions and no retries.
6. **Node policy:** the H4 source candidate raises Seltzer's runtime floor to
   Node `>=24`. Node 18 and 20 are outside their security windows by this v1
   candidate date, while local verification and package tooling evidence are on
   Node 24 and 26. Seltzer has no runtime dependencies, so the engine floor is the
   primary consumer compatibility change. Published 0.13.0 requires Node
   `>=24` and removes the alias. The floor was approved on 2026-12-25.
7. **Adapter and route contracts:** H4 documents `adapter()` as the stable
   options stash and records current route policy as the v1 contract:
   append-only registration, first exact duplicate wins, case-sensitive method
   matching, distinct trailing slashes, and last capture wins for duplicate
   parameter names. Keep Nectarine's compiler out of Seltzer.

## Release scope recommendation

Keep the original object route, structured ResponseData and named pipeline model.
Do not introduce Express middleware, built-in HTTPS, an ORM, form/multipart
parsers, schema engine, client retries, sessions or templating. Streaming and
WebSockets can remain later capabilities; neither is required to make the
bounded HTTP runtime v1. A release must specify which APIs receive semver
stability and whether any experimental APIs are excluded from that guarantee.
The [v1 contract freeze](#v1-contract-freeze-100-approved-2026-12-25) records those decisions for 1.0.0.

## Execution sequence

- H2: approve replay policy and custom-store lease contract; write direct and
  HTTP regressions first, then implement and document migration.
- H3: response correctness and error/transport completion; CORS policy and tests.
- H4: client decoder and route contract decisions; build consumer type fixtures.
- H5: lifecycle and Node matrix; packed artifact test, benchmarks with measured
  baseline (no arbitrary throughput target), dependency and license audit.
- H6: cross-library golden-path validation and CI, freeze API, release candidate.
- H7: inspect full monorepo changeset plan; explicit approval for version cut;
  rebuild and verify; separately authorize npm publication and update pins only
  after registry availability is verified.

### G6 evidence: packed Nectarine consumer

On Node 24.24.0, `bash libraries/seltzer/test/packed-nectarine.sh` passed all
nine Node tests after the H1–H5 changes. Run it from the repository root after
installing workspace dependencies. It needs npm access for consumer dependencies
and loopback HTTP. It builds and packs the workspace artifacts, installs them in
a disposable npm project, and verifies that WebEngine and the listener resolve
the same installed Seltzer package. The candidate carried version `0.12.0` when the first packed check ran;
the test does not use the published Seltzer package. The 2026-12-26 cut reran
the gate against packed workspace artifacts at Seltzer 1.0.0, WebEngine 0.3.4,
and the current Nectarine 0.9.0; all 9 tests passed.

WebEngine's public read/write helpers loaded the existing Nectarine YAML fixture.
The test covered a collection GET, a percent-decoded lookup, a missing-row 404,
POST validation (400 without a query), and successful POST, PUT, PATCH and
DELETE. It checked the response bodies and the compiled SQL and bound parameters
passed to a stub query adapter. This does not establish live database or driver
compatibility. The packed smoke check has not been run in hosted CI; the
approved v1 decision accepts this local run as the consumer gate evidence.

Hosted CI for the earlier cut gap is resolved: the readiness merge run
51851826018 passed on `2fad9283`, the cut merge `60f63f6d` failed at
`yarn install --immutable` because `yarn.lock` still carried Seltzer `^0.12.0`
for WebEngine and KiwiPress, and the post-publish merge run 51884884786 on
`240ccdda` passed `verify (24)` and `verify (26)` after the lockfile correction.

### Remaining unverified items

- **Packed Nectarine gate is local-only:** accepted as v1 consumer evidence; it needs npm access and loopback HTTP and is not a hosted CI job.
- **Consumer scope:** Corner Slice checkout and KiwiPress adapter compatibility were not verified; G6 covers Nectarine-generated reads and writes only.
- **Release train:** Nectarine 0.9.0, Seltzer 1.0.0, WebEngine 0.3.4, and KiwiPress 1.0.4 are published. The never-published 0.3.3 and 1.0.3 cuts are superseded.
- **Publish provenance:** npm 1.0.0's `gitHead` is `f13b1fc8`, the merge commit containing the cut commit `a256e14e`. The historical 0.13.0 publish points at `35b23e3a`, one commit before its version-cut commit `03d56e0b`; treat that as a past provenance exception.

Run from the repository root on an unrestricted development host:

```powershell
yarn install --immutable
yarn verify:seltzer
bash libraries/seltzer/test/packed-nectarine.sh
yarn changeset status
```

Seltzer 1.0.0 is published (2026-12-26). WebEngine 0.3.4 and KiwiPress 1.0.4
were published from the same train.
