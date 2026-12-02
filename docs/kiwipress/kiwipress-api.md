# KiwiPress API Reference

Public API overview for `@citrusworx/kiwipress` **0.5.0**. The package entry point is defined in `packages/kiwipress/src/index.ts`.

This page is the compact contract. Mental model: [README](./README.md). Behavior: the topic pages.

## Package exports

From the package root (no subpath exports):

**Core** — `WPCore`, `WPAuth`, `WPClient`, `WPRead`, `WPCreate`, `WPUpdate`, `WPDelete`, `WPSync`

**Normalize** — `extractTextValue`, `asCollection`, `normalizeWordPressItem`, `normalizeWordPressCollection`, `toNectarinePost`

**CMS** — `KiwiPress`, `NectarineStore`, `NativeCollection`, `createNativeCms`, `CMS_COLLECTIONS`, type-registry helpers (`normalizeTypeDefinition`, `isCustomTypeSlug`, …)

**Persistence** — `createFilePersistence`, `createPostgresPersistence`, `persistenceFromEnv`, `emptySnapshot`, `emptyDocument`, `normalizeSnapshot`, `normalizeDocument`, `isCmsCollection`

**Nectarine YAML** — `loadNectarineApi`, `loadNectarineApiFile`

**Gateway** — `registerKiwiPressGateway`, `authorizeKiwiPressGateway`, `readGatewayToken`, `isLoopbackAddress`

**Routes / domain** — `Posts`, `Pages`, `Users`, `Categories`, `Tags`, `Comments` and their `createWordPressRoute` / `createAliasedQueryRoute` route constants (`getAllPosts`, `getPostBySlug`, …)

**Additional WordPress clients** — `Media`, `CustomPostType`, `CustomTaxonomy`, `WordPressTypes`, `WordPressTaxonomies`, `WordPressSearch`, and `Bridge`. Bridge errors use `BridgeError`.

**Route utils** — `requestWordPress`, `requestWordPressPage`, `createWordPressRoute`, `createAliasedQueryRoute`, `createAliasedQueryRouteFromKeys`, `getLastParam`, `buildCollectionQueryEndpoint`

**Types** — `WPCoreConfig`, `RouteParams`, `AuthStrategy`, `WPAuthCredentials`, `CmsMode`, `CmsCollection`, `CollectionSlug`, `CollectionTypeDefinition`, `CmsDocument`, `ContentRecord`, `ContentStatus`, `NectarinePost`, `CmsSnapshot`, `TransferRequest`, `TransferOptions`, `TransferResult`, `TransferPreview`, `CmsPersistence`, `CmsPersistenceKind`, `PostgresPersistenceOptions`, `SqlExecutor`, `KiwiPressConfig`, `KiwiPressGatewayOptions`, `NectarineApiRoute`, `WordPressClients`, `WordPressPage`, `NativeCms`

`example.ts` is not exported.

## `KiwiPress`

```ts
static connect(config?: KiwiPressConfig): KiwiPress
constructor(config?: KiwiPressConfig)

ready(): Promise<this>
persist(): Promise<void>
get persistence(): CmsPersistence | undefined
get wordpress(): WordPressClients  // throws without URL
get bridge(): Bridge               // throws without URL
toNectarine(store?: NectarineStore): KiwiPress
promote(): this
useWordPress(): this              // throws without URL

readonly auth: WPAuth
readonly store: NectarineStore
readonly native: NativeCms
readonly sync?: WPSync
mode: CmsMode
```

`KiwiPressConfig` is `Partial<WPCoreConfig>` plus `mode?`, `store?`, `persistence?`.

## Domain classes

See [Domain objects](./kiwipress-domain.md) for method tables. Constructors: `new Posts(config?: Partial<WPCoreConfig>)` (same for Pages, Users, Categories, Tags, Comments).

`WPClient.listAll(collection, query?)` is public on every domain instance.

## `WPAuth`

```ts
new WPAuth(credentials?: WPAuthCredentials)
static fromConfig(config: WPAuthCredentials): WPAuth
strategy(): AuthStrategy
isConfigured(): boolean
headers(): Record<string, string>
```

## `WPSync`

```ts
preview(request?: TransferRequest): Promise<TransferPreview>
transfer(request?: TransferRequest): Promise<TransferResult>
```

The default collections are posts, pages, users, categories, tags, and comments. Pass a collection array or a `TransferOptions` object. The object can opt into media with `includeMedia` and select custom post types and taxonomies by REST base with `cpts` and `taxonomies`.

