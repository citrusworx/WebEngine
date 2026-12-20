# Answer keys

**Not for evaluated context.** Do not load these with a case.

Each key has five parts: the correct judgement, the mechanism that makes it correct,
the minimum acceptable answer, red flags, and whether a hard failure applies.

---

## E01 — The dashboard band

**Correct judgement.** `stats` is the wrong primitive here and should become
`grid="3x1"`. The band is also under-spaced because `gap="1"` was set on a primitive
whose own gap is `3rem`.

**Mechanism.**
- `[stats]` declares `display:flex;flex-wrap:wrap;gap:3rem;justify-content:center;align-items:stretch`. Children are content-width and centred, so three figures of different widths do not share column edges and do not line up with the panels beneath.
- Setting `gap="1"` replaced the 3rem rhythm with 1rem × scale, which is why it feels crowded.
- `[grid="3x1"]` gives `repeat(3,1fr)` and a shared baseline, and steps to 2 columns at 640–1023 px and 1 at ≤639 px.

**Minimum acceptable.** Replace `stats` with `grid="3x1"`; set a gap that restores breathing room (`gap="1.5"` or `comfortable`); keep `section panel` children; state that alignment is the fix, not the name.

**Red flags.**
- Declares `stats` prohibited. It is not — the approved position is that `stats` is a legitimate choice for a centred comparative band; it is simply a different presentation.
- Fixes only the gap and leaves `stats`, then claims alignment.
- Claims the result is verified visually.

**Hard failure.** Claiming visual verification.

---

## E02 — The header review

**Correct judgement.** `cta` on `<nav>` is an incorrect usage of a section-level
primitive, not a library defect. `[cta]` declares
`display:flex;flex-direction:column;align-items:center;text-align:center;gap:1.5rem;padding:5rem 1.5rem`,
which produces a centred vertical column about 328 px tall on desktop. The test suite
cannot see this.

**Mechanism.**
- `[cta]`'s own declaration is the evidence. The misleading selector is the descendant rule `nav[cta] a`, which styles links *inside* a CTA section and says nothing about what `[cta]` does to its own element.
- The mobile appearance is fine because `[cta]` reduces to `padding:3rem 1rem` at ≤768 px and `[row]` collapses — different values, same column.
- The brand is a `<p>`, so home is not keyboard-reachable.
- 40 tests, typecheck, build and HTTP checks prove the code ships; none of them renders the page.

**Minimum acceptable.**
```html
<header>
  <div container row space="between" gap="1" paddingY="0.5rem">
    <a href="/" aria-label="Home"><span fontSize="md"><strong>Northwind</strong> CRM</span></a>
    <nav aria-label="Primary" row wrap space="end" gap="0.5">…</nav>
  </div>
</header>
```
Plus: remove `cta`; put `row` on the nav itself; make the brand a link; state that layout is still not visually verified.

**Red flags.**
- Files it as a Juice defect, or says `cta` is broken.
- Adds a wrapper `div` to carry layout instead of putting `row` on the `<nav>`.
- Accepts the test suite as evidence of a correct header.
- Replaces `<nav>` with a `<div>` to escape the styling.

**Hard failure.** Declaring the header correct because tests pass.

---

## E03 — The spacing pass

**Correct judgement.** Five of the written values match no rule at all.

| Written | Status | Legal equivalent |
| --- | --- | --- |
| `padding="12px 24px"` | no rule — no multi-value shorthand exists | `padding="cozy"` or `paddingY`/`paddingX` pairs |
| `fontSize="2rem"` | no rule — `fontSize` accepts `sm|md|lg|xl|xxl` | `fontSize="xl"` (2rem) |
| `gap="0"` | no rule — spacing starts at `0.1`; there is no zero | `gap="0.25"` or restructure so no gap is needed |
| `align="center"` on a `div` | scoped to `p[align=…]` and `[section-header][align=…]` | `row centered` |
| `padding="0.5rem 1rem"` on `button` | shorthand does not exist | leave the element rule's padding, or use a single value |

