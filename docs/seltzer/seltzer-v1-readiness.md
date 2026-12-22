# Seltzer v1 readiness — Gate 0 / hardening batch H1

Date: 2026-12-22. Candidate baseline: `d191b8d0` (`chore/seltzer-release-prep`).
Source manifest remains 0.12.0; this candidate is unpublished. No version cut,
merge, tag, publish, dependency upgrade or consumer pin change was performed.
The original checkout is outside this session's writable roots.

## Evidence and state

| Gate | State | Evidence / exit requirement |
| --- | --- | --- |
| G0: baseline and scope | Partial | Audited source, docs, existing release checklist and package workflow. Snapshot at committed baseline. Original checkout dirty state and latest registry metadata are not independently verified. |
| G1: request correctness | Partial | H1 fixes own-property validation, query/parameter special names, case-insensitive exact JSON / structured `+json` matching. Ten new direct regression cases were red, then green. Run the whole HTTP suite on a network-enabled host. |
| G2: replay safety | BLOCKED | H1 fixes byte aliasing and cleanup starvation; identity and lease ownership still need decisions below. No claim of exactly-once delivery. |
| G3: public API | BLOCKED | Freeze documented APIs, type exports, error classes and compatibility fixtures. Decide typed client, adapter stability, route registration policy and extension hooks. |
| G4: HTTP failure semantics | BLOCKED | Verify malformed request target, oversized/chunked body, client disconnect, status/header validation, serialization failure, body suppression, CORS preflight and response completion. |
| G5: host lifecycle | OPEN | Document receiving vs handler deadlines, graceful drain, cancellation and host-owned TLS. Test Node support floor and CI matrix. |
| G6: WebEngine consumers | OPEN | Validate Nectarine generated reads/writes, Corner Slice checkout and KiwiPress adapter against candidate tarball; no cross-package changes implied. |
| G7: package and CI | Partial | Typecheck and build passed with installed TS 6.0.2, Vitest 4.1.4 and Node 24.11.1; npm pack dry-run passed. Workflow now watches docs/consumer inputs. Immutable install and green CI still required. |
| G8: release approval | BLOCKED | Record stable/emerging/non-goal classifications, semver and migration; green gates and explicit scoped version-cut authorization. Publish requires separate authorization. |

Baseline full suite: 165 tests, 58 passed, 107 failed, 3 unhandled errors; HTTP
connections were denied by the Windows sandbox (`EACCES` on loopback). This is
not evidence of 107 independent product regressions. After H1, targeted offline
suite: 6 files, 38 passed (including 10 new regressions). Both TS checks and
package build passed. Subsequent WSL 2 verification completed successfully: baseline 165/165 tests across 17 suites; H1 candidate 175/175 tests across 18 suites. Typecheck, build, and package verification passed.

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

## Stop-the-release decisions (recommended defaults)

1. **Idempotency policy:** make the builtin opt-in with explicit application or
   route configuration; require a verified principal/tenant scope for authenticated
   writes. Retain response replay only inside that scope. Query, media type, and
   route semantics must be represented in canonical request identity. Auth and
   authorization must precede replay. Neither credential strings nor raw tokens
   should become stored keys. Until then, disable builtin replay for private or
   tenant-sensitive writes. Test denial, tenant isolation, revoked authorization,
   query mismatch, header duplication and replay without handler invocation.
2. **Reservation ownership:** introduce opaque lease tokens on successful atomic
   `begin` and require tokens for `complete`/`release` so an expired owner cannot
   settle a later reservation with the same fingerprint. Test overlapping expiry,
   concurrent acquisition, stale success and stale failure for both memory and
   custom-store contract. Decide bounded memory admission (no eviction of live
   reservations), durable store responsibilities, and TTL policy. This is an
   intentional pre-v1 breaking change to the Emerging custom-store interface.
3. **Wire response settlement:** validate status and headers, serialize before
   cache completion, and cache immutable wire-equivalent data. Ensure failure
   before bytes are sent is a controlled 500, not a replay of a response that
   never succeeded; document transport failure vs side effects. Verify send hook
   semantics: pipeline short-circuit jumps directly to builtin send, unlike the
   current broad wording about all before-send hooks.
4. **CORS:** require an explicit allowed origin for credentialed CORS (currently an
   omitted origin reflects the request), preserve `Vary`, and specify disallowed
   origins and OPTIONS handling. Test allowed/disallowed/no Origin, credentials,
   preflight, downstream header merging. Document that CORS is not auth.
5. **Client:** retain `unknown` as a safe default. Prefer an optional application
   decoder/parser returning inferred typed data, not an unchecked assertion
   presented as validation. Keep deadline and abort distinctions and no retries.
6. **Node policy:** either prove the declared Node >=18 runtime surface on every
   supported major via packed consumer smoke tests or explicitly raise the floor
   before 1.0. Verify dev tooling separately from runtime compatibility.
7. **Adapter and route contracts:** stabilize `adapter` only after KiwiPress
   compatibility and options ownership are clear; reject or explicitly document
   ambiguous route registration, method casing, duplicate params and trailing
   slash behavior. Keep Nectarine's compiler out of Seltzer.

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

Run from the repository root on an unrestricted development host:

```powershell
yarn install --immutable
yarn verify:seltzer
yarn changeset status
```

Do not cut versions or publish until the gates are closed.
