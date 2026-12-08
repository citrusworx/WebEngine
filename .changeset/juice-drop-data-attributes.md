---
"@citrusworx/juiceui": major
---

Remove every `data-*` attribute from Juice.

Runtime state now uses named attributes: `motion-state`, `nav-toggle-icon`,
`option-value`, `step-value`, and `sort-value`. The wizard tracker keeps
`step="pending|active|completed"`; `step-value` is the pairing token.
`option-value` replaces `data-value` and avoids the native `<li value>` ordinal.
`data-table` was never a Juice attribute and is gone from the prose.

This breaks markup, CSS selectors, and `MutationObserver` attribute filters
that referenced the old names. See
[`docs/juice/juice-2.0-attribute-renames.md`](../../docs/juice/juice-2.0-attribute-renames.md)
for the mapping.

`libraries/juice/src/juice.no-data-attributes.test.ts` fails if a `data-*`
attribute returns to source or to the built CSS/JS.
