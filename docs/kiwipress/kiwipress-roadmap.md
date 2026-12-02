# KiwiPress Roadmap

## Current position

KiwiPress 0.5.0 provides a WordPress REST client, content transfer, and an in-process CMS with opt-in file and Postgres persistence.

The strongest part today is the WordPress domain spine plus `WPSync` → `NectarineStore`. The next strongest is native collections and file persistence.

The inbound gateway returns Seltzer `ResponseData` and hosts native type definitions plus `/content/:kind`. The library's `WPSync` can import selected WordPress custom post types by REST base.

This page is engineer-honest direction, not a committed release plan. For the matrix, see [Status](./kiwipress-status.md).

---

## What is already true

### 1. WordPress is an elective on-ramp

`Posts`, `Pages`, and `Users` support CRUD. See the [domain contract](./kiwipress-domain.md) for taxonomy and comment methods. Greenfield `mode: "nectarine"` exists. Transfer is explicit.

### 2. The destination is `ContentRecord`, not `wp-json`

Normalize + `WPSync` + native collections are source, not essays.

### 3. Persistence is opt-in and kernel-free

File and Nectarine Postgres adapters ship. WebEngine is not in the import graph.

### 4. The app is a consumer

`apps/kiwipress` demonstrates Content + transfer. It does not define the package API.

---

## What is still holding KiwiPress back

### 1. Content item URLs still use `?id=`

`/content/:kind` is parameterized. PATCH/DELETE still take `?id=` for the current front. `/content/:kind/:id` can follow later.

### 2. Native writes are a subset

Native `create` and `update` read the fields in the [native write contract](./kiwipress-native-cms.md#create-fields-actually-copied). For WordPress REST data, use `WPSync.transfer()` or normalize the record and upsert it directly to preserve the normalized fields.

### 3. PostgreSQL snapshot replacement

Version 0.5.0 can leave an empty or partly populated table after a save failure. The unreleased default adapter wraps the replacement in a transaction. Query-only injected executors retain the 0.5.0 behavior. See [Postgres persistence](./kiwipress-native-cms.md#postgres).

### 4. Media binaries and plugin-specific models

The library provides media CRUD and upload, plus opt-in transfer of media records, custom post types, and custom taxonomies. Transferred media and featured image references still point to the source. Plugin-specific models such as WooCommerce products are outside this library's current scope.

### 5. Package DX

The package `test` script runs Vitest from the monorepo. Hosts are responsible for loading environment files.

### 6. Echo / visual CMS

Not started in this package. The dashboard wysiwyg folder is an experiment. Do not schedule it as “almost shipped.”

### 7. WebEngine orchestration

`Blueprint.adapters.cms = "kiwipress"` remains Types vocabulary. Do not block library work on the kernel.

---

## What would not help

- A `docs/kiwipress/course/` that retells the tutorial
- Teaching `ctx.json` as the future
- Pulling WebEngine in to get a JSON file
- Pretending apply works without a server-side DigitalOcean token

---

## Suggested order if someone touches code

1. Gateway `ResponseData` — done. Handlers return `{ status, body }` and read `ctx.body`.
2. Native write field honesty (or reuse `normalizeWordPressItem`)

Docs in this folder should stay aligned with source after each of those, not ahead of them.
