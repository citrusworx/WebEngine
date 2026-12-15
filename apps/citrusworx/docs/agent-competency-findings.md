# Agent competency findings

## 1. Who did what

| Responsibility | Performed by |
| --- | --- |
| Architecture, implementation, visual design (Phases 0–5.1) | OpenCode Build agent (native), not the specialised WebEngine agents |
| Phase 5 independent review | Separate `code-reviewer` subagent, no edits; findings dispositioned by the implementer |
| Phase 6.0–6.7 review | This pass, operating under the WebEngine-Reviewer instructions and the `webengine-compliance` skill |
| Phase 6 remediation | Same pass, after findings were recorded — **not independent** |
| Phase 6 verification of remediations | Re-run of the same automated suites; **not independent** |

**Disclosure.** No WebEngine-Architect or WebEngine-Developer agent was delegated this phase: the
corrections were small, and the environment's agent tooling ran a general code reviewer rather than the
specialised roles. Verification of remediation is therefore self-verification with mechanical checks
(axe, build, content, cross-browser, hashes) that are reproducible independently of who runs them. That is
weaker than an independent reviewer and is recorded as such.

## 2. What the mixed-agent history demonstrates

1. **Technical validation does not predict creative quality.** Phase 4 passed every automated gate and was
   rejected on sight. The first visual pass optimised for correctness and claim-safety.
2. **A separate review finds what the implementer cannot.** The Phase 5 reviewer found a status mismatch
   (Scaffold vs "In development") that no check covered, a dead footer fragment, and a CSS override that
   cancelled authored padding — all invisible to `tsc` and the build.
3. **Mechanical checks catch what prose review misses.** The cross-browser script found that the theme
   control did not exist on mobile; axe found three contrast/focus defects; the link check found the
   renamed research anchor within seconds of the rewrite.
4. **Checks accumulate.** Each finding became a rule: link fragments, per-entry catalogue blocks, nav/
   footer contract, journal model, meta-description equality, duplicate ids. The later phases found fewer
   regressions because the earlier ones left enforcement behind.

## 3. Deficiencies attributable to the implementing agent

| Deficiency | Evidence | Preventable by |
| --- | --- | --- |
| Creative under-delivery (Phase 4) | human rejection of a technically valid site | explicit composition plan + visual self-review before the gate |
| Verification language in public copy | repository paths and "stubs" on consumer pages | a copy pass against audience |
| Status inconsistency across pages | `Scaffold` vs `In development` | a cross-page claim check (now partially enforced) |
| Mobile theme control missing | header actions hidden ≤960 px; no sidebar control | responsive utility check (now caught by the cross-browser script) |
| Workspace vs npm versions conflated | five packages differ | registry comparison at build or a recorded `npmVersion` (now added) |
| Two corrupted files during editing | PowerShell replacement bug in Phase 5.1/6 | prefer structured edits; verify with a build and a source scan (both caught it) |

## 4. Deficiencies attributable to the workflow (not the agent)

- No assigned creative-direction responsibility; the brief supplied aesthetics, not a composition plan.
- No cross-page claim consistency check existed; the reviewer had to read for it.
- No responsive utility check (theme control, nav actions) existed; the browser matrix found it.
- No registry-versus-repository version step existed; this phase added the data by hand.

## 5. Recommendations

1. **Add two checks** to the app's script: a status/version consistency check across pages (compare each
   page's badge text for a product to the register) and a "utility present at 390 px" check (theme control
   reachable).
2. **Keep a separate creative review** with the screenshots open; it is the only gate that caught the
   Phase 4 failure.
3. **Record agent roles per phase** in the handoff, so "independently reviewed" is never claimed for
   self-review (this document is the first such record).
4. **Prefer the specialised roles when they exist**; the general reviewer was useful but does not audit
   Juice capability against the stylesheet.

## 6. Limits of this document

- One application, one implementing model, one reviewer, three review rounds. Not a controlled comparison.
- "Creative quality" is judged by humans; this document records process evidence, not a score.
- Phase 5.1 has no recorded human visual acceptance, so no claim is made that the creative remediation
  succeeded beyond its own review.