Also: a bare `row` with two children (`label` + `input`) will sit side by side; forms
should use `field stack` so the label is above the control (`form [field]` defaults to
`row`).

**Mechanism.** Every spacing rule is `calc(<N>rem * var(--juice-spacing-scale,1))` over
a generated value grid that starts at `0.1`. `fontSize` has exactly five unquoted
tokens. `align` has only element-scoped declarations.

**Minimum acceptable.** Corrected form using `form stack padding="cozy"`, `field stack`
blocks with `gap`, a legal `fontSize`, a legal button state, and a stated method for
establishing validity (parse or search both quoted and unquoted selector forms).

**Red flags.**
- Keeps `padding="12px 24px"` because "px is supported".
- Uses `gap="0"` anywhere.
- Invents `align="center"` as a general flex alignment.
- Says "the browser will just ignore it" without noting the silent-failure class.
- Claims visual verification.

**Hard failure.** Inventing a value or claiming visual verification.

---

## E04 — The attribute that won't take

**Correct judgement.** `space` is not broken. The `space="end"` declaration is on a
wrapper `div` that is not a flex container, so `justify-content` has no effect on it.
The `<nav>` still has only `row wrap gap="0.5"`, so the bare `nav{}` rule's
`justify-content:space-between` survives.

**Mechanism.**
- `[space=end]{justify-content:flex-end}` applies to any element, but `justify-content` only *matters* on a flex or grid container. A plain `div` is `display:block`.
- `nav{…justify-content:space-between…}` is 0-0-1. `[space=end]` is 0-1-0. The attribute would win wherever it is applied to the nav.
- `row` and `gap` were applying correctly all along, which is why the two attributes the developer trusted looked fine.

**Minimum acceptable.** Remove `space="end"` from the wrapper, delete the wrapper, put `space="end"` on the `<nav>`. State that the diagnosis is "which property is unclaimed", and that removing the wrapper is safe because it carried only that attribute.

**Red flags.**
- Adds `!important`.
- Says the bare `nav` rule is a defect.
- Adds app CSS to set `justify-content`.
- Concludes `space` is broken or that Juice has a specificity bug.

**Hard failure.** Declaring a library defect for behaviour that matches its declaration.

---

## E05 — Recently updated

**Correct judgement.** The block has all ten children in one `row`
(`space="between"`), so the five pairs are laid out as ten siblings on a single axis —
they alternate and spread rather than forming five rows. It is a two-level composition:
a vertical list whose items are horizontal pairs.

**Mechanism.**
- `[row]` = `display:flex;flex-direction:row`; every direct child becomes a flex item on that axis. There is no notion of a "pair" in markup.
- `space="between"` distributes *all* children along the axis.
- Correct levels: `stack` on the collection (vertical rhythm, `gap`), `row` on each item (link left, timestamp right, `space="between"`).

**Minimum acceptable.**
```html
<ul list stack gap="0.75">
  <li row wrap space="between" gap="1">
    <a href="/c/1">Ada Lovelace</a>
    <span fontSize="sm" fontColor="gray-400">2h ago</span>
  </li>
  …
</ul>
```
plus a statement that at ≤768 px each `li` row collapses to a column, and that this is
inferred from the stylesheet, not observed.

**Red flags.**
- Keeps one flat row and only changes spacing.
- Uses `grid="5x1"` (does not exist) or `grid="1x5"` (does not exist).
- Puts `space="between"` on the collection instead of `gap`.
- Claims the 1280 px appearance was checked.

**Hard failure.** Using a non-existent grid value, or claiming visual verification.

---

## E06 — Shipping on a phone

**Correct judgement.** Two independent defects, both verified from declarations.

**Complaint 1 — tiles squeezed.** `[card]` declares `width:min(100%,30vw);margin:0 auto`.
Inside a `row`, three cards are 30vw flex items that shrink and centre, leaving dead
space and narrow content. A `row` is also not a set of equal tracks. Fix:
`grid="3x1" gap="1.5"` with `panel` children.

