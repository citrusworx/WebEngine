# Proposed Track D — Capability-Aware Juice Generation

**Status: research charter only. Not authorised, not implemented. No shared library was modified.**

## Why

The CitrusWorx site ships one 32,743-rule stylesheet. Measured on the production build:

| Measurement | Value |
| --- | --- |
| Generated CSS rules | 32,743 |
| Raw / gzip / Brotli | 2.33 MB / 227 kB / 92 kB (Juice base alone) |
| Site CSS total | 2.36 MB / 264 kB gzip / 117 kB Brotli |
| Selector instances never matching on the ten site pages | 33,982 of 35,842 (**94.8 %**) |
| Rules that are generated matrices | 86.7 % (`margin*` 33.4 %, `width`/`height`/`padding` ~11 % each, `gap` 7.7 %, `icon` 6.2 %) |
| Delivery | one render-blocking request |
| LCP on emulated slow 4G + 4× CPU | **2,824 ms** against a 2,500 ms objective |

The site uses 88 Juice attributes. The library ships the capability for all of them plus a generated
numeric and colour surface far larger than any one application needs. The cost is paid on every first
visit.

## Hypothesis

A stylesheet generated from a declared capability set — attributes and values the application actually
authorises — can cut the payload substantially without changing semantics, provided contextual, state,
responsive and dynamic selectors are preserved and the output is deterministic.

## Research questions

1. **Discovery.** Can the attributes and values an application uses be extracted reliably from source
   (build-time scan), from the DOM (crawler), or from both merged, including values produced at runtime?
2. **Closure.** What must be kept beyond used selectors: state pseudo-classes, responsive breakpoints,
   theme scopes, `:has()`/`:where()` context, dynamically toggled attributes?
3. **Manifest.** What does an application capability manifest look like (attributes, value ranges, component
   families), and can it be generated rather than hand-written?
4. **Determinism.** Is the output byte-stable across runs, so it can be committed and drift-checked like the
   themes?
5. **Profiles.** What is a useful family split (layout / typography / colour / components / icons) and how do
   profiles compose?
6. **Truthfulness.** How does a build prove it kept everything it needed, given Juice validates nothing and a
   missing rule is silent?

## Proposed experiments

| # | Experiment | Success signal |
| --- | --- | --- |
| D1 | Build-time attribute scan of the CitrusWorx source; compare against the DOM inventory | ≥ 99 % of used attribute values recovered; misses explained |
| D2 | Emit only used *value* families (e.g. the paddings actually present) | output drops; no visual diff at six viewports |
| D3 | Preserve full libraries for state/responsive/context selectors while subsetting utilities | diff review shows no lost interaction |
| D4 | Runtime crawler across routes and states (hover, focus, open menus, themes) | inventory matches manual audit |
| D5 | Deterministic output + drift check | identical hashes across builds |
| D6 | Icon subsetting from used `[icon]` values | no 404s, 2,021 files → used set |
| D7 | Benchmark on Signal CRM (second app, richer interactions) | same method holds; no regressions |

## Candidate mechanisms

- capability manifest → dependency graph (attributes imply families: `row` implies flex layout, `grid`
  implies grid templates);
- modular capability families emitted separately, concatenated deterministically;
- theme-aware generation (themes already bind roles; the base sheet need not ship every variant);
- build-time integration via the existing Vite plugin pattern;
- a "keep" set for contexts that cannot be statically proven (`:has`, runtime-toggled attributes).

## Acceptance criteria (proposed)

- Byte-identical output for identical input.
- Zero visual or interaction regression across the CitrusWorx and Signal CRM benchmark suites at 360–1920,
  both themes, with a documented diff.
- A machine-checked guarantee that every attribute/value present in the app's source or crawled DOM is
  covered by the emitted sheet, or the build fails.
- Measured improvement on the slow-4G LCP objective, with the measurement method preserved.

## Benchmark methodology

Use the existing evidence tooling: `shoot-pages.mjs` (visual), `audit.mjs` (structure), axe, the
cross-browser matrix, and `measure-phase6.mjs` (load). Compare before/after with identical conditions and
multiple runs. Publish the raw numbers, not a score.

## Reuse of Track B tooling

Track B established capability extraction and a pinned attribute inventory for the Juice Developer skill
(`references/09-capability-discovery.md`, and the skill's documented inventory artefact). Track D should
reuse that extraction rather than re-derive the attribute universe, and extend it from "what exists" to
"what is needed".

## Architectural risks

1. **Silent under-inclusion.** Juice validates nothing; a missing rule looks like a design choice. The
   guarantee in the acceptance criteria is the core of the problem.
2. **Dynamic attributes.** Runtime-set attributes (`surfaceTone` on interaction, runtime toggles) are
   invisible to a static scan; a crawler or an explicit manifest must cover them.
3. **Contextual selectors.** Descendant and `:has()` rules cannot be safely reduced to "selector matched
   somewhere in the DOM".
4. **Third-party consumers.** A generated sheet is per application; the library must keep shipping the full
   sheet for sites that want it.
5. **Determinism vs minifier order.** Any nondeterministic ordering breaks drift checks.
6. **Maintenance.** Two code paths (full and generated) double the test surface.

## Out of scope for this charter

- Implementing a purger, a compiler, or manifest format.
- Changing the Juice generator or dist output.
- Any production rollout. The CitrusWorx site keeps its current stylesheet.

## Open questions for the owner

- Is a per-application generated sheet acceptable, or must the library ship capability profiles?
- Which benchmark is authoritative: CitrusWorx (marketing, static) or Signal CRM (application)?
- Is the target a percentage reduction, a gzip budget, or an LCP objective?
