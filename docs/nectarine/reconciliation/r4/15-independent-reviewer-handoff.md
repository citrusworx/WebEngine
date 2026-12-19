# R4 Deliverable 15 — Independent Reviewer Handoff

**Date:** 2026-12-18
**Gate:** 0-R4 canonical integration candidate
**Branch:** `nectarine/integration-candidate-0.8.0`
**Integration candidate commit:** `0f05bed7a3f04448128d9c30b26aa253bdfc6ed3`
  (merge parents `dd8c12de93970e9bb27838a94e8a81a137d44931` + `b31d2b43f4e73dae8a44fd5bda5f21fb57a17e1e`)
**Records/docs commits:** follow the candidate merge on the same branch. Resolve the tip with
`git log --oneline dd8c12de..nectarine/integration-candidate-0.8.0`; the final docs/webengine release-gate
correction is a separate docs-only commit.
**Isolated worktree:** `C:\Users\Stink\AppData\Local\Temp\opencode\worktrees\nectarine-integration-r4`
**Main tree:** `G:\CitrusWorx` remains on `master` at `dd8c12de` with 75 preserved dirty entries.

---

## 1. What is being handed to the Reviewer

1. Isolated integration candidate branch merging the accepted recovered `0.8.0` baseline and R1/R3
   records (`030c18b3`, `486da09b`, `b31d2b43`) onto `master` `dd8c12de` without touching the main tree.
2. Bounded documentation corrections from `r3/06`, committed as docs-only changes on the candidate
   branch (Nectarine docs and `docs/webengine/library-release-gates.md` separated).
3. R4 deliverables 1–15 under `docs/nectarine/reconciliation/r4/` with commands, exit codes, evidence
   scope, limitations, and explicit non-claims.

## 2. Evidence summary for review

| Area | R4 result (executor evidence) | Record |
|---|---|---|
| Candidate commit / ancestry | `0f05bed7`; `dd8c12de` ancestor of reconcile branch and candidate; 125-file diff (48 M, 77 A, 0 D) | `r4/01` |
| Dependency reconciliation | `yarn.lock` from `486da09b` integrated unchanged; no hand merge; `apps/juice` pin preserved; F-R3-04 open | `r4/03` |
| Immutable install | fresh no-`node_modules` worktree; `yarn install --immutable` exit 0; lockfile SHA-256 unchanged (`0B0A…F984223`) | `r4/04` |
| Nectarine tests | typecheck exit 0; full suite 17/17 files, 215/215 tests; SQL guard 1/1; negative control exit 1 as expected; exports test 5/5; pack:check 90 files | `r4/05` |
| Distribution reproducibility | fresh Windows build 87/87 byte-identical to published tarball; committed dist 29 byte-identical + 58 EOL-only, 0 functional/missing/extra; restored committed dist | `r4/06` |
| Public API/package | 9 export subpaths; version 0.8.0; peers unchanged; root `index.d.ts` content-equal; `withTransaction` preserved on pg; no `transaction` on mg; 4 additive/non-breaking declaration changes | `r4/07` |
| WebEngine consumer | typecheck exit 0; 6/6 files, 60/60 tests; range-only manifest changes; live kernel/Seltzer HTTP path exercised for all three vendors | `r4/08` |
| Live databases (disposable) | PostgreSQL 17.12, MySQL 8.4.13, MongoDB 8.0.40 all passed direct and consumer checks; containers/scripts/env seeds cleaned; no credentials recorded | `r4/09`, `r4/10` |
| Documentation corrections | 9 current-facing docs corrected; accuracy grep remaining matches classified as intentional historical/origin references; no `extendSchema`/`validateData` in src/dist | `r4/11` |
| Release provenance | published 0.8.0 integrity/shasum recorded; `gitHead` `d710fe0…` permanent exception (D-N29/B0-2); no tags created; target release TBD | `r4/12` |
| Blockers/decisions | B0-8/9/10 closed; B0-1/2/3/4/5/6/7 and F-R3-01/02/04/05 open; F-R3-03 remediation prepared on candidate only; D-N31 proposed; Q9–Q14 open | `r4/13` |
| Main-tree preservation | HEAD `dd8c12de`, 75 entries before and after, diff count 0, nothing staged, no `.env` staged | `r4/14` |

