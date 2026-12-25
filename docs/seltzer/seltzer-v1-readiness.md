# Seltzer v1 readiness — Gate 0 / hardening batches H1–H5

Date: 2026-12-25. Baseline: `9287f6d6` on `master` (after reconciling the
release branches into the main monorepo). Source manifest remains 0.12.0;
pending Seltzer minor changesets target the next cut (`0.13.0`), which is not
approved or performed. No version cut, merge, tag, deploy, or publish was
performed for this update.

Published npm `latest` is **0.12.1** (published 2026-12-04), verified from the
registry and packed tarball on 2026-12-25. It is a docs-only patch over
published 0.12.0: both published tarballs still carry the deprecated
`handler(config)` alias and declare `engines.node >=18`. This workspace tree
differs from both published tarballs: it removes the alias, requires Node
`>=24`, and carries the unpublished H1–H5 hardening work. The divergence and
`gitHead 96a387bc` history that is not in this checkout are recorded in
[seltzer-release-checklist.md](./seltzer-release-checklist.md#published-012x-reconciliation-2026-12-25).

## Evidence and state

| Gate | State | Evidence / exit requirement |
| --- | --- | --- |
| G0: baseline and scope | PASS | Audited source, docs, release checklist, package workflow, registry metadata, and packed 0.12.1 tarball on 2026-12-25. Baseline is `9287f6d6` on `master`; source manifest is 0.12.0; candidate is 0.13.0; published `latest` is 0.12.1. Source/published divergence is recorded in the docs and release checklist. |
| G1: request correctness | PASS on Node 24.24.0 and 26.15.1 | H1 fixes own-property validation, query/parameter special names, and case-insensitive exact JSON / structured `+json` matching. The full Seltzer suite runs green on WSL 2 with loopback available. Evidence is limited to this host. |
| G2: replay safety | PASS locally (scoped) | Opt-in replay with a resolved principal/tenant scope, versioned canonical fingerprints and scoped storage keys, opaque lease tokens required by `complete`/`release`, and bounded admission with a capacity outcome (503). Cached replay excludes 401/403/429, and duplicate `Idempotency-Key` header lines are rejected before any reservation. No exactly-once claim. Exit requirement: durable store responsibilities stay with the host. |
| G3: public API | PASS on Node 24.24.0 and 26.15.1 | Client response decoders and the route/adapter v1 contract are documented. `src/core/public-api.types.test.ts` freezes the public request/route/option/response/client/idempotency/pipeline type imports and every public error class through `tsconfig.types.json`. `src/core/public-api.conformance.test.ts` freezes the exact runtime root export set, constant values, error classes/codes/fields, outbound client surface and error mapping, and compatibility fixtures for the Emerging `MemoryIdempotencyStore` / `init({ idempotency })` / `.adapter()` / `.replace("validate")` / `generateRoutes` surfaces. |
| G4: HTTP failure semantics | PASS on Node 24.24.0 and 26.15.1 | Response status/header validation, serialize-before-settlement, body suppression, and CORS preflight/credential rules are covered. `src/core/http-failure.conformance.test.ts` covers malformed request targets (400, fixed origin, `Host` ignored for routing, doubled-slash parsing), chunked body over-limit (413) and exact-limit (200), silent client disconnect mid-body while the server survives, disconnect during an in-flight idempotent handler with cached replay, and skipping a wire write after abort while still caching the response for retry without a duplicate handler call. |
| G5: host lifecycle | PASS locally; hosted CI pending | `libraries/seltzer/README.md` documents receiving vs handler deadlines, graceful drain, cancellation, and the host-owned TLS recipe. `src/core/lifecycle.conformance.test.ts` verifies the Node `>=24` manifest floor, no runtime dependencies, receiving deadlines returning 408 for partial headers/body while an in-flight slow handler returns 200, and graceful drain with `server.close()` + `closeIdleConnections()`. `.github/workflows/seltzer-package.yml` now runs the matrix on Node 24 and 26; local verification passed on Node 24.24.0 and 26.15.1. A green hosted CI run is still unverified because this work is uncommitted and was not pushed. |
| G6: WebEngine consumers | PASS locally (scoped) | The approved scope is Nectarine-generated reads and writes. `bash libraries/seltzer/test/packed-nectarine.sh` passed all 9 Node tests on Node 24.24.0 after the H1–H5 changes. Corner Slice checkout and KiwiPress adapter compatibility were not verified in this scope. |
| G7: package and CI | Partial | `yarn install --immutable` passes (only the existing peer-dependency warning). `yarn verify:seltzer` passes typecheck, build, 208/208 tests across 22 suites, and `npm pack --dry-run` on Node 24.24.0 and Node 26.15.1. Dependency and license audit: Seltzer has no runtime dependencies; direct devDependencies are `@types/node` (MIT), `ts-node` (MIT), `typescript` (Apache-2.0), and `vitest` (MIT). `libraries/seltzer/LICENSE` is MIT and the package manifest declares `"license": "MIT"`; the pack check includes the license file. Hosted CI on Node 24/26 remains unverified until the readiness branch runs. |
| G8: release approval | BLOCKED (Nectarine publication and cut approval) | Policy decisions approved 2026-12-25: stable/emerging/non-goal matrix, `0.13.0` minor with migration notes, Node `>=24`, MIT license, host-owned TLS, and document-only 0.12.1 reconciliation. Release-train baselines are reconciled in this branch: WebEngine is restored to published 0.3.2 and KiwiPress to published 1.0.2; pending changesets plan 0.3.3 and 1.0.3. Nectarine 0.9.0 remains unpublished (npm latest 0.8.0) and must be published before its dependents or included explicitly in the release plan. The version cut and publish require separate authorization. |

## Approved decisions and release-train hold (2026-12-25)

The maintainer approved these release decisions on 2026-12-25:

- **License:** MIT. `libraries/seltzer/LICENSE` and `"license": "MIT"` are required.
- **Node floor:** keep `engines.node >=24` for the `0.13.0` source candidate. Published 0.12.1 remains `>=18`.
- **API classifications:** keep the current Stable/Emerging/Draft/Non-goal matrix. Client, server idempotency, replacement `validate`, and `adapter()` stay Emerging.
- **Semver:** `0.13.0` is a minor release. It includes the alias removal, Node floor, idempotency store contract changes, and credentialed CORS behavior with the existing migration notes.
- **TLS:** native HTTPS `listen` remains a non-goal. Hosts mount `app.handler()` on `https.createServer`.
- **Published 0.12.1:** document-only reconciliation. The source changes ship in `0.13.0`; no corrective 0.12.2 is planned.
- **Release train:** hold the cut until Nectarine, WebEngine, and KiwiPress baselines are reconciled. A trial `version-packages` step generated Seltzer 0.13.0, WebEngine 0.3.1, and KiwiPress 0.5.1; the latter two are behind npm latest. That trial was reverted before publish, and no version cut is present in the tree.

### Release-train evidence

| Package | Workspace manifest | npm latest | Consequence |
|---|---:|---:|---|
| `@citrusworx/seltzer` | 0.12.0 | 0.12.1 | Candidate `0.13.0` is the intended minor. |
| `@citrusworx/nectarine` | 0.9.0 | 0.8.0 | Release candidate; publish before WebEngine/KiwiPress or include explicitly in the plan. |
| `@citrusworx/webengine` | 0.3.2 | 0.3.2 | Pending patch changeset plans 0.3.3. |
| `@citrusworx/kiwipress` | 1.0.2 | 1.0.2 | Pending patch changeset plans 1.0.3. |

The baseline regression is fixed in this branch. `yarn changeset status` now plans Seltzer minor, WebEngine patch, and KiwiPress patch. Nectarine 0.9.0 has no pending changeset because its 0.9.0 cut was already prepared; confirm the publication path before cutting. Do not run `yarn version-packages` or `yarn release-packages` until that path and explicit cut approval are settled.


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
  recorded in the pending minor changeset.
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
- Migration is recorded in `.changeset/seltzer-v1-idempotency-hardening.md`.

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
- **Version reconciliation (G0/G7).** `docs-drift.test.ts` now uses published
  version `0.12.1`. Standalone consumer pins and `examples/todo-app` (including
  its regenerated `package-lock.json` with the real 0.12.1 integrity) point at
  the published tarball. Source-tree documentation statements remain pinned to
  manifest `0.12.0`; published statements and release labels point at `0.12.1`.
  The docs distinguish source-tree removal of `handler(config)` and the Node
  `>=24` floor from the published 0.12.1 tarball, which still has the alias and
  `engines.node >=18`.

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
   primary consumer compatibility change. Published 0.12.1 still declares
   `engines.node >=18`; shipping the floor and alias removal requires the next
   minor cut (`0.13.0`). The Node `>=24` floor was approved on 2026-12-25.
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
the same installed Seltzer package. The candidate still carries version `0.12.0`;
the test does not use the published Seltzer package.

WebEngine's public read/write helpers loaded the existing Nectarine YAML fixture.
The test covered a collection GET, a percent-decoded lookup, a missing-row 404,
POST validation (400 without a query), and successful POST, PUT, PATCH and
DELETE. It checked the response bodies and the compiled SQL and bound parameters
passed to a stub query adapter. This does not establish live database or driver
compatibility, and the packed smoke check has not been run in hosted CI.

### Remaining unverified items

- **Hosted CI:** local verification passed on Node 24.24.0 and 26.15.1. The readiness branch `release/seltzer-v0.13-readiness` must run the Node 24/26 workflow; results are pending until the PR is opened.
- **Release-train reconciliation:** Nectarine 0.9.0 publication/reconciliation and the WebEngine/KiwiPress published baselines are unresolved. The Seltzer cut is held.
- **Publish provenance:** `gitHead 96a387bc` for npm 0.12.1 is not in this checkout. It is documented, not rewritten.
- **Version cut and publish:** no version cut remains and no publish command has been run. The trial `changeset version` execution was reverted; do not run it again until the release-train blocker is cleared.

Run from the repository root on an unrestricted development host:

```powershell
yarn install --immutable
yarn verify:seltzer
yarn changeset status
```

Do not cut versions or publish until the gates are closed.
