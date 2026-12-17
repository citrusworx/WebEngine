# CitrusWorx website — records

Application record for `apps/citrusworx`. Rebuilt 2026-12-16 as a single Seltzer
process; earlier Phase 0–6.1 records are in git at `a52a3621`.

Current status: **rebuilt and validated in a container; uncommitted; publication and
deployment blocked (D8, brand mark, contact, font entitlement, visual approval).**

## Records

| File | What it holds |
| --- | --- |
| `seltzer-first.md` | The rebuild: teardown, architecture, measurements, verification, limitations |
| `decisions.md` | Binding decisions and standing constraints |

## Journal

Entries are markdown with frontmatter, authored in `content/journal/`:

```markdown
---
title: Serving the site with Seltzer
publishedAt: 2026-12-16
category: Architecture notes
summary: One sentence, used as the meta description and the index line.
---

Body. `##` headings get anchored ids; fenced code becomes a titled window.
```

`front/scripts/render-journal.mjs` renders one page per entry to
`front/journal/<slug>/` and writes `front/public/journal.json`; the index lists
the entries and the API serves the same manifest. Categories are
`Architecture notes`, `Release notes`, `Investigations`, `Field reports`.

## Running it

```bash
yarn workspace @citrusworx/citrusworxapp build     # site + sidecars + server
yarn workspace @citrusworx/citrusworxapp test      # 17 tests
yarn workspace @citrusworx/citrusworxapp start     # http://localhost:3011

docker compose -f apps/citrusworx/docker/docker-compose.yml up --build
#   http://localhost:8080
```

## Evidence

`design/` holds the restored tooling: theme build/verify, structural audit,
accessibility extras, screenshots, cross-browser and the Phase 6 measurement harness.
`design/review/` is git-ignored and regenerable.