## 3. Evidence location and scope limits

- External raw logs/JSON from R4 execution are in
  `C:\Users\Stink\AppData\Local\Temp\opencode\nectarine-r4-evidence\` (`yarn-install.log`,
  `dist-comparison.json`, `pack-check.log`, `nectarine-test.log`, `webengine-test.log`,
  `db-smoke-*.log`, `inventory-name-status.txt`, primary-tree before snapshots, etc.). No passwords are
  present; the disposable `db-env.json` was removed after runs.
- The logs are not committed to the repository; the committed R4 records summarize them with exact
  counts and command shapes. Recorded interpretations should be checked against the records and, if
  desired, re-executed by the Reviewer.
- **R4 executor reruns are not independent reproduction.** The R1 live database results remain R1
  evidence; R4 reran disposable checks at the candidate as executor evidence. A second-party
  independent reproduction of live checks remains unrecorded.
- The WebEngine consumer checks and recoverable live host path do **not** establish live application
  conformance (for example no embedded SQL in live Mia Makes source); F-R3-01 remains open.
- Tests and build ran on Windows with Node `v24.11.1`, Yarn `4.13.0`; cross-platform raw byte identity
  is not established beyond the earlier R1 Windows evidence.
- MySQL migrations remain non-transactional (DDL implicit-commits); no rollback atomicity is claimed.
  MongoDB has no transaction owner and no cross-document atomicity claim.

## 4. Explicit non-claims and unresolved items

- **Release qualification: none.** Published `0.8.0` remains not release-qualified; its shipped
  `gitHead` remains unreachable (permanent exception D-N29/B0-2); no tags were created (Q14 open).
- **D-N31 remains `proposed`.** Managed transactions, four-outcome enum, strict validation, diagnostics,
  seeds, and runtime are not implemented or authorized. No B1 work was done.
- **Q9–Q14 remain open** and are returned to the human, including the integration/adoption mechanism
  (Q9), target release version (Q10), `v1/libraries` 1.0.0 disposition (Q11), Mongo seed default (Q12),
  provenance-standard adoption (Q13), and retroactive tags (Q14).
- **Main-tree adoption/merge is not authorized** by R4. The candidate is isolated; the dirty `master`
  tree and its untracked divergent records remain untouched.
- **No self-approval:** the Reviewer must independently decide whether the candidate and its
  documentation/records meet Gate 0-R4 acceptance.
- No version bump, tag, publish, deploy, or push occurred.

## 5. Suggested Reviewer checks

1. Confirm branch ancestry and diff scope (`git merge-base --is-ancestor dd8c12de 0f05bed7`; review
   `git diff --stat dd8c12de 0f05bed7` and the docs-only commits after it).
2. Re-run or sample the Nectarine suite, export test, build/dist comparison, WebEngine typecheck/test,
   and `yarn install --immutable` in a fresh worktree if independent reproduction is desired; record your
   own result separately from R4 executor evidence.
3. Review the documentation correction commits and run the accuracy grep in `r4/11`; confirm no current
   claim of 0.8.0 release qualification, 1.0.0, or nonexistent APIs remains.
4. Review live database coverage limits and confirm the R4 evidence is classified as executor rerun, not
   independent reproduction; F-R3-01 remains open.
5. Verify the main tree remains `master` at `dd8c12de` with 75 porcelain entries.
6. Return a gate recommendation to the human; do not merge to `master`, tag, publish, bump versions, or
   begin B1 without explicit human authorization.

## 6. Required human decisions before any next gate

- Q9/B0-1: adoption path for the integration candidate without disturbing the dirty `master` tree.
- D-N31: approval or rejection of the proposed transaction contracts (with the reviewer follow-up items
  in the decision register).
- Q10–Q14 (target release version, `v1/libraries`, Mongo seed default, provenance standard adoption,
  retroactive tags) and remaining blockers B0-3/B0-4/B0-5/B0-6/B0-7 and F-R3 findings.
- Release qualification decision, if any, only after a separately approved gate and verification plan.
