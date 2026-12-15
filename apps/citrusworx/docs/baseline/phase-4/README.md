# Phase 4 baseline (preserved)

Frozen before the visual remediation. Do not edit.

`src/` holds the ten application sources that changed, flattened with `__` in the filename:

```text
front__index.html             EF38299C0C98156E
front__partials__footer.html  FB96DD6B85F71D99
front__partials__juice-demo.html  15B20C13784DE2B5
front__partials__nav.html     66CBF5A0CEEC46DC
front__scripts__check-content.mjs  7FFBDD267BCE2C60
front__src__content__products.mjs  0BCD4661F2BCF454
front__src__home.css          59E1A93239DCA45E
front__src__site.config.mjs   6C021ECC12603A56
front__src__site.css          CD3A8255D19878E5
front__src__theme-ext.css     D8CB6C03AED337EA
```

Screenshots: `../../design/review/baseline-phase-4/` — 12 full pages and 22 section captures from
the pre-remediation build. Both folders are kept out of git where the repository ignores them
(`apps/citrusworx/design/review/`), so the images are local evidence; the sources above are the
reproducible part.

Prefixes are the first 16 hex characters of SHA-256. Recompute with:

```powershell
Get-ChildItem src -File | ForEach-Object { (Get-FileHash $_.FullName -Algorithm SHA256).Hash.Substring(0,16) + '  ' + $_.Name }
```