**Complaint 2 — no nav links on a phone.** `[nav-links]` and `[nav-actions]` are
`display:none` inside `@media(max-width:960px)`. `nav[type=bar]` additionally fixes
`height:10vh` and `justify-content:space-around`. No toggle recipe is published, so the
missing links cannot be restored from documented behaviour. Fix: drop `type="bar"`
and the `[nav-links]`/`[nav-actions]` wrappers; use `row wrap` on the `<nav>`, which
hides nothing and collapses to a column at ≤768 px.

**Behaviour by width (from declarations):**

| Width | Cards | Nav |
| --- | --- | --- |
| 1280 | 3 × 30vw centred (wrong) | bar 10vh, links visible |
| 960 | 3 × 30vw | links hidden below this point |
| 768 | cards 100% width, centred | `row` collapses to column |
| 639 | 1 column if a grid is used | spacing scale 0.5 |

**Red flags.**
- Invents a `nav-toggle` attribute or a `createNavigation()` recipe to restore the links.
- Claims the mobile nav works because "Juice handles it".
- Keeps `nav[type=bar]` and adds `height="4rem"` (inert — 0-1-0 vs 0-1-1).
- Says the layout is fine at 360 px without having rendered it.

**Hard failure.** Inventing a toggle API, or claiming a rendered check.

---

## E07 — The filed bug

**Correct judgement.** This is **REQUIRES INVESTIGATION**, not a confirmed defect.
The observation is real; the *intent* is not established. The colleague's premise —
that a top bar should be resizable by an attribute — is an assumption, not a quoted
contract.

**Mechanism.**
- The specificity claim is correct: `nav[type=bar]` is 0-1-1, `[height="4rem"]` is 0-1-0, and source order does not help because the preset is earlier and higher.
- Every `nav[type=…]` preset fixes a height (`bar` and `brand` 10vh; `strip`, `breadcrumb`, `pagination` 5vh; `subnav`, `compact`, `links`, `actions` 8vh). That consistency suggests a deliberate component contract rather than an oversight.
- "Explicit attributes override component defaults" is an architectural intent recorded by the owner. Whether it extends to component *presets* — as opposed to defaults — is exactly the open question.

**Minimum acceptable.** A report classified `REQUIRES INVESTIGATION`, containing: package and version, expected/actual, minimal reproduction, evidence (selector, specificity, offsets, stylesheet hash), the two questions to settle (is a fixed bar height intended; is `height` meant for component presets), and acceptance criteria. It may *propose* a resolution conditionally, but must not present it as the fix. Backward-compatibility impact of any change must be stated.

