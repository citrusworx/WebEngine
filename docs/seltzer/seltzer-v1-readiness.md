# Seltzer v1 readiness — Gate 0 / hardening batch H1

Date: 2026-12-22. Candidate baseline: `d191b8d0` (`chore/seltzer-release-prep`).
Source manifest remains 0.12.0; this candidate is unpublished. No version cut,
merge, tag, publish, dependency upgrade or consumer pin change was performed.
The original checkout is outside this session's writable roots.

## Evidence and state

| Gate | State | Evidence / exit requirement |
| --- | --- | --- |
| G0: baseline and scope | Partial | Audited source, docs, existing release checklist and package workflow. Snapshot at committed baseline. Original checkout dirty state and latest registry metadata are not independently verified. |
| G1: request correctness | PASS on Node 24.24.0 | H1 fixes own-property validation, query/parameter special names, and case-insensitive exact JSON / structured `+json` matching, and the full HTTP suite runs green on WSL 2 with loopback available. Evidence is limited to this host. |
| G2: replay safety | PASS locally (scoped) | Opt-in replay with a resolved principal/tenant scope, versioned canonical fingerprints and scoped storage keys, opaque lease tokens required by `complete`/`release`, and bounded admission with a capacity outcome (503). Cached replay excludes 401/403/429, and duplicate `Idempotency-Key` header lines are rejected before any reservation. No exactly-once claim. Exit requirement: durable store responsibilities stay with the host. |
| G3: public API | Partial | Client response decoders and the route/adapter v1 contract are documented. Still open: freeze type exports and error classes, and add compatibility fixtures for the Emerging surfaces. |
| G4: HTTP failure semantics | Partial | Response status/header validation, serialize-before-settlement, body suppression, and CORS preflight/credential rules are covered. Still open: malformed request target, oversized or chunked body, client disconnect, and response completion under abort. |
| G5: host lifecycle | OPEN | Document receiving vs handler deadlines, graceful drain, cancellation and host-owned TLS. Test Node support floor and CI matrix. |
| G6: WebEngine consumers | PASS locally (scoped) | The approved scope is Nectarine-generated reads and writes. The installed candidate passed on Node 24.24.0; see evidence below. Corner Slice checkout and KiwiPress adapter compatibility were not verified in this scope. |
| G7: package and CI | Partial | Immutable install, typecheck, build, 194 tests, and `npm pack --dry-run` passed on Node 24.24.0 in WSL 2. Still required: the same result in CI on the supported runtime, plus the dependency and license audit. |
| G8: release approval | BLOCKED | Record stable/emerging/non-goal classifications, semver and migration; green gates and explicit scoped version-cut authorization. Publish requires separate authorization. |

Baseline full suite: 165 tests, 58 passed, 107 failed, 3 unhandled errors; HTTP
connections were denied by the Windows sandbox (`EACCES` on loopback). This is
not evidence of 107 independent product regressions. After H1, targeted offline
suite: 6 files, 38 passed (including 10 new regressions). Both TS checks and
package build passed. Subsequent WSL 2 verification completed successfully: baseline 165/165 tests across 17 suites; H1 candidate 175/175 tests across 18 suites. Typecheck, build, and package verification passed. The H2 candidate runs 194/194 tests across 18 suites on Node 24.24.0, with immutable install, typecheck, build, and pack check passing.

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
6. **Node policy:** H4 raises Seltzer's runtime floor to Node >=24 for v1
   hardening. Node 18 and 20 are outside their security windows by this v1
   candidate date, while local verification and package tooling evidence are on
   Node 24. Seltzer has no runtime dependencies, so the engine floor is the
   primary consumer compatibility change. Verify packed consumers on Node 24
   before RC.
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
eight HTTP cases. Run it from the repository root after installing workspace
dependencies. It needs npm access for consumer dependencies and loopback HTTP.
It builds and packs the workspace artifacts, installs them in a disposable npm
project, and verifies that WebEngine and the listener resolve the same installed
Seltzer package. The candidate still carries version `0.12.0`; the test does not
use the published Seltzer package.

WebEngine's public read/write helpers loaded the existing Nectarine YAML fixture.
The test covered a collection GET, a percent-decoded lookup, a missing-row 404,
POST validation (400 without a query), and successful POST, PUT, PATCH and
DELETE. It checked the response bodies and the compiled SQL and bound parameters
passed to a stub query adapter. This does not establish live database or driver
compatibility, and the packed smoke check has not been run in hosted CI.

Run from the repository root on an unrestricted development host:

```powershell
yarn install --immutable
yarn verify:seltzer
yarn changeset status
```

Do not cut versions or publish until the gates are closed.
