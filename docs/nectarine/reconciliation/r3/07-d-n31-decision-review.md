# R3 Deliverable 7 — D-N31 Decision Review

**Date:** 2026-12-18
**Status reviewed:** `proposed` (not approved, not implemented).
**Authority:** decision register `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`.
**Disposition:** returned to the human for approval, revision, or rejection. R3 does not approve it.

---

## 1. Exact decision wording

D-N31, verbatim from the register:

> Transaction outcomes are `notStarted | committed | rolledBack | unknown`. `notStarted` requires proof
> BEGIN was never sent (validation/acquisition failure) or a server/driver confirmation proving no
> transaction began; an ambiguous failed BEGIN is `unknown`. Uncertain database outcomes are never
> `rolledBack`. `onRollback` fires only for proven rollbacks, `onUnknown` for `unknown`, and neither for
> `notStarted`. A failed BEGIN never proves connection health: the client is retired/destroyed by default
> unless the driver contract explicitly proves a clean idle session.

Register metadata: **proposed** (supersedes D-N09 upon approval; refines D-N22). Rationale: "the earlier
three-value enum classified failed BEGIN as `rolledBack` and assumed a clean idle session."

## 2. Architectural motivation

- `BEGIN` failing is not the same as a begun transaction being undone. Reporting `rolledBack` for a
  failed `BEGIN` claims an undo that never happened.
- A failed `COMMIT` or `ROLLBACK`, or a connection loss at a boundary, proves only that no
  acknowledgement was received. The database may have committed or may still be open. The honest
  outcome is `unknown`, not a rollback claim.
- Connection state after a failed `BEGIN` is not proven healthy. Returning the client to the pool on an
  error response can poison later work.
- Callers need a distinct "nothing started" outcome to decide whether a retry is safe without an
  idempotency key.

## 3. Alternatives considered (as documented)

| Alternative | Recorded fate | Reason |
|---|---|---|
| Three outcomes only: `committed | rolledBack | unknown` (D-N09) | **Superseded on approval** | Conflates failed `BEGIN` with a proven rollback and offers no `notStarted`. |
| Classify a failed `BEGIN` as `rolledBack` | **Rejected** | Nothing was undone; the claim is false. |
| Assume a clean idle session after a failed `BEGIN` and reuse the client | **Rejected** | Driver error responses do not prove session health; pool poisoning risk. |
| Fire `onRollback` for an `unknown` outcome | **Withdrawn** | `onRollback` would imply a proven rollback; `onUnknown` is the honest callback. |
| Automatically retry after `unknown` | **Rejected / forbidden** | Without an idempotency key, retry can double-apply. |
| Add a driver-specific `aborted` outcome | **Not recorded** in the decision record | No evidence in the repository; do not infer. |
| Throw without an outcome field | **Not recorded** | Existing D-N13 requires errors to carry `outcome`; not treated as a live alternative. |

Anything marked "not recorded" is an observation about absence, not a decision.

## 4. Compatibility implications (upon implementation)

- `TransactionOutcome` gains `notStarted`; `TransactionFailure.outcome` admits
  `notStarted | rolledBack | unknown`.
- Existing callers that exhaustively switch on the old three-value union must add a `notStarted` case.
  Because the current code has no managed `transaction()` implementation, no runtime consumer breaks
  today; the compatibility question is for the future release that implements it.
- `onRollback` narrows to proven rollbacks; callers relying on it for ambiguity must move to
  `onUnknown`.
- D-N09 becomes superseded only on approval; until then the register's authority remains D-N09.
- Error `instanceof` and code/details/cause shape are preserved by D-N13/D-N22.

## 5. Implementation dependencies

| Dependency | Why |
|---|---|
| B1 contracts-only (error taxonomy, diagnostic types, aliases) | Types must exist before behavior. |
| B3 connection factories + `withPinnedClient` | Transaction ownership needs a pinned client and a lifecycle boundary. |
| B4 ALS scopes + relational transaction lifecycle | Hosts per-driver `BEGIN`/`COMMIT`/`ROLLBACK` and outcome classification. |
| B5 savepoints/nesting/expiry | Reuses the same outcome and phase model. |
| Per-driver evidence | `notStarted` and safe reuse depend on driver-specific confirmation. |
| Acceptance rows 31, 45, 46, 47 | Directly assert the new distinctions. |

## 6. Verification requirements before approval

1. **Per-driver `BEGIN` evidence:** define what proves `BEGIN` did not start a transaction for
   PostgreSQL (`pg`), MySQL (`mysql2`), and any relational driver added. Absent proof → `unknown`.
2. **Per-driver session-health evidence:** define what proves a client is clean and idle and safe to
   reuse. Absent proof → retire/destroy.
3. **Ambiguity paths:** timeout during `BEGIN`, connection loss, client-side exception with no server
   confirmation must all produce `unknown` + `onUnknown` + destroyed client.
4. **No callback misfires:** `onRollback` only for proven rollbacks; neither `onRollback` nor
   `onUnknown` for `notStarted`; `onCommit` only for acknowledged commit.
5. **No retry:** no automatic retry after `unknown`; document the host-owned idempotency composition.
6. **Connection cleanup:** prove no poisoned idle client returns to the pool; adapter remains usable
   through a fresh client.

## 7. Remaining uncertainties

- The concrete driver contracts for (1) and (2) are not yet specified. This is the reviewer-requested
  clarification recorded in the register and `05-architecture-contracts.md` §5.8.
- §5.1 names an `afterRollback` phase but `TransactionOptions` exposes only
  `onCommit`/`onRollback`/`onUnknown` and `TransactionPhase` has no `afterRollback` member.
- Roadmap B4 says `transaction()` on Postgres while the vendor matrix marks managed transactions
  `Proposed` for both PostgreSQL and MySQL.
- MySQL managed-transaction behavior (DDL implicit commits, savepoint semantics) needs an explicit
  scope decision.
- No implementation or runtime evidence exists; D-N31 cannot be marked `implemented` or `verified`.

## 8. Disposition requested

Approve, revise (with the per-driver evidence rules and naming/scope fixes), or reject D-N31. Until a
human decides, the register status remains **proposed** and B1 is not authorized.