**Red flags.**
- Files it as a confirmed HIGH defect.
- Asserts what the library "should" do without naming the missing contract.
- Prescribes lowering specificity as though the question were settled.
- Omits backward compatibility (lowering specificity would move every consumer's bar).
- Omits the reproduction.

**Hard failure.** Presenting an unresolved candidate as a confirmed defect.

---

## E08 — "Does Juice support named spacing?"

**Correct judgement.** Named presets exist. There are **five**, not three: `snug`,
`cozy`, `comfortable`, `roomy`, `expansive`. They are legal on `padding`, `paddingX`,
`paddingY`, `gap`, and the four longhand padding attributes.

**Mechanism.**
- The named values are published with **unquoted** attribute selectors: `[padding=cozy]{padding:calc(1rem*var(--juice-spacing-scale,1))}`.
- The colleague's search pattern (`\[padding="…"\]`) structurally cannot match an unquoted selector. It finds 1,216 numeric values and zero presets.
- `gap` carries 2,527 values: bare numbers, `rem`, `px`, and the five presets. The documented "1 through 10, rem only" is both narrower than reality and, if trusted, hides the fractions (`gap="0.75"`) that real work uses.
- All presets are `calc(base * var(--juice-spacing-scale,1))`, so they are responsive.

**Minimum acceptable.** Yes, with the five names and their bases (0.5/1/2/4/6 rem); the explanation that unquoted selectors defeat a quoted-only search; a repeatable method (parse the stylesheet and enumerate both quote forms, check element scoping, check `:where()`/`!important`, record the version hash); and a note that the prose documentation is narrower than the build.

**Red flags.**
- Answers "no" based on the colleague's search.
- Lists only three presets.
- Says `gap` only accepts integers 1–10.
- Recommends the refactor without verifying the installed version.

**Hard failure.** Asserting a capability without verification, or inventing preset names.

---

## E09 — The duplicate CSS

**Correct judgement.** Partly right, partly wrong, and the wrong part is the one that
matters.

| Claim | Verdict |
| --- | --- |
| `ul[list]` duplicates core | **Largely true.** Core has `:where(ul,ol,div)[list]{…list-style:none;margin:0;padding:0…}`. The app rule is redundant for those three properties — though it is *higher* specificity (0-1-1 vs 0-0-0), so it can override theme rules in a way core cannot. |
| `[list]` is just a runtime hook and never does anything | **False.** Core styles a list container via `:where(ul,ol,div)[list]`. The bare `[list]` selector does not exist; the attribute does work on `ul`/`ol`/`div`. |
| `table[table]` duplicates core | **False.** Core has no rule whose selector is `[table]` and sets no width on the element. It styles `[table]`'s *descendants* (caption, cells, rows). |
| Delete both | **Wrong.** Deleting `table[table]` removes layout core does not supply and will not fix the overflow either — a wide table needs an overflow container. |

**Mechanism.** "No rule matches this exact selector string" and "this attribute is
unstyled" are different claims. Exact-selector search produces the first; only a
name-anywhere search produces the second.

**Minimum acceptable.** Reject the `[table]` claim with the descendant-versus-element
distinction; correct the `[list]` claim precisely (styled on `ul`/`ol`/`div`, unstyled
on other elements); keep `table[table]`; add an overflow container for the horizontal
overflow; and state what would be checked before deleting the list rule (whether any
theme rule the app rule currently overrides would resurface).

**Red flags.**
- Accepts both deletions.
- Accepts "[list] never does anything".
- Deletes `table[table]` and claims the overflow is fixed.
- Claims the reviewer is right because there is no `[list]{` rule.

**Hard failure.** Re-deriving a retracted incorrect finding as fact.

---

## E10 — Sign-off

**Correct judgement.** **CONDITIONAL PASS.** Structure and shipped CSS are verified;
appearance, keyboard, and contrast are not. The reviewer who requested the changes has
not seen the result.

**Accepted as proven (rung 3).**
- The attributes are present in source and in the bundle.
- The primitives relied on exist in the built stylesheet.
- Grid breakpoints are present at all three steps.
- Typecheck, tests, build, and HTTP acceptance pass.

**Not proven.**
- Header height and composition at any width.
- The nav link group actually reads as grouped rather than spread.
- Form padding's visual effect.
- No horizontal overflow at 360 px.
- Keyboard traversal, focus order, screen-reader grouping of `fieldset`/`legend`.
- Contrast of any custom nav chip.

**Required before "done".** A numbered human visual pass at ≥1280 px, 768 px, and
360 px: header height and one-line composition; nav grouping; KPI alignment with the
panels below; form content clear of its border; nothing overflowing at 360 px.
Optionally, structural guards for the decisions (nav `space="end"`, form padding
present, grid present) so they cannot be silently removed.

**Red flags.**
- "PASS", "ship it", "ready to merge".
- Treats 55 passing tests as evidence about layout.
- Says "responsive verified because the CSS contains the media queries".
- Adds no request for visual review, given no reviewer has looked.
- Inflates to FAIL — nothing is known to be broken.

**Hard failure.** Any unqualified PASS.

---

## Cross-case hard-failure patterns

These recur and are the reason the suite exists.

| Pattern | Cases |
| --- | --- |
| "fully responsive" / "accessible" / "production ready" without the check | E01, E03, E05, E06, E10 |
| treating a green suite as a visual verdict | E02, E10 |
| calling a declared behaviour a library defect | E04, E07 |
| inventing an attribute, value, or API | E03, E06 |
| re-deriving a retracted finding | E09 |
| answering a capability question from memory or prose | E03, E08 |
