# R3 Deliverable 11 — Recommended Gate 0-R4 Execution Prompt

**Date:** 2026-12-18
**Use:** hand this prompt to the R4 executor after the human dispositions for Q9 and D-N31 are recorded.
**Constraint:** R4 executes the canonical integration in an isolated worktree. It does not touch the
dirty main tree, implement B1, or publish.

---

## Prompt

> Execute Gate 0-R4, canonical baseline integration, for Nectarine.
>
> **Context.**
> - Reconciliation branch: `nectarine/reconcile-0.8.0` at `486da09b` (commits `030c18b3`, `486da09b`).
> - Canonical target: `master` at `dd8c12de`.
> - The main tree `G:\CitrusWorx` is dirty with 75 preserved entries and must not be stashed, reset,
>   cleaned, checked out, merged into, or otherwise relocated.
> - Gate 0-R3 records are in `docs/nectarine/reconciliation/r3/01..11`.
>
> **Do.**
> 1. Record `git rev-parse HEAD` and `git status --porcelain` for the main tree; verify 75 entries.
> 2. Create a detached isolated worktree from `dd8c12de` (for example under
>    `%TEMP%\opencode\worktrees\nectarine-integration-r4`).
> 3. Verify `dd8c12de` is an ancestor of `486da09b`.
> 4. Merge `nectarine/reconcile-0.8.0` with `--no-ff` in the isolated worktree (or cherry-pick the two
>    commits if the approved Q9 disposition says so). Do not merge the release branch.
> 5. Run every check in `r3/10` and record command, exit code, and summary. Treat skipped checks as
>    failures. Do not claim live DB reruns unless actually run.
> 6. Reconcile `yarn.lock` by running `yarn install` against the final manifests; review the diff; never
>    hand-merge lockfiles.
> 7. Apply the bounded documentation corrections in `r3/06` on the integration branch. Do not bump a
>    version, create a tag, or mark release qualification.
> 8. Preserve `r3/01` statuses; add an R4 handoff appendix with evidence and remaining blockers.
> 9. Stop after the integration commit and acceptance report.
>
> **Do not.**
> - Do not implement B1, managed transactions, strict validation, seeds, runtime, or new vendor
>   capabilities.
> - Do not publish, deploy, tag, push, or bump versions.
> - Do not approve D-N31 or Q9–Q14; return them to the human.
> - Do not overwrite, stash, reset, clean, or relocate the main tree's local work.
> - Do not describe R1 live database evidence as independently reproduced unless R4 reruns it.
>
> **Return.**
> - Integration commit hash and worktree path.
> - Acceptance checklist results (pass/fail/skipped with reasons).
> - Files changed by the integration and by documentation corrections.
> - Main-tree preservation evidence (75 entries, same HEAD).
> - Remaining blockers, including F-R3-01, F-R3-02, F-R3-04, F-R3-05, B0-1/2/3/5/6/7.
> - A separate statement of release qualification (expected: none) and D-N31 status (expected:
>   proposed unless the human approved it).