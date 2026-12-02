# WordPress Domain Objects

KiwiPress exposes six core WordPress collections through `Posts`, `Pages`, `Users`, `Categories`, `Tags`, and `Comments`. Their methods call WordPress REST endpoints directly.

Source: `packages/kiwipress/src/posts`, `pages`, `users`, `categories`, `tags`, `comments`.

Related: [Auth](./kiwipress-auth.md), [Normalization](./kiwipress-normalize.md), [Core classes](./core-classes.md).

## CRUD axes

| Class | WordPress reads | WordPress writes | Native collection after transfer |
|---|---|---|---|
| `Posts` | getAll, getById, getBySlug, getByAuthor, getByTag, getByCategory, getByDate | create, update, delete | `kiwi.native.posts` |
| `Pages` | getAll, getById, getBySlug, getByAuthor, getByTag, getByCategory | create, update, delete | `kiwi.native.pages` |
| `Users` | getAll, getById, getByEmail, getByCity, getByCityState | create, update, delete | `kiwi.native.users` |
| `Categories` | getAll, getById, getBySlug | create, update, delete¹ | `kiwi.native.categories` |
| `Tags` | getAll, getById, getBySlug | create, update, delete¹ | `kiwi.native.tags` |
| `Comments` | getAll, getById, getByPost | create, update, delete | `kiwi.native.comments` |

¹ WordPress core requires `force=true` to delete [categories](https://developer.wordpress.org/rest-api/reference/categories/#delete-a-category) and [tags](https://developer.wordpress.org/rest-api/reference/tags/#delete-a-tag). The KiwiPress methods send a bare `DELETE`, so use the WordPress REST endpoints directly for these deletions.

These classes extend `WPRead`. Writes use `WPCreate`, `WPUpdate`, and `WPDelete` with the same client config.

All six inherit `listAll(collection, query)` from `WPClient`. Transfer uses that, not `getAll()`.

## Shared return contract

WordPress methods return **parsed JSON** from `requestWordPress`. That is whatever WordPress sent:

- `getById` is usually one object
- `getAll` / aliased filters are usually an array
- `getBySlug` is usually an **array** (WordPress collection + `?slug=`)

Native methods return `ContentRecord` or `ContentRecord[]` or `undefined`. Do not mix the two shapes in one UI helper without a branch.

Failed HTTP throws `Error` with `WordPress request failed: <status> <statusText>`. There is no `HttpError` wrapper on this path — that type belongs to Seltzer `client`.

## Posts

```ts
import { Posts } from "@citrusworx/kiwipress";

const posts = new Posts({ url: "https://example.com" });
```

| Method | KiwiPress path | WordPress request |
|---|---|---|
| `getAll()` | `GET /posts` | `GET /posts` |
| `getById(id)` | `GET /posts/:id` | `GET /posts/:id` |
| `getBySlug(slug)` | `GET /posts/:slug` | `GET /posts?slug=` |
| `getByAuthor(author)` | `GET /posts/:author` | `GET /posts?author=` |
| `getByTag(tag)` | `GET /posts/:tag` | `GET /posts?tags=` |
| `getByCategory(category)` | `GET /posts/:category` | `GET /posts?categories=` |
| `getByDate(date)` | `GET /posts/:date` | `GET /posts?after=` |
| `create(data)` | `POST /posts` | `POST /posts` |
| `update(id, data)` | `PUT /posts/:id` | `PUT /posts/:id` |
| `delete(id)` | `DELETE /posts/:id` | `DELETE /posts/:id` |

`getByDate` is `after=`, not a calendar-day filter. Pass an ISO timestamp.

Create / update bodies are `WordPressPayload`. Typical fields WordPress accepts: `title`, `content`, `excerpt`, `status`, `slug`, `author`, `categories`, `tags`, `featured_media`. KiwiPress does not validate them.

WordPress write status is `publish` / `draft` / `pending` / `private` / … — not the native `published` enum. After transfer, native status is mapped (see [Normalization](./kiwipress-normalize.md)).

## Pages

Same write collaborators as posts. Reads:

| Method | WordPress query rewrite |
|---|---|
| `getBySlug(slug)` | `?slug=` |
| `getByAuthor(author)` | `?author=` |
| `getByTag(tag)` | `?tags=` |
| `getByCategory(category)` | `?categories=` |

There is no `getByDate` on `Pages`. Tag and category aliases use the same query keys posts use (`tags`, `categories`).

## Users

| Method | WordPress request |
|---|---|
| `getAll()` | `GET /users` |
| `getById(id)` | `GET /users/:id` |
| `getByEmail(email)` | `GET /users?email=` |
| `getByCity(city)` | `GET /users?city=` |
| `getByCityState(state, city)` | `GET /users?state=&city=` |
| `create(data)` | `POST /users` |
| `update(id, data)` | `PUT /users/:id` |
| `delete(id)` (0.5.0) | `DELETE /users/:id` with no request body |
| `delete(id, { reassign })` (unreleased) | `DELETE /users/:id` with JSON `{ force: true, reassign }` |

`getByCity` and `getByCityState` are real KiwiPress aliases: they send those query keys. They do **not** add `search=` or `meta_query`. Whether a given WordPress install honors `city` / `state` is a WordPress (or plugin) question. Core `wp/v2/users` does not document those parameters. Treat them as “we will request this,” not “WordPress will filter this.”

User creation requires credentials with the appropriate WordPress permissions. User email fields depend on response context and permissions. For a single-site WordPress install, pass a different user's numeric ID as `reassign` to preserve the deleted user's posts and links. The one-argument `delete(id)` sends a bare `DELETE`, which WordPress core rejects. The REST controller also rejects user deletion on multisite. [WordPress users endpoint](https://developer.wordpress.org/rest-api/reference/users/#delete-a-user) · [WordPress users controller](https://developer.wordpress.org/reference/classes/wp_rest_users_controller/)

## Categories, Tags, Comments

```ts
await categories.getBySlug("news");
await tags.getById(9);
await comments.getByPost(12); // GET /comments?post=
```

These classes also expose `create(data)`, `update(id, data)`, and `delete(id)`. The methods send `POST` to the collection URL or `PUT` and `DELETE` to the item URL. WordPress enforces permissions and validates the request.

## `KiwiPress.wordpress`

When `KiwiPress.connect` sees a URL, the facade exposes these clients:

```ts
kiwi.wordpress.posts;
kiwi.wordpress.pages;
kiwi.wordpress.users;
kiwi.wordpress.categories;
kiwi.wordpress.tags;
kiwi.wordpress.comments;
```

Accessing `kiwi.wordpress` without a URL throws: `KiwiPress WordPress clients require config.url or process.env.WP_URL.`

## Custom collections

Use `kiwi.wordpress.media` for media, `kiwi.wordpress.cpt(restBase)` for a REST-enabled custom post type, and `kiwi.wordpress.taxonomy(restBase)` for a REST-enabled custom taxonomy. For other endpoints, extend `WPRead` using the route helpers in [Getting started](./kiwipress-getting-started.md).

## Pitfalls

- Passing a native `ContentRecord` into `posts.update` without flattening `title` / `content` back to WordPress strings / rendered objects
- Assuming `getAll()` transferred the site
- Assuming `getBySlug` is one object
