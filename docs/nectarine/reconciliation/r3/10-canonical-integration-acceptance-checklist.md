# R3 Deliverable 10 — Canonical Integration Acceptance Checklist

**Date:** 2026-12-18
**Use:** execute in the isolated integration worktree (Deliverable 3), never in the dirty main tree.
**Rule:** a skipped check is not a pass. Record command, exit code, and output summary for each line.

---

## 1. Preservation

- [ ] `git -C G:\CitrusWorx rev-parse HEAD` = `dd8c12de93970e9bb27838a94e8a81a137d44931`.
- [ ] `git -C G:\CitrusWorx status --porcelain` still has **75** entries.
- [ ] No `.env`, `.env.local`, or secret-named file is staged: `git diff --cached --name-only | Select-String '\.env'` returns nothing.
- [ ] Integration work occurs in a separate worktree path; main tree is untouched.

## 2. Clean immutable installation

- [ ] Fresh worktree has no `node_modules`.
- [ ] `yarn install --immutable` exits **0**.
- [ ] `yarn.lock` hash is unchanged before/after.
- [ ] No unexpected `yarn.lock` rewrite remains in `git status`.

## 3. Complete Nectarine test suite

- [ ] `yarn workspace @citrusworx/nectarine typecheck` exits **0**.
- [ ] `yarn workspace @citrusworx/nectarine test` = **17/17 files, 215/215 tests** (or a documented, reviewed new count).
- [ ] `yarn workspace @citrusworx/nectarine exec vitest run src/compiler/no-hardcoded-sql.test.ts` passes with Mia Makes absent.
- [ ] A temporary injected-SQL copy still fails the guard (negative control), then is deleted.

## 4. Distribution reproducibility

- [ ] `yarn workspace @citrusworx/nectarine build` exits **0**.
- [ ] Fresh build vs published `0.8.0` tarball = **87/87 byte-identical** on Windows.
- [ ] Committed `dist` vs tarball = 29 byte-identical + 58 EOL-only, 0 content diffs.
- [ ] Restore committed `dist`; `git status` shows no unintended dist changes.
- [ ] `yarn workspace @citrusworx/nectarine pack:check` exits **0** and reports **90** files.

## 5. Package exports and public API

- [ ] `src/package-exports.test.ts` passes.
- [ ] Nine export subpaths present; root `dist/index.d.ts` unchanged vs `0.8.0`.
- [ ] Peer ranges unchanged: `mongodb ^7`, `mysql2 ^3`, `pg ^8`.
- [ ] `withTransaction` name/semantics preserved; `transaction()` still absent on Mongo.
- [ ] 4 declaration changes remain additive/non-breaking.

## 6. WebEngine consumer compatibility

- [ ] `yarn workspace @citrusworx/webengine typecheck` exits **0**.
- [ ] `yarn workspace @citrusworx/webengine test` = **6 files / 60 tests** (or reviewed new count).
- [ ] `engines/webengine/package.json` and `packages/kiwipress/package.json` change only the Nectarine range.
- [ ] No consumer package version changed.

## 7. Vendor integration (post-integration, disposable)

- [ ] PostgreSQL 17: migrations rollback/retry/skip, vendor compile, named CRUD, kernel + Seltzer HTTP.
- [ ] MySQL 8.4: direct DDL path, upserts, JSON/backtick path, named CRUD, consumer path.
- [ ] MongoDB 8.0: `ensureResource` idempotency, unique index, named CRUD, consumer path.
- [ ] Containers removed; no credential values recorded.
- [ ] Independent reproduction of live runs is recorded before any release-qualification claim.

## 8. Documentation accuracy

- [ ] `grep -R "0\.5\.0\|0\.4\.0\|1\.0\.0\|extendSchema\|validateData"` over current-facing Nectarine docs returns only intentional historical references.
- [ ] Published `0.8.0`, recovered `0.8.0`, proposed spec (unversioned), target TBD, qualification none are distinguishable.
- [ ] `v1/libraries` is labeled exploratory/unmerged if mentioned.

## 9. Release provenance records

- [ ] `gitHead` `d710fe0…` remains recorded as a permanent exception; no tag claims otherwise.
- [ ] Integrity `sha512-+HJb…`, shasum `d1f019…`, version `0.8.0` recorded.
- [ ] No historical or recovery tag created without approval.
- [ ] N09/N10 uncertainty preserved.

## 10. Independent engineering review

- [ ] Reviewer has the commit, inventory, commands, and evidence scope limits.
- [ ] Reviewer distinguishes rerun checks from reviewed evidence.
- [ ] Release qualification is reported separately from recovery acceptance.
- [ ] D-N31 remains proposed unless separately approved.

## 11. Stop conditions

Stop and escalate if: install rewrites the lockfile, the suite count changes without explanation, the
fresh build is not byte-identical, a consumer breaks, a live vendor check fails, a secret would be
staged, or the main tree changes unexpectedly.