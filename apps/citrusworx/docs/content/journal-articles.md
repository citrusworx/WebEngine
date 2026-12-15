# Journal articles — content model

Status: **no article exists.** This document describes the shape the journal page is built to render,
so the first real article does not require a redesign. It is not content and invents nothing.

## Entry shape

`JOURNAL.published` in `src/content/products.mjs` is the index of published entries. Each entry must
carry:

| Field | Example | Notes |
| --- | --- | --- |
| `slug` | `attribute-first-styling` | URL segment: `/journal/<slug>/` |
| `title` | `Why structure lives in the markup` | Page `<h1>`, index card title |
| `publishedAt` | `2026-12-20` | ISO date; rendered as `<time datetime="…">` |
| `category` | `architecture` | One of `JOURNAL.collections` |
| `summary` | one sentence | Index excerpt, meta description source |
| `featured` | `true` | At most one; drives the lead slot |
| `readingMinutes` | `6` | Optional; metadata line |
| `body` | path or HTML | Not published yet; see rendering below |

`check-content.mjs` fails the build when an entry is missing a required field, or when a published
title is absent from `/journal/`. With `published` empty, both checks are guards rather than assertions.

## Rendering

The intended path is build-time Markdown, because the repository already does this for documentation
(`scripts/docs-site/catalog.mjs` uses `marked` at build time):

1. `content/journal/<slug>.md` with YAML front matter matching the fields above.
2. A build step renders each to `/journal/<slug>/index.html` using the page shell and `[code-block]`
   for fenced code, `[section-header]` for headings, and the reading measure already used on the
   homepage.
3. The index page lists `JOURNAL.published` sorted by `publishedAt`, featured first.

That step is not written. It would be added when there is a first article, not before — a renderer with
no content is untested code.

## Collections and page structure the index supports

- **Featured**: one lead article with a larger title and excerpt.
- **Category groups**: architecture, releases, investigations, field reports.
- **Archive**: reverse-chronological list once there are more than a handful.
- **Code and long-form**: the reading measure and `[code-block]` exist on the homepage; article pages
  reuse them.

## Rules

- No placeholder articles, no invented dates, no "coming soon" series.
- An article's claims follow the same verification as product claims: a version, a status or a
  capability appears only if the repository supports it.
- Release notes may link changelogs rather than restating them.
