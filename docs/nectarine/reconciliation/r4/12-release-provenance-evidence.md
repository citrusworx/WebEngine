# R4 Deliverable 12 — Release Provenance Evidence

**Date:** 2026-12-18
**Scope:** release/provenance facts carried forward at the integration candidate. No tag, version bump,
publish, deploy, or history rewrite occurred in R4.

---

## 1. Version concepts kept separate

| Concept | Value / status | Basis |
|---|---|---|
| Published package version | **0.8.0** (npm `latest`) | registry record; `libraries/nectarine/package.json` |
| Recovered source baseline | **0.8.0** on `nectarine/reconcile-0.8.0` (`b31d2b43`) | R1 recovery; integrated at candidate `0f05bed7` |
| Integration candidate branch | `nectarine/integration-candidate-0.8.0` at `0f05bed7` (plus docs/records commits) | isolated worktree, not merged to `master` |
| Specification version | **unversioned proposed contracts** (D-N31 and related) — no 1.0 spec | `05-architecture-contracts.md`, decision register |
| Target release version | **TBD / undecided** — Q10 (0.8.1 provenance-only vs 0.9.0) remains open | decision register |
| Release qualification | **none** — published `0.8.0` is not release-qualified; no approved gate | D-N33, `r4/10` |

## 2. Published `0.8.0` provenance record

| Field | Value |
|---|---|
| Package | `@citrusworx/nectarine@0.8.0` (published 2026-12-03 per repository status/docs) |
| Published integrity | `sha512-+HJbCUtyEROZMUcvvw6JwFN9yfjwIr6rjTHQDa+lNKK6B+ZtouUkLgxk95TibCo81HRgoPxFDeicet3Dae6hKg==` |
| Published shasum | `d1f01977e96a73cbc2e8f30c5e1b6f89c072ea7c` |
| Published `gitHead` | `d710fe005defc9c6b93132b80f579ce8ff616c6e` — **permanently unreachable** in this repository after the post-publication history rewrite |
| Disposition | **Permanent recorded exception (D-N29 / B0-2)**; no repair, no retroactive tag; do not invent a commit that matches it |
| 0.7.0 | cut but never published; disclosed in changelog/status history |
| Tarball content vs recovered/build | R1 and R4 evidence: committed `dist` content-equal 87/87 after EOL normalization (29 byte-identical / 58 EOL-only); fresh Windows build 87/87 byte-identical |

## 3. Tags and history

| Item | Status |
|---|---|
| Existing Nectarine tags | only `@citrusworx/nectarine@0.1.0` (older publish tag) |
| Tags for `0.2.0`–`0.8.0` | **none**; no tags created in R4; Q14 open |
| History rewrite | not performed in R1/R3/R4; the published 0.8.0 `gitHead` exception cannot be repaired by recovery |
| `v1/libraries` | unmerged exploratory line asserting Nectarine `1.0.0`; **not** a baseline or achieved 1.0.0; Q11/B0-5 open |

## 4. Live-gate and qualification history

- Published `0.8.0` shipped with its live MySQL and MongoDB release gates recorded open.
- R1 and R4 disposable live checks passed on the recovered/integrated source for PostgreSQL 17,
  MySQL 8.4, and MongoDB 8.0, including kernel/Seltzer HTTP paths.
- Those checks are **post-release integration evidence** (R4: executor reruns; not independent
  reproduction) and do **not** retroactively release-qualify published `0.8.0` (D-N33).
- No human approved a new release gate; no `Release qualified` cell exists in
  [10-updated-vendor-capability-matrix.md](./10-updated-vendor-capability-matrix.md).

## 5. Preserved uncertainty

- Original `N09`/`N10` audit wording remains unavailable (B0-3); `03-capability-register.md` preserves
  that descriptions are corroborated-only, not original text.
- Build/artifact equality is kept separate from Git commit provenance; no self-approval of provenance
  or release qualification.
- No version bump, publish, tag, deploy, or merge to `master` occurred; the candidate and its records
  wait for independent review and human disposition.
