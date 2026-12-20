# 09 — Capability discovery

Juice validates nothing. There is no schema, no lint, no runtime warning. An
unsupported attribute value produces markup that is present in the DOM, styled by
nothing, and reported nowhere.

So "I know Juice supports X" is not a fact about Juice. It is a fact about what you
checked.

---

## 1. The evidence ladder

Ranked. Use the highest rung available, and say which rung you used.

| Rung | Source | Proves | Fails to prove |
| --- | --- | --- | --- |
| 6 | rendered interface at real viewports | appearance and behaviour | nothing, if you actually looked |
| 5 | computed styles in a browser | the cascade's outcome | appearance quality |
| 4 | runtime behaviour executed | what JS does | what CSS does |
| 3 | **parsed compiled stylesheet** | which attributes and values exist and what they declare | rendering, cascade outcome, specificity in practice |
| 2 | shipped types (`.d.ts`) | exported names and shapes | CSS attributes — Juice's attributes are not typed |
| 1 | prose documentation | orientation and intent | capability — documented values are wrong in several places |
| 0 | model memory | nothing | everything |

**Rung 3 is the workhorse.** It is cheap, reproducible and authoritative for the
question "does this attribute and value exist and what does it declare".

Rung 1 is where WE-B003's `padding="12px 24px"` example came from, and it matches
nothing.

---

## 2. Method: parse, do not grep

Grepping is fine for one question. For an inventory, parse.

The evidence directory for this skill contains a working extractor:
`evidence/cxss.mjs`. It produces rules with selector, declarations, media context and
source offset, then derives value inventories.

```bash
node cxss.mjs <path-to-dist/index.css> <output-dir>
```

Outputs:

| File | Contents |
| --- | --- |
| `rules.json` | every rule: `selector`, `declarations`, `media`, `offset` |
| `attr-inventory.json` | valued attributes with every value, plus quoted/unquoted provenance |
| `attr-inventory.md` | human-readable version |
| `bare-element-rules.json` | rules whose selector is a bare element name |
| `compound-element-attr-rules.json` | every `element[attr]` rule |
| `report.json` | hash, size, counts, all media queries |

Re-run it against the installed version before relying on `08`. If the SHA-256
differs, the reference is out of date — regenerate rather than recall.

### Minimal version, for one question

```js
const css = require('node:fs').readFileSync(stylesPath, 'utf8');
css.includes('[padding=cozy]')                     // does this exact selector exist?
/\[gap=[^\]]{0,12}\]/g.exec(css)                   // what gap selectors are there?
```

Useful, and enough for a spot-check. Not enough for an inventory, because of the
traps in section 3.

---

## 3. The five traps

Each of these produced a wrong conclusion in real work. Treat them as a checklist.

### Trap 1 — quoted-only search misses named values

The stylesheet mixes quoting:

| Published as | Examples |
| --- | --- |
| quoted | `[grid="3x1"]`, `[gap="0.75"]`, `[padding="0.5rem"]` |
| unquoted | `[padding=cozy]`, `[gap=snug]`, `[fontSize=md]`, `[space=end]` |

A regex for the quoted form finds 3,629 numeric `padding` values and **zero**
presets. That is precisely how a prior report concluded only numeric padding existed,
while `cozy`, `comfortable`, `snug`, `roomy` and `expansive` were shipping.

**Search both forms:** `\[name=("value"|value)\]`.

### Trap 2 — the exact-selector fallacy

> "No rule matches `[list]`, therefore `[list]` does nothing."

Wrong. The rule is `:where(ul,ol,div)[list]{…}`. It matches a `ul`, an `ol` or a
`div` carrying `list`. It does not match a `span`.

Exact-selector absence is not behavioural absence. Before concluding an attribute is
inert, search for the attribute name **anywhere** in a selector:

```js
rules.filter(r => r.selector.includes('[list]'))
```

`[stack]` has the same shape: `:where([stack]){display:flex;flex-direction:column
!important}`. Query `[stack]` exactly and you find nothing.

### Trap 3 — ignoring the enclosing `:where()` and `!important`

`:where()` contributes zero specificity. `!important` outranks everything normal. The
combination is effectively unoverridable by ordinary CSS.

Consequences:

- `[stack]`'s direction cannot be changed by a later rule.
- `[shadow][depth=xl]`'s shadow cannot be changed either.

A value inventory that records only declarations, not their *form*, cannot tell you
this. Record the selector shape.

### Trap 4 — ignoring compound and descendant scoping

`align` has four legal values, so it looks like a general utility. Every rule that
uses it is scoped:

```css
p[align=center]                  { text-align:center }
p[align=right]                   { text-align:right }
p[align=justify]                 { text-align:justify }
[section-header][align=left]     { align-items:flex-start; text-align:left }
[section-header][align=right]    { align-items:flex-end;  text-align:right }
```

