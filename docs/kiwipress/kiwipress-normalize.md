# Normalization and ContentRecord

`normalizeWordPressItem` maps a WordPress REST response to a KiwiPress `ContentRecord`.

Source: `packages/kiwipress/src/core/normalize.ts`, `packages/kiwipress/src/cms/types.ts`.

Related: [Transfer](./kiwipress-transfer.md), [Native CMS](./kiwipress-native-cms.md).

## Why a second shape

A typical post from `GET /wp-json/wp/v2/posts/12`:

```json
{
  "id": 12,
  "slug": "hello-world",
  "status": "publish",
  "title": { "rendered": "Hello World" },
  "content": { "rendered": "<p>Body</p>" },
  "author": 3,
  "featured_media": 44
}
```

`Posts.getAll()` returns the original REST response. Call `normalizeWordPressItem` to convert it yourself, or let `WPSync.transfer()` normalize the collections during import.

## `ContentRecord`

```ts
import type { CollectionSlug, ContentRecord, ContentRecordMeta, ContentStatus } from "@citrusworx/kiwipress";
```

`ContentRecord` accepts a built-in collection or a custom `CollectionSlug`. The normalizer always emits one of the `ContentStatus` values below. Native writes can also store custom status strings. `NectarineStore.upsert` sets `source.cms` to `"nectarine"` and keeps `source.id` and `source.url`.

## `normalizeWordPressItem(collection, value, sourceUrl?)`

| WordPress field | Record field | Rule |
|---|---|---|
| `id`, then `ID` | `id` | Finite number converted to a string, or a nonempty string. Fallback is `${collection}:${title}`. |
| `title`, `name`, `caption`, `alt_text`, `slug` | `title` | First nonempty result from `extractTextValue`. Fallback is a collection label such as `Untitled post`. |
| `content`, `description`, `caption`, `excerpt` | `content` | First nonempty result from `extractTextValue`, or an empty string. |
| `slug` | `slug` | string or `""` |
| `status` | `status` | see map below |
| `author` or `author_id` | `authorId` | stringified |
| Embedded media, `featured_image`, `source_url`, `featured_media` | `featuredImage` | First available string from `_embedded["wp:featuredmedia"][0].source_url`, `featured_image`, or `source_url`. Otherwise uses a positive numeric `featured_media` converted to a string or a nonempty string `featured_media`. |
| `date` or `date_gmt` | `createdAt` | First string in that order, copied as supplied. |
| `modified` | `updatedAt` | Copied when it is a string. |
| `id` or `ID`, `sourceUrl` | `source` | `cms` is `"wordpress"`. `source.id` uses the original ID as a string or the resolved title. `source.url` is the optional `sourceUrl` argument. |
| Text variants, WordPress metadata, and original item | `meta` | See [metadata](#metadata). |

Non-object items produce a fallback record. `normalizeWordPressCollection` maps every array element, returns `[]` for `null` or `undefined`, and treats any other single value as one input. When IDs are absent, items in the same collection with the same resolved title get the same fallback ID. Check those IDs before upserting, since a later upsert replaces an earlier record with that ID.

### `extractTextValue`

1. string → as-is
2. object with string `raw` → `raw` (preferred over rendered)
3. object with string `rendered` → `rendered`
4. else `""`

An empty `raw` string takes precedence over `rendered` within a field. The title and content chains above skip empty extracted text and continue to the next field.

### Status map

| Incoming (lowercased) | `ContentStatus` |
|---|---|
| `publish`, `published` | `published` |
| `pending` | `pending` |
| `approved` | `approved` |
| `spam` | `spam` |
| `private`, `future`, `trash`, `archived` | `archived` |
| `inherit` on `media` | `published` |
| anything else, including `draft` and missing | `draft` |

The normalizer lowercases status values and leaves whitespace intact. The same map applies across collections, with the media exception shown above.

### Metadata

- `meta.raw` references the original item object. Use it for fields outside the normalized shape.
- `meta.titleRaw`, `meta.titleRendered`, `meta.contentRaw`, `meta.contentRendered`, `meta.excerptRaw`, and `meta.excerptRendered` preserve the string variants supplied by WordPress.
- `meta.wpMeta` contains the WordPress `meta` object when supplied. `meta.acf` carries the `acf` value when the input has that field.
- Common fields such as `email`, `name`, `count`, `parent`, `post`, `featured_media`, `source_url`, `alt_text`, `mime_type`, and `media_type` also appear in `meta`.

## `toNectarinePost(record)`

Maps onto the Nectarine `Post` field names (`author_id`, `featured_image`, `created_at`). Status collapses to `draft | published | archived`: `pending` / `approved` / `spam` become `draft`.

This helper does **not** write the store. Transfer upserts `ContentRecord`s, not `NectarinePost`s.

## HTML and media

HTML and Gutenberg markup remain strings. Treat HTML as source content and apply your application's sanitization policy before rendering it. Media normalization keeps URLs and IDs. It leaves the files at their source.

## Native create is a different mapper

`NativeCollection.create` reads string `title`, `content`, `slug`, and `status` values. A WordPress `{ title: { rendered } }` payload becomes title `"Untitled"`. For WordPress REST data, use `WPSync.transfer()` or call `normalizeWordPressItem` and pass the result to `store.upsert()`. See the [native write field list](./kiwipress-native-cms.md#create-fields-actually-copied).
