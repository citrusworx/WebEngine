/**
 * Shared YAML-query → SQL compiler.
 *
 * Canonical phonics shape (Postgres-first): `models/user/db/pg/user.yml`
 *   resource → get|create|update|delete → QueryName → clause object
 *
 * Blackwater `type: SELECT` YAML is normalized onto this shape first
 * (`normalizeQuery`). Blog `queries:` maps are not compiled here.
 *
 * Also compiled: `COUNT(*)` (`{ fn: count }` / `count: true`),
 * `EXISTS` (`exists: true`), JSONB `@>` / `?` / `->>`,
 * INSERT `onConflict` (`DO NOTHING` / `DO UPDATE SET col = EXCLUDED.col`),
 * `returning` on INSERT, UPDATE, and DELETE (Postgres `RETURNING`).
 */
export { isRecord, QueryCompileError } from "./errors.js";
export declare const OP_TOKENS: {
    readonly eq: "=";
    readonly gt: ">";
    readonly lt: "<";
    readonly lte: "<=";
    readonly gte: ">=";
    readonly neq: "!=";
    readonly in: "IN";
    readonly not_in: "NOT IN";
    readonly is_null: "IS NULL";
    readonly is_not_null: "IS NOT NULL";
    /** JSONB containment (`payload @> $1::jsonb`). */
    readonly contains: "@>";
    /** JSONB key exists (`payload ? $1`). */
    readonly has_key: "?";
};
export declare const CRUD_METHODS: readonly ["get", "create", "update", "delete"];
export type OperatorToken = keyof typeof OP_TOKENS;
export type optokens = typeof OP_TOKENS;
export type CrudMethod = (typeof CRUD_METHODS)[number];
export type JsonColumnCast = "json" | "jsonb";
/**
 * Optional compile context. `jsonColumns` comes from schema YAML
 * (`schemaJsonColumns`): keys are `${table}.${column}`.
 * Bare `$N` binds on those columns become `$N::json` or `$N::jsonb`.
 * An explicit cast is left as written.
 */
export type CompileQueryOptions = {
    jsonColumns?: ReadonlyMap<string, JsonColumnCast>;
    vendor?: "postgres" | "mysql";
};
export type CleanedQueries = {
    type: string;
    method: CrudMethod;
    queries: Record<string, unknown>;
};
export declare function isCrudMethod(value: unknown): value is CrudMethod;
export declare function isCleanedQueries(value: unknown): value is CleanedQueries;
export declare function compileValue(value: unknown): string;
/**
 * Compile a single query object (the value under `resource.method.QueryName`)
 * into a parameterized SQL string.
 *
 * Pass `method` from `clean_parse` / `buildQuery` so DELETE is not inferred
 * from a bare `from` clause (a malformed GET missing `select`).
 * Without `method`, `type: SELECT|INSERT|UPDATE|DELETE` or an unambiguous
 * `select` / `insert` / `set` shape is enough.
 *
 * Blackwater `type: SELECT` objects are normalized onto the canonical
 * phonics shape before assembly. INSERT may include `onConflict`.
 * UPDATE and DELETE may include `returning` (same clause as INSERT).
 *
 * Pass `options.jsonColumns` from {@link schemaJsonColumns} so bare `$N`
 * binds on schema `json` / `jsonb` columns gain `::json` / `::jsonb`.
 */
export declare function compileQuery(query: unknown, method?: CrudMethod, options?: CompileQueryOptions): string;
