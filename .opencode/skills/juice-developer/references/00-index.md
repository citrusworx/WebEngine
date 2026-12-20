# Reference index

Twelve routed references plus the preserved industry prompts. Load what the task
needs; `SKILL.md` carries the routing table.

---

## Reference map

| File | Answers | Load when |
| --- | --- | --- |
| [01-design-intent.md](01-design-intent.md) | what is this region for; hierarchy; density as a system; functional vs experiential | starting any new surface |
| [02-primitive-selection.md](02-primitive-selection.md) | which primitive, with its verified declaration; traps in `cta`, `stats`, `card`, `grid` | choosing between layout primitives |
| [03-composition.md](03-composition.md) | levels; group distribution vs item spacing; seven verified patterns | nesting, headers, lists, forms, toolbars |
| [04-spacing-and-density.md](04-spacing-and-density.md) | the scale, its four bands, five named presets, what does not exist | any spacing decision |
| [05-surfaces-and-elements.md](05-surfaces-and-elements.md) | surface vs padding; `nav` and `button` element rules; where app CSS belongs | borders, elevation, element defaults |
| [06-cascade-and-specificity.md](06-cascade-and-specificity.md) | specificity, order, `:where()`, `!important`, the diagnosis procedure | an attribute "isn't working" |
| [07-responsive-behavior.md](07-responsive-behavior.md) | the real breakpoints, three automatic behaviours, the nav problem | anything that must hold at another width |
| [08-attribute-reference-2.0.0.md](08-attribute-reference-2.0.0.md) | every legal value for 2.0.0, generated from the build | needing an exact value |
| [09-capability-discovery.md](09-capability-discovery.md) | the evidence ladder, the parser, the five discovery traps | establishing what is supported |
| [10-validation-intelligence.md](10-validation-intelligence.md) | what each check proves, verdict vocabulary, report format | proving the result |
| [11-diagnostics.md](11-diagnostics.md) | symptom to cause to fix; classification; retraction hygiene | something is wrong, or you found something |
| [12-checklists.md](12-checklists.md) | three passes: before, before finishing, reviewing | always, at the end |

---

## Load order for common tasks

| Task | Load in this order |
| --- | --- |
| new page or view | 01, 02, 03, 12 |
| "the header is wrong" | 03, 06, 11 |
| spacing feels off | 04, 03 |
| "is this attribute supported?" | 09, 08 |
| review this markup | 12, 11, 09 |
| write a validation report | 10, 12 |
| responsive is broken | 07, 03, 06 |
| industry-themed build | 01, the matching file in `prompts/industries/`, 02 |

Maximum three references per task. If you need four, the task is being attempted at
the wrong level: settle the page structure first.

---

## Version

`08-attribute-reference-2.0.0.md` is pinned to `@citrusworx/juiceui` 2.0.0,
`dist/index.css` SHA-256 `56420A7EFD095747DBB231470262BEB2A938187FB0D4231FAFF8B8A15A4B1CD9`.

If the installed version or hash differs, treat `08` as stale and regenerate it with
the procedure in `09-capability-discovery.md`. Do not patch it by hand.

---

## Industry prompts

`prompts/industries/` holds 36 standalone theme briefs, unchanged from the original
skill. `references/README.md` is their index and is also unchanged.

They are briefs, not contracts: theme names and palettes are proposals. A themed build
still has to verify every attribute against the installed stylesheet, and the
composition rules in this reference set still apply.

Read **only** the matching industry file. Loading three briefs to "blend" them is how
a build ends up with no identity.

---

## Evidence

The verified extraction this reference set is derived from lives outside the skill, in
`G:\Track-B-juice-skill\evidence\`:

| Artifact | Contents |
| --- | --- |
| `cxss.mjs` | the stylesheet parser |
| `gen-attribute-reference.mjs` | regenerates `08` from the parsed inventory |
| `validate-staging.mjs` | the staging validator |
| `juice-2.0.0/rules.json` | 32,743 rules with selector, declarations, media, offset |
| `juice-2.0.0/attr-inventory.json` | all 117 valued attributes and their legal values |
| `juice-2.0.0/bare-element-rules.json` | the five element rules |
| `juice-2.0.0/report.json` | hash, size, counts, media queries |

These are not shipped inside the skill because they are large and version-specific.
Regenerate them for a different version rather than trusting a copy.

---

## What is deliberately absent

| Absent | Why |
| --- | --- |
| a list of "approved themes" | 14 theme files ship; choosing identity is the application's job |
| per-component runtime recipes | 32 runtimes stay Emerging; their contracts are not this skill's to invent |
| verdicts on the unresolved library candidates | they remain REQUIRES INVESTIGATION; teaching the behaviour is authorised, teaching a verdict is not |
| a component library of copy-paste blocks | a block without the reasoning that chose it is a liability |
| claims about rendering | no browser was used to produce this skill |
