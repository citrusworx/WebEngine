# R3 Deliverable 8 — Outstanding Q9–Q14 Decision Review

**Date:** 2026-12-18
**Status:** all six remain **open**. R3 did not decide, infer, or implement any of them.
**Source of wording:** `docs/engineering/decisions/NECTARINE-DECISION-REGISTER.md`, Part 4, quoted
verbatim below. Recommendations are the register's recorded recommendations, not approvals.

---

## Q9 — Landing mechanism

**Original wording:** "Mechanism for bringing release-branch content to `master` (merge, rebase,
cherry-pick the Nectarine-relevant commits) without disturbing the 75 working-tree entries present at R1
(74 at Gate 0)."

**Recorded recommendation:** "Cherry-pick the Nectarine-relevant commits onto a dedicated branch; never
merge the whole release branch."

**R3 analysis:** the reconciliation branch is already a two-commit descendant of `master`; it is not the
release branch. Integration can use an isolated worktree merge or cherry-pick without touching the main
tree (Deliverable 3). The hard part is preserving the 75 local entries, not Git history.

**Decision needed:** approve the isolated-worktree integration route and the eventual main-tree adoption
rule. Do not treat R3's plan as authorization.

**What R3 did:** prepared the strategy. **Did not:** merge, rebase, cherry-pick, stash, reset, or clean.

---

## Q10 — Next release

**Original wording:** "Is `0.9.0` the next release, or is a `0.8.1` provenance-only patch warranted
first?"

**Recorded recommendation:** "`0.8.1` only if a correction must reach consumers before shape work;
otherwise `0.9.0`."

**R3 analysis:** the recovered baseline is `0.8.0`; no version was bumped. Documentation corrections
(README/API) could justify `0.8.1` if they must ship before shape work; otherwise `0.9.0` remains the
candidate. This is independent of release qualification.

**Decision needed:** choose the target and authorize (or not) a version bump in a later gate.

**What R3 did:** documented the options. **Did not:** bump any version or publish.

---

## Q11 — `v1/libraries` disposition

**Original wording:** "Disposition of `v1/libraries` (nectarine `1.0.0`)."

**Recorded recommendation:** "Mark it as an abandoned/exploratory line, or delete it after review; do not
treat it as a baseline."

**R3 analysis:** `v1/libraries` at `892566b1` carries a workspace manifest `1.0.0` (cut, not published)
and docs claiming a 1.0.0 API freeze. It is not merged, not published, and not the recovered baseline.
Nectarine has **not** achieved 1.0.0.

**Decision needed:** mark abandoned, delete after review, or otherwise dispose. No action in R3.

**What R3 did:** recorded the distinction. **Did not:** merge, delete, retag, or claim 1.0.0.

---

## Q12 — MongoDB seed default

**Original wording:** "MongoDB seed default."

**Recorded recommendation:** "Require explicit `atomic` on Mongo; do not default to `"none"`
silently."

**R3 analysis:** seed API is proposed, not implemented. The recommendation avoids a false atomicity
guarantee. No vendor capability is added.

**Decision needed:** confirm the explicit-`atomic` requirement (or revise).

**What R3 did:** reviewed the record. **Did not:** implement seeds or change Mongo behavior.

---

## Q13 — Provenance standard adoption

**Original wording:** "Are PR-1…PR-10 adopted as a repository standard, and is the pre-publish script
implemented?"

**Recorded recommendation:** "Adopt the requirements; implement the script in B1."

**R3 analysis:** the standard remains proposed. R1 evaluated conformance: PR-5/PR-6 verified, PR-1
permanent exception, PR-2/4/7/9 fail, PR-3 manual pass, PR-8/10 partial. No CI enforcement or publish
script exists.

**Decision needed:** adopt or revise the standard; authorize (or defer) the pre-publish script. B1 is
not authorized by R3.

**What R3 did:** preserved the conformance evidence. **Did not:** write enforcement code or alter CI.

---

## Q14 — Historical tags

**Original wording:** "Retroactive annotated tags for 0.2.0–0.8.0 (a Git write)."

**Recorded recommendation:** "Tag 0.2.0–0.7.0 at their release commits; record 0.8.0 with an exception
note because its `gitHead` is unreachable."

**R3 analysis:** only `@citrusworx/nectarine@0.1.0` exists. Conventional historical tags are not created
because provenance evidence for every release is incomplete. A clearly named **recovery tag** is an
optional future action, not a historical tag and not authorized now. No tag is created in R3.

**Decision needed:** approve a tag policy (including any explicit recovery tag name and target) or defer.

**What R3 did:** evaluated the option. **Did not:** create, move, delete, or push any tag.

---

## Summary for disposition

| ID | Decision | R3 status |
|---|---|---|
| Q9 | Integration route and main-tree adoption rule | Open |
| Q10 | 0.8.1 vs 0.9.0 target | Open |
| Q11 | `v1/libraries` 1.0.0 disposition | Open |
| Q12 | Mongo seed atomicity default | Open |
| Q13 | Adopt PR-1…PR-10 + pre-publish script | Open |
| Q14 | Historical/recovery tags | Open |