A `div` with `align="center"` is a silent no-op. Always ask **on which element** a
value is legal, not only whether the value exists.

Other verified cases: `form [field]` (row), `[field][stack]`, `ul[stack]`,
`nav[type=bar]`.

### Trap 5 — duplicate declarations and source order

`[span="N"]` is declared twice for N = 1 to 6: `grid-column:span N` then
`grid-row:span N`. The later one wins. The attribute cannot express which axis it
means.

Also benign duplication exists (`[space=between]` appears twice, identically) and
must not be mistaken for a conflict.

Record `offset` when parsing, and compare offsets before concluding which declaration
wins.

---

## 4. A capability-discovery procedure

Copy this. It takes minutes and prevents every silent failure above.

```
1. Resolve the installed version and hash the stylesheet.
2. Parse it. Produce rules + value inventory.
3. For each attribute you intend to use:
   a. Does a rule exist whose selector references the attribute at all?
   b. Within those, which values are legal?
   c. On which elements / in which positions is it legal?
   d. What does it declare, exactly? Record the declaration verbatim.
   e. Is it inside :where()? Does it carry !important?
   f. Are there multiple declarations? Which comes later?
4. For each bare element you used: list its element rule.
5. Confirm no value you wrote is missing from the legal set.
6. Write down the version and hash you verified against.
```

Step 3a before 3b matters: a value-based search assumes you already know the
attribute is supported.

---

## 5. Worked example: the five presets

**Question:** does `padding` accept named presets?

Naive search: the quoted-only pattern returns 3,629 values, all numeric. Conclusion:
no.

Correct procedure:

1. Any selector referencing `padding` returns thousands.
2. Values with operator `=` and an **unquoted** operand: `cozy`, `comfortable`,
   `snug`, `roomy`, `expansive`.
3. Declarations: `padding:calc(1rem*var(--juice-spacing-scale,1))` for `cozy`, etc.
4. Same set exists for `gap`, `paddingX`, `paddingY`, and the four longhand padding
   attributes.
5. Not inside `:where()`, no `!important`, so ordinary overridable rules.

**Result:** five presets, verified, responsive, with known bases.

---

## 6. Worked example: how `[stack]` is really declared

**Question:** can I override a stack's direction?

Naive search: the exact selector `[stack]{` returns 0 hits; 5 rules contain
`[stack]`. One of them is `form [field][stack]`, one is `[stack][reverse]`.

Correct read:

```css
:where([stack]){display:flex;flex-direction:column !important}
[stack][reverse]{display:flex;flex-direction:column-reverse}
ul[stack],ol[stack]{list-style:none;padding-left:0;margin:0}
form [field][stack]{display:flex;flex-direction:column}
```

**Result:** the base declaration is zero-specificity **and** `!important`.
`[reverse]` works because it is a separate 0-1-0 selector with a different
declaration, not because it overrides the base. A later `flex-direction:row` from any
ordinary rule loses to the `!important`.

The benchmark record states this primitive as `[stack]{display:flex;
flex-direction:column}`, omitting both `:where()` and `!important`. Reading the
record rather than the stylesheet would lead to a false belief about overridability.

---

## 7. What discovery cannot tell you

| Question | Why parsing cannot answer it |
| --- | --- |
| will this look right? | needs rendering |
| does it overflow at 360 px? | needs layout |
| does the cascade actually produce this value here? | needs computed styles; the page's own rules participate |
| does the runtime wire `aria-describedby`? | needs execution |
| is the theme variable actually defined for this theme? | needs the theme file and the cascade |
| is the behaviour a defect or a contract? | needs a maintainer decision |

Rung 3 answers "what can I write". Rung 6 answers "is it good".

---

## 8. Reporting your verification

One line per claim. Not a paragraph of confidence.

```
Verified (juiceui 2.0.0, index.css sha256 56420A7E...):
  [row] display:flex;flex-direction:row
  [row][wrap] flex-wrap:wrap
  [padding=cozy] padding:calc(1rem*var(--juice-spacing-scale,1))
  [grid="3x1"] repeat(3,1fr) -> 2 at 640-1023 -> 1 at 639 or less
Not verified: rendering, computed styles, keyboard, contrast.
```

That is a claim someone else can check. "I used standard Juice attributes" is not.

---

## 9. Checklist

- [ ] Installed version and stylesheet hash recorded.
- [ ] Stylesheet parsed, not only grepped.
- [ ] Both quoted and unquoted selector forms searched.
- [ ] Attribute searched by name anywhere in a selector, not only exactly.
- [ ] `:where()` and `!important` checked for each used primitive.
- [ ] Element/position scoping checked for each used value.
- [ ] Duplicate declarations and offsets compared.
- [ ] Bare element rules of every used element listed.
- [ ] Every written value confirmed present in the legal set.
- [ ] What could not be verified is named.
