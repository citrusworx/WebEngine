---
"@citrusworx/sigjs": patch
---

Drop redundant `data-`/`aria-` prefix checks from the JSX property filter.

Hyphenated keys such as `data-testid` or `aria-label` are never members of an
`HTMLElement`, so `key in el` already routes them through `setAttribute`.
Removing the prefix checks leaves behavior unchanged and keeps `data-*` strings
out of bundles that include the runtime.
