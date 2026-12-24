---
"@citrusworx/seltzer": minor
---

Breaking pre-v1 idempotency hardening: builtin replay is now explicit opt-in and requires a resolved replay scope, request fingerprints include canonical method/route/path/query/content-type/raw-body identity, and scoped storage keys separate policy identity from request fingerprints. The Emerging `IdempotencyStore` contract now returns an opaque lease token from `begin({ outcome: "started" })`, requires that token for `complete` and `release`, and may return a `capacity` outcome. `MemoryIdempotencyStore` adds bounded admission controls for total records, pending records, and cached response bytes.

Cached replay excludes `401`, `403`, and `429` responses, and duplicate `Idempotency-Key` header lines are rejected before any reservation.

Response settlement now validates status and headers and serializes the body before idempotency completion. Invalid wire responses become a controlled 500 and are not replayed. Credentialed CORS now requires a specific configured origin, and CORS `Vary: Origin` is preserved with response `Vary` headers.

The outbound client now accepts application response decoders through `createClient({ decode })` and per-call `options.decode`. Methods still return `unknown` unless a decoder validates and returns a typed value.

Route and adapter behavior is now documented as a v1 contract: route registration is append-only, exact duplicate method/path routes are shadowed by the first match, method matching is case-sensitive, trailing slashes are distinct, duplicate parameter names keep the last capture, and `adapter()` remains the stable options stash.

The runtime floor is raised to Node 24+. Seltzer has no runtime dependencies, and local verification is on Node 24.

Migration: enable replay with `idempotency: { scope: (ctx) => ({ principalId, tenantId }), ttlMs?, store? }`; `Seltzer.init()` alone no longer replays POST/PATCH requests. Update custom stores so stale completion or release cannot affect newer reservations and so capacity can be reported without evicting live pending or completed records. Configure credentialed CORS with a specific origin: `cors: { origin: "https://app.example", credentials: true }`. Run Seltzer v1 candidates on Node 24 or newer.