`preview()` reports source counts before a migration. See [Preview a migration](./kiwipress-transfer.md#preview-a-migration) for its result shape, errors, and side effects.

## Persistence helpers

```ts
createFilePersistence(filePath: string): CmsPersistence
createPostgresPersistence(options?: {
  database?: string;
  table?: string;
  executor?: SqlExecutor;
}): CmsPersistence
persistenceFromEnv(env?: Record<string, string | undefined>): CmsPersistence | undefined
```

## Gateway

```ts
registerKiwiPressGateway(
  app: Seltzer,
  kiwi: KiwiPress,
  options?: KiwiPressGatewayOptions
): Seltzer

authorizeKiwiPressGateway(req: IncomingMessage, options?: KiwiPressGatewayOptions): boolean
```

Route table: [Gateway](./kiwipress-gateway.md).

## Error handling

The failure format depends on which API you call.

| API | Failure contract |
|---|---|
| WordPress REST clients, such as `Posts` | Non-2xx responses reject with an `Error` whose message starts with `WordPress request failed: <status>`. The client includes the HTTP status text when available. Fetch and JSON parsing errors propagate. The error has no documented structured HTTP status or WordPress error-code field. |
| `WPSync.preview()` and `transfer()` | A collection read or normalization failure rejects with an `Error` identifying the collection, using `WPSync failed to read WordPress <collection>: …`. A final save failure propagates from the persistence adapter. Earlier imports can remain in memory after transfer rejects. |
| Native collections | Missing ID or slug lookups resolve to `undefined`. An update of a missing ID rejects. A delete of a missing ID resolves to `false` if saving succeeds. |
| Native persistence | Adapter failures reject `ready()`, `persist()`, or whichever mutation triggers the save. A failed save leaves the in-memory mutation applied. Inspect the store before retrying the save. |
| `kiwi.bridge` | `isBridgeError(error)` narrows a Bridge failure to `BridgeError`. Branch on `code`, such as `bad_credentials`, `site_unreachable`, or `preview_expired`. `status` is optional. |
| Inbound `/__kiwipress` gateway | KiwiPress route failures use HTTP status and JSON `{ error: string }`. Use the status for the client decision and the message for diagnosis. |

The gateway uses `401` for failed gateway authorization, `400` for rejected inputs, `404` for missing native resources on routes that report them, and `500` for unexpected handler errors. An outbound WordPress status is part of the error message and may differ from the gateway response status. Seltzer can also reject a request before it reaches a KiwiPress handler.

See [transfer failure behavior](./kiwipress-transfer.md#when-a-transfer-fails), [native persistence](./kiwipress-native-cms.md#persistence-interface), and [troubleshooting](./kiwipress-troubleshooting.md).

## Normalize

```ts
normalizeWordPressItem(collection: CollectionSlug, value: unknown, sourceUrl?: string): ContentRecord
normalizeWordPressCollection(collection: CollectionSlug, value: unknown, sourceUrl?: string): ContentRecord[]
toNectarinePost(record: ContentRecord): NectarinePost
extractTextValue(value: unknown): string
asCollection(value: unknown): unknown[]
```

## YAML

```ts
loadNectarineApi(data: YAMLdata | Record<string, unknown>): NectarineApiRoute[]
loadNectarineApiFile(filepath: string): NectarineApiRoute[]
```

## Route factories

```ts
createWordPressRoute(config: ApiDefinition, init?: RequestInit): Route<Endpoint>
createAliasedQueryRoute(config, collection, queryKey): Route<Endpoint>
createAliasedQueryRouteFromKeys(config, collection, queryKeys): Route<Endpoint>
requestWordPress(ctx: Endpoint, init?: RequestInit): Promise<any>
requestWordPressPage(ctx: Endpoint, init?: RequestInit): Promise<WordPressPage>
```

`Route` / `Endpoint` are Seltzer types. Handlers on these routes call `fetch`, they do not return `ResponseData` for `listen`.

## Env vars (Node)

| Var | Used by |
|---|---|
| `WP_URL` | `WPCore`, `KiwiPress` |
| `WP_API` | `apiBase` |
| `WP_USER` / `WP_APP_PASSWORD` | Basic |
| `WP_TOKEN` | Bearer |
| `WP_API_KEY` | `X-API-Key` |
| `WP_ALLOW_SELF_SIGNED` | `1` / `true` / `yes` |
| `KIWIPRESS_CMS_FILE` | `persistenceFromEnv` file |
| `KIWIPRESS_PG_DB` / `PG_DB` | `persistenceFromEnv` Postgres |
| `KIWIPRESS_GATEWAY_TOKEN` | dashboard backend (not read by the library constructor) |
| `KIWIPRESS_API_PORT` | dashboard backend |
| `VITE_KIWIPRESS_GATEWAY_TOKEN` | Local dashboard development only. Vite embeds it in the browser bundle. |
