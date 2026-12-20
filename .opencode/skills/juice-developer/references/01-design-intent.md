# 01 — Design intent before styling

The first design act is not choosing a primitive. It is deciding what the region is
for. Everything downstream is derivable from that decision; nothing downstream can
repair it being missing.

---

## 1. Why this comes first

In WE-B003 the navigation was built by starting from an attribute (`cta`) that
*looked* navigation-related and making the element fit it. The result was a
semantically correct `<nav>` rendered as a 328 px centred column with 5rem of
vertical padding. Every automated check passed. The mistake was not a missing
attribute — it was that no one had stated what the header was for.

The approved corrective principle, recorded by the repository owner, is:

> Select primitives by design intent, not by name.

That is a statement about order of operations, not about taste.

---

## 2. The intent statement

Before writing markup for a region, write one sentence in this shape:

> This region exists so that **<person>** can **<do or see>**, and the **<first
> thing>** should dominate.

Examples:

| Region | Intent statement |
| --- | --- |
| Application header | A person can tell where they are and reach another section in one glance; the current section should dominate. |
| KPI row | A person can read three current health figures as one comparative band; no single figure dominates. |
| Record detail | A person can confirm the identity of one record, then read its attributes, then act on it. |
| Form | A person can enter grouped facts in a predictable order without losing their place. |
| Record list | A person can scan many records, find one, and open it. |

If you cannot write the sentence, you do not yet know what to build. Ask, or state
the assumption explicitly and proceed.

---

## 3. What the intent decides

| Intent question | What it determines |
| --- | --- |
| What is the primary object? | which element is the container, and what is a heading |
| What must be compared? | grid versus a stacked sequence versus a stat band |
| What must be scanned? | list versus table versus cards |
| What is one thing vs many things? | repetition structure (`ul`/`li`, grid children, table rows) |
| Where does the eye go first? | hierarchy: one dominant element, not three |
| How much information per screen? | density: spacing preset, panel padding, gap |
| What is an action and what is navigation? | `button` versus `a` — never interchangeable |

---

## 4. Semantic intent: element before attribute

The element carries meaning that attributes cannot. Get this right first; layout is
recoverable, meaning is not.

| Content | Element | Not |
| --- | --- | --- |
| page banner with brand and primary links | `<header>` containing `<nav aria-label="Primary">` | a styled `div` |
| main content | `<main>` | `<div id="main">` |
| one record's attributes | `<dl>` with `<dt>`/`<dd>` | a grid of `div`s |
| a collection | `<ul>`/`<ol>` with `<li>` | a `div` per item |
| grouped form input | `<fieldset>` with `<legend>` | a `div` with a paragraph heading |
| tabular data | `<table>` with `caption`, `th`, `thead`/`tbody` | a grid that looks like a table |
| navigating to another URL | `<a href>` | `<button>` with a router call |
| performing an operation | `<button type>` | `<a href="#">` |
| the current page in a nav | `<a aria-current="page">` | a differently coloured `<span>` |

### Where the line sits

Layout attributes belong **on** the semantic element when they fit it. Approved
decision from HR1: put `row` on `<nav>` itself; do not add a wrapper `div` only to
carry layout.

A wrapper is justified when there is a real structural need. In the approved header
the `<div container>` survived because `<header>` must stay full-bleed while its
content is capped at 1280 px. That is a boundary, not a workaround.

**Test:** if removing the wrapper changes nothing but the selector target, remove it.

---

## 5. Hierarchy

One dominant element per region. Everything else is subordinate by at least one of:
size, weight, colour, position, or whitespace.

| Level | Typical treatment | Juice mechanism |
| --- | --- | --- |
| Region title | one `h2`, largest type step available | `fontSize="xl"` |
| Sub-group label | small, muted, structural | `fontSize="sm"`, `fontColor="gray-400"` |
| Primary value | dominant, but not a heading | `fontSize="lg"` or `xl` on a non-heading element |
| Secondary value | smaller, same baseline rhythm | `fontSize="md"` |
| Metadata | small and muted | `fontSize="sm"` + muted colour |
| Action | visually distinct, but subordinate to the content it acts on | padded link or `button` |

### Failure modes

| Symptom | Cause |
| --- | --- |
| "Everything shouts" | three elements at the same step; usually headings promoted to compete |
| "Nothing leads" | no element is larger or earlier than its neighbours |
| "Looks like a wall" | no spacing decision between groups (see `04`) |
| "Values are pinned to the edges" | label/value distributed with `space="between"` instead of aligned |

---

## 6. Density is a decision, not a default

Density answers: how much can a person take in without losing place? It is expressed
through spacing, not through font size alone.

| Context | Density | Spacing consequence |
| --- | --- | --- |
| Dashboard scanning, few figures | generous | larger gaps, panels at comfortable padding |
| Dense directory of records | tighter | smaller gaps, list rows compact |
| Form entry | medium | field gaps predictable, form padded away from its border |
| Reading content | generous | vertical rhythm dominates; horizontal width capped |
| Toolbar of controls | tight but aligned | one gap value, controls vertically centred |

The approved WE-B003 record keeps the form at `padding="cozy"` (1rem) inside panels
at `2rem`, and **names that difference as intended**, with `padding="comfortable"` as
the documented alternative. Density has no universal correct answer; it has a
recorded intent.

---

## 7. Functional intent versus experiential intent

Two different questions, two different kinds of evidence.

| Question | Answered by | Cannot be answered by |
| --- | --- | --- |
| Does it work? | tests, type checks, HTTP checks, build | looking at it |
| Is it any good to use? | rendered inspection at real viewports | any test in the suite |

Both defect rounds in WE-B003 shipped with green suites:

- HR1: a navigation occupying roughly a third of a desktop viewport.
- HR2: three nav links spread to both header edges; a form touching its own border.

Neither was detectable from source, types, or tests. A suite can prove the markup
shipped; it cannot see the result.

**Consequence for how you work:** never present a structural verification as a
design verdict. See `10-validation-intelligence.md` for the reporting contract.

---

## 8. Declaring intent when it is not given

When a request is open-ended, do not stall and do not silently invent a brief. State
one line of assumption and proceed:

> Assuming this is a scanning surface rather than a reading surface, so: dense rows,
> one dominant figure per panel, no decorative surfaces.

That sentence is auditable later. A silent assumption is not.

---

## 9. Checklist for this reference

- [ ] One intent sentence exists for each region.
- [ ] The semantic element was chosen before any attribute.
- [ ] Exactly one element dominates each region.
- [ ] Actions are `button`, navigation is `a`.
- [ ] Density is named, and the spacing follows from it.
- [ ] Every wrapper has a structural reason.
- [ ] What you verified, and what you did not, is stated.
