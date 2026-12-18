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

import { isRecord, QueryCompileError } from "./errors.js";
import { parseOrderByFragment, parseWhereFragment, whereNodeToYaml } from "./fragments.js";
import { isSqlIdentifierPath, quoteIdentPath } from "./identifiers.js";
import { inferMethodFromType, normalizeQuery } from "./normalize.js";
import {
    BIND_CASTS,
    normalizePlaceholder,
    PLACEHOLDER,
    TYPED_PLACEHOLDER,
} from "./placeholders.js";

export { isRecord, QueryCompileError } from "./errors.js";

export const OP_TOKENS = {
    eq: "=",
    gt: ">",
    lt: "<",
    lte: "<=",
    gte: ">=",
    neq: "!=",
    in: "IN",
    not_in: "NOT IN",
    is_null: "IS NULL",
    is_not_null: "IS NOT NULL",
    /** JSONB containment (`payload @> $1::jsonb`). */
    contains: "@>",
    /** JSONB key exists (`payload ? $1`). */
    has_key: "?",
} as const;

export const CRUD_METHODS = ["get", "create", "update", "delete"] as const;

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

type CompileScope = {
    options?: CompileQueryOptions;
    table?: string;
};

/** Comparisons whose right-hand bind is the JSON value, not extracted text or a key name. */
const JSON_VALUE_OPS = new Set<OperatorToken>(["eq", "neq", "contains"]);

/** Operators that keep a JSONB operand (`->`) instead of text (`->>`). */
const JSONB_KEEP_OPS = new Set<OperatorToken>(["contains", "has_key"]);

export type CleanedQueries = {
    type: string;
    method: CrudMethod;
    queries: Record<string, unknown>;
};

const NOW_LITERAL = /^now\(\)$/i;
const ALLOWED_CASTS = new Set<string>(BIND_CASTS);

export function isCrudMethod(value: unknown): value is CrudMethod {
    return typeof value === "string" && (CRUD_METHODS as readonly string[]).includes(value);
}

export function isCleanedQueries(value: unknown): value is CleanedQueries {
    return (
        isRecord(value) &&
        typeof value.type === "string" &&
        isCrudMethod(value.method) &&
        isRecord(value.queries)
    );
}

function assertIdentifier(name: string, label: string): void {
    if (!isSqlIdentifierPath(name)) {
        throw new QueryCompileError(`Invalid ${label}: ${name}`);
    }
}

function ident(name: string, scope?: CompileScope): string {
    return quoteIdentPath(name, scope?.options?.vendor);
}

function compileFunction(fn: unknown): string {
    if (typeof fn !== "string") {
        throw new QueryCompileError("SQL function name must be a string");
    }
    if (fn.toLowerCase() !== "now") {
        throw new QueryCompileError(`Unknown SQL function: ${fn}`);
    }
    return "NOW()";
}

function compileConst(value: unknown): string {
    if (value === null) {
        return "NULL";
    }
    if (typeof value === "boolean") {
        return value ? "TRUE" : "FALSE";
    }
    if (typeof value === "number" && Number.isFinite(value)) {
        return String(value);
    }
    if (typeof value === "string") {
        return `'${value.replace(/'/g, "''")}'`;
    }
    throw new QueryCompileError(
        `Unsupported constant ${JSON.stringify(value)}; use a boolean, number, string, or null`,
    );
}

function compileTypedValue(value: Record<string, unknown>): string {
    const cast = value.cast;
    if (typeof cast !== "string" || !ALLOWED_CASTS.has(cast.toLowerCase())) {
        throw new QueryCompileError(
            `Unsupported cast ${JSON.stringify(cast)}; allowed: ${[...ALLOWED_CASTS].join(", ")}`,
        );
    }

    const inner = value.value !== undefined ? value.value : value.placeholder;
    if (inner === undefined) {
        throw new QueryCompileError("cast requires value (a $N placeholder)");
    }

    return `${compileValue(inner)}::${cast.toLowerCase()}`;
}

export function compileValue(value: unknown): string {
    if (isRecord(value) && "cast" in value) {
        return compileTypedValue(value);
    }
    if (isRecord(value) && "fn" in value) {
        return compileFunction(value.fn);
    }
    if (isRecord(value) && "const" in value) {
        return compileConst(value.const);
    }

    if (typeof value === "string") {
        if (PLACEHOLDER.test(value) || TYPED_PLACEHOLDER.test(value)) {
            return normalizePlaceholder(value);
        }
        if (NOW_LITERAL.test(value)) {
            return "NOW()";
        }
        throw new QueryCompileError(
            `Unsupported value ${JSON.stringify(value)}; use a $1-style placeholder, $1::jsonb, or { fn: now }`,
        );
    }

    throw new QueryCompileError(
        `Unsupported value ${JSON.stringify(value)}; use a $1-style placeholder, $1::jsonb, or { fn: now }`,
    );
}

/**
 * Stamp `::json` / `::jsonb` onto a bare `$N` when the schema column is JSON.
 * Explicit `$N::cast` and non-placeholders (`NOW()`, constants) stay as compiled.
 */
function compileBoundValue(value: unknown, scope: CompileScope, column?: string): string {
    const sql = compileValue(value);
    if (!column || !scope.table || !scope.options?.jsonColumns) {
        return sql;
    }
    if (!PLACEHOLDER.test(sql)) {
        return sql;
    }
    const cast = scope.options.jsonColumns.get(`${scope.table}.${column}`);
    if (!cast) {
        return sql;
    }
    return `${sql}::${cast}`;
}

function returningClause(query: Record<string, unknown>, nested?: unknown): string {
    const fromNested = isRecord(nested) ? nested.returning : undefined;
    const returning = query.returning !== undefined ? query.returning : fromNested;
    if (returning === undefined) {
        return "";
    }
    return ` RETURNING ${normalizeColumns(returning, "returning", true).join(", ")}`;
}

function rawColumnNames(columns: unknown): string[] {
    if (typeof columns === "string") {
        return [columns.trim()];
    }
    if (!Array.isArray(columns)) {
        return [];
    }
    return columns.map((column) => (typeof column === "string" ? column.trim() : ""));
}

function normalizeColumns(columns: unknown, label: string, allowStar: boolean, scope?: CompileScope): string[] {
    if (typeof columns === "string") {
        const trimmed = columns.trim();
        if (trimmed === "*") {
            if (!allowStar) {
                throw new QueryCompileError(`${label} cannot include *`);
            }
            return ["*"];
        }
        assertIdentifier(trimmed, label);
        return [ident(trimmed, scope)];
    }

    if (!Array.isArray(columns) || columns.length === 0) {
        throw new QueryCompileError(`${label} must be a non-empty string or array`);
    }

    return columns.map((column, index) => {
        if (typeof column !== "string") {
            throw new QueryCompileError(`${label}[${index}] must be a string`);
        }
        if (column === "*") {
            if (!allowStar) {
                throw new QueryCompileError(`${label} cannot include *`);
            }
            return "*";
        }
        assertIdentifier(column, label);
        return ident(column, scope);
    });
}

function normalizeJsonPath(path: unknown): string[] | undefined {
    if (path === undefined) {
        return undefined;
    }

    const keys = typeof path === "string" ? [path] : path;
    if (!Array.isArray(keys) || keys.length === 0) {
        throw new QueryCompileError("where.path must be a string or a non-empty array of strings");
    }

    return keys.map((key, index) => {
        if (typeof key !== "string" || key.length === 0) {
            throw new QueryCompileError(`where.path[${index}] must be a non-empty string`);
        }
        if (PLACEHOLDER.test(key) || TYPED_PLACEHOLDER.test(key)) {
            throw new QueryCompileError("JSONB path keys must be YAML-authored constants, not $N binds");
        }
        return key;
    });
}

/**
 * `payload`, `payload->>'catalog'`, or `payload->'tags'` (JSONB ops keep jsonb).
 * Path keys are compile-time constants — never interpolated user input.
 */
function compileJsonOperand(column: string, path: string[] | undefined, operator: OperatorToken, scope: CompileScope): string {
    const root = ident(column, scope);
    if (path === undefined || path.length === 0) {
        return root;
    }

    const keepJsonb = JSONB_KEEP_OPS.has(operator);
    if (keepJsonb) {
        return path.reduce((expr, key) => `${expr}->${compileConst(key)}`, root);
    }

    if (path.length === 1) {
        return `${root}->>${compileConst(path[0])}`;
    }

    const head = path.slice(0, -1).reduce((expr, key) => `${expr}->${compileConst(key)}`, root);
    return `${head}->>${compileConst(path[path.length - 1])}`;
}

function compileCount(item: Record<string, unknown>, scope: CompileScope): string {
    if (typeof item.fn !== "string" || item.fn.toLowerCase() !== "count") {
        throw new QueryCompileError(
            `Unknown select function: ${String(item.fn)}; allowed: count`,
        );
    }

    let inner = "*";
    if (item.column !== undefined) {
        if (item.column !== "*" && typeof item.column !== "string") {
            throw new QueryCompileError("count.column must be * or an identifier");
        }
        if (item.column !== "*") {
            assertIdentifier(item.column, "count");
            inner = ident(item.column, scope);
        }
    }

    let sql = `COUNT(${inner})`;
    if (item.as !== undefined) {
        if (typeof item.as !== "string") {
            throw new QueryCompileError("count.as must be an identifier");
        }
        assertIdentifier(item.as, "alias");
        sql += ` AS ${ident(item.as, scope)}`;
    }
    return sql;
}

function compileSelectList(select: unknown, scope: CompileScope): string {
    if (isRecord(select) && "fn" in select) {
        return compileCount(select, scope);
    }

    if (typeof select === "string") {
        return normalizeColumns(select, "select", true, scope).join(", ");
    }

    if (!Array.isArray(select) || select.length === 0) {
        throw new QueryCompileError("select must be a non-empty string or array");
    }

    const items = select.map((item, index) => {
        if (isRecord(item) && "fn" in item) {
            return { kind: "count" as const, sql: compileCount(item, scope) };
        }
        if (typeof item !== "string") {
            throw new QueryCompileError(`select[${index}] must be a string or { fn: count }`);
        }
        if (item === "*") {
            return { kind: "column" as const, sql: "*" };
        }
        assertIdentifier(item, "select");
        return { kind: "column" as const, sql: ident(item, scope) };
    });

    const counts = items.filter((item) => item.kind === "count");
    if (counts.length > 0 && items.length !== counts.length) {
        throw new QueryCompileError("COUNT cannot mix with other select columns (GROUP BY is not compiled)");
    }
    if (counts.length > 1) {
        throw new QueryCompileError("COUNT must be the only select item");
    }

    return items.map((item) => item.sql).join(", ");
}

function isCountSelect(select: unknown): boolean {
    if (isRecord(select) && typeof select.fn === "string" && select.fn.toLowerCase() === "count") {
        return true;
    }
    return (
        Array.isArray(select) &&
        select.length === 1 &&
        isRecord(select[0]) &&
        typeof select[0].fn === "string" &&
        select[0].fn.toLowerCase() === "count"
    );
}

function compileInList(value: unknown): string {
    if (isRecord(value) && "list" in value) {
        if (!Array.isArray(value.list) || value.list.length === 0) {
            throw new QueryCompileError("IN list cannot be empty");
        }
        return value.list.map((item) => compileValue(item)).join(", ");
    }
    if (isRecord(value) && "const" in value && Array.isArray(value.const)) {
        if (value.const.length === 0) {
            throw new QueryCompileError("IN list cannot be empty");
        }
        return value.const.map((item) => compileConst(item)).join(", ");
    }
    if (Array.isArray(value) && value.length > 0) {
        return value.map((item) => compileValue(item)).join(", ");
    }
    throw new QueryCompileError("IN / NOT IN requires a non-empty list");
}

function compilePredicate(where: Record<string, unknown>, scope: CompileScope): string {
    const { column, operator, value } = where;

    if (typeof column !== "string") {
        throw new QueryCompileError("where.column is required");
    }
    assertIdentifier(column, "column");

    if (typeof operator !== "string") {
        throw new QueryCompileError("where.operator is required");
    }
    if (!(operator in OP_TOKENS)) {
        throw new QueryCompileError(`Unknown operator: ${operator}`);
    }

    const token = operator as OperatorToken;
    const sqlOp = OP_TOKENS[token];
    const path = normalizeJsonPath(where.path);
    const left = compileJsonOperand(column, path, token, scope);

    if (operator === "is_null" || operator === "is_not_null") {
        if (value !== undefined) {
            throw new QueryCompileError(`${operator} does not take a value`);
        }
        return `${left} ${sqlOp}`;
    }

    if (value === undefined) {
        throw new QueryCompileError("where.value is required");
    }

    if (operator === "in" || operator === "not_in") {
        return `${left} ${sqlOp} (${compileInList(value)})`;
    }

    const castColumn = path === undefined && JSON_VALUE_OPS.has(token) ? column : undefined;
    return `${left} ${sqlOp} ${compileBoundValue(value, scope, castColumn)}`;
}

function compileWhere(where: unknown, parent: "and" | "or" | undefined, scope: CompileScope): string {
    if (typeof where === "string") {
        return compileWhere(whereNodeToYaml(parseWhereFragment(where)), parent, scope);
    }

    if (Array.isArray(where)) {
        if (where.length === 0) {
            throw new QueryCompileError("where list cannot be empty");
        }
        const sql = where.map((item) => compileWhere(item, "and", scope)).join(" AND ");
        return parent === "or" ? `(${sql})` : sql;
    }

    if (!isRecord(where)) {
        throw new QueryCompileError("where must be an object");
    }

    if ("and" in where) {
        if (!Array.isArray(where.and) || where.and.length === 0) {
            throw new QueryCompileError("where.and must be a non-empty array");
        }
        const sql = where.and.map((item) => compileWhere(item, "and", scope)).join(" AND ");
        return parent === "or" ? `(${sql})` : sql;
    }

    if ("or" in where) {
        if (!Array.isArray(where.or) || where.or.length === 0) {
            throw new QueryCompileError("where.or must be a non-empty array");
        }
        const sql = where.or.map((item) => compileWhere(item, "or", scope)).join(" OR ");
        return parent === "and" ? `(${sql})` : sql;
    }

    return compilePredicate(where, scope);
}

function compileOrderBy(orderBy: unknown, scope: CompileScope): string {
    const terms = typeof orderBy === "string" ? parseOrderByFragment(orderBy) : orderBy;

    if (!Array.isArray(terms) || terms.length === 0) {
        throw new QueryCompileError("orderBy must be a non-empty list");
    }

    return terms
        .map((term, index) => {
            if (typeof term === "string") {
                assertIdentifier(term, "orderBy");
                return ident(term, scope);
            }
            if (!isRecord(term) || typeof term.column !== "string") {
                throw new QueryCompileError(`orderBy[${index}] requires column`);
            }
            assertIdentifier(term.column, "orderBy");
            if (term.direction === undefined) {
                return ident(term.column, scope);
            }
            if (term.direction !== "ASC" && term.direction !== "DESC") {
                throw new QueryCompileError(`Invalid orderBy direction: ${String(term.direction)}`);
            }
            return `${ident(term.column, scope)} ${term.direction}`;
        })
        .join(", ");
}

function compileSelect(query: Record<string, unknown>, scope: CompileScope): string {
    if (typeof query.from !== "string") {
        throw new QueryCompileError("SELECT requires from");
    }
    assertIdentifier(query.from, "table");

    const tableScope: CompileScope = { ...scope, table: query.from };
    const fields = compileSelectList(query.select, scope);
    let sql = `SELECT ${fields} FROM ${ident(query.from, scope)}`;

    if (query.where !== undefined) {
        sql += ` WHERE ${compileWhere(query.where, undefined, tableScope)}`;
    }
    if (query.orderBy !== undefined) {
        if (isCountSelect(query.select)) {
            throw new QueryCompileError("COUNT cannot include orderBy (GROUP BY is not compiled)");
        }
        sql += ` ORDER BY ${compileOrderBy(query.orderBy, scope)}`;
    }

    return sql;
}

function compileExists(query: Record<string, unknown>, scope: CompileScope): string {
    let from: unknown;
    let where: unknown;

    if (query.exists === true) {
        from = query.from;
        where = query.where;
    } else if (isRecord(query.exists)) {
        from = query.exists.from ?? query.from;
        where = query.exists.where ?? query.where;
    } else {
        throw new QueryCompileError("exists must be true or an object with from");
    }

    if (typeof from !== "string") {
        throw new QueryCompileError("EXISTS requires from");
    }
    assertIdentifier(from, "table");

    if (query.select !== undefined) {
        throw new QueryCompileError("EXISTS cannot include select");
    }
    if (query.orderBy !== undefined) {
        throw new QueryCompileError("EXISTS cannot include orderBy");
    }

    const tableScope: CompileScope = { ...scope, table: from };
    let sql = `SELECT EXISTS(SELECT 1 FROM ${ident(from, scope)}`;
    if (where !== undefined) {
        sql += ` WHERE ${compileWhere(where, undefined, tableScope)}`;
    }
    return `${sql})`;
}

const ON_CONFLICT_KEYS = new Set(["target", "do", "action", "set"]);

const ON_CONFLICT_DO = {
    nothing: "nothing",
    update: "update",
    do_nothing: "nothing",
    do_update: "update",
} as const;

type OnConflictDo = "nothing" | "update";

function normalizeOnConflictTarget(target: unknown): string[] {
    const raw = typeof target === "string"
        ? target.split(",").map((part) => part.trim()).filter(Boolean)
        : target;

    if (!Array.isArray(raw) || raw.length === 0) {
        throw new QueryCompileError(
            "onConflict.target must be a column or a non-empty list of columns",
        );
    }

    return raw.map((column, index) => {
        if (typeof column !== "string") {
            throw new QueryCompileError(`onConflict.target[${index}] must be a string`);
        }
        assertIdentifier(column, "onConflict.target");
        return ident(column);
    });
}

function resolveOnConflictDo(onConflict: Record<string, unknown>): OnConflictDo {
    const tokens: string[] = [];

    if (onConflict.do !== undefined) {
        if (typeof onConflict.do !== "string") {
            throw new QueryCompileError("onConflict.do must be nothing or update");
        }
        tokens.push(onConflict.do.toLowerCase());
    }
    if (onConflict.action !== undefined) {
        if (typeof onConflict.action !== "string") {
            throw new QueryCompileError("onConflict.action must be do_nothing or do_update");
        }
        tokens.push(onConflict.action.toLowerCase());
    }

    if (tokens.length === 0) {
        throw new QueryCompileError(
            "onConflict requires do (nothing|update) or action (do_nothing|do_update)",
        );
    }

    const resolved = tokens.map((token) => {
        if (!(token in ON_CONFLICT_DO)) {
            throw new QueryCompileError(`Unknown onConflict action: ${token}`);
        }
        return ON_CONFLICT_DO[token as keyof typeof ON_CONFLICT_DO];
    });

    if (resolved.some((item) => item !== resolved[0])) {
        throw new QueryCompileError("onConflict.do and onConflict.action must agree");
    }

    return resolved[0] ?? "nothing";
}

/**
 * Postgres `ON CONFLICT (cols) DO NOTHING` or
 * `DO UPDATE SET col = EXCLUDED.col` (allowlisted columns only).
 * No `ON CONSTRAINT`, no DO UPDATE WHERE, no expressions in SET.
 */
function compileOnConflict(onConflict: unknown): string {
    if (!isRecord(onConflict)) {
        throw new QueryCompileError("onConflict must be an object");
    }

    for (const key of Object.keys(onConflict)) {
        if (!ON_CONFLICT_KEYS.has(key)) {
            throw new QueryCompileError(`Unknown onConflict key: ${key}`);
        }
    }

    const targets = normalizeOnConflictTarget(onConflict.target);
    const action = resolveOnConflictDo(onConflict);

    if (action === "nothing") {
        if (onConflict.set !== undefined) {
            throw new QueryCompileError("onConflict do nothing cannot include set");
        }
        return `ON CONFLICT (${targets.join(", ")}) DO NOTHING`;
    }

    const setCols = normalizeColumns(onConflict.set, "onConflict.set", false);
    const assignments = setCols.map((column) => `${column} = EXCLUDED.${column}`);
    return `ON CONFLICT (${targets.join(", ")}) DO UPDATE SET ${assignments.join(", ")}`;
}

function compileInsert(query: Record<string, unknown>, scope: CompileScope): string {
    if (!isRecord(query.insert)) {
        throw new QueryCompileError("INSERT requires an insert object");
    }

    const { into, columns, values } = query.insert;

    if (typeof into !== "string") {
        throw new QueryCompileError("INSERT requires insert.into");
    }
    assertIdentifier(into, "table");

    const cols = normalizeColumns(columns, "columns", false, scope);
    const rawCols = rawColumnNames(columns);

    if (!Array.isArray(values) || values.length === 0) {
        throw new QueryCompileError("INSERT requires insert.values");
    }
    if (cols.length !== values.length) {
        throw new QueryCompileError("INSERT columns and values must have the same length");
    }

    const tableScope: CompileScope = { ...scope, table: into };
    const compiled = values.map((value, index) =>
        compileBoundValue(value, tableScope, rawCols[index]),
    );
    let sql = `INSERT INTO ${ident(into, scope)} (${cols.join(", ")}) VALUES (${compiled.join(", ")})`;

    const onConflict = query.onConflict ?? query.insert.onConflict;
    const duplicate = query.onDuplicateKeyUpdate ?? query.insert.onDuplicateKeyUpdate;
    if (duplicate !== undefined) {
        if (scope.options?.vendor !== "mysql" || onConflict !== undefined) {
            throw new QueryCompileError("onDuplicateKeyUpdate requires MySQL and cannot be combined with onConflict");
        }
        const assignments = normalizeColumns(duplicate, "onDuplicateKeyUpdate", false, scope).map((column) => {
            const index = cols.indexOf(column);
            if (index < 0) {
                throw new QueryCompileError(`onDuplicateKeyUpdate column must be in insert.columns: ${column}`);
            }
            return `${cols[index]} = ${compiled[index]}`;
        });
        sql += ` ON DUPLICATE KEY UPDATE ${assignments.join(", ")}`;
    }
    if (onConflict !== undefined) {
        sql += ` ${compileOnConflict(onConflict)}`;
    }

    sql += returningClause(query, query.insert);

    return sql;
}

function compileUpdate(query: Record<string, unknown>, scope: CompileScope): string {
    if (typeof query.table !== "string") {
        throw new QueryCompileError("UPDATE requires table");
    }
    assertIdentifier(query.table, "table");

    const cols = normalizeColumns(query.set, "set", false, scope);
    const rawCols = rawColumnNames(query.set);
    const values = query.values;

    if (!Array.isArray(values) || values.length === 0) {
        throw new QueryCompileError("UPDATE requires values");
    }
    if (cols.length !== values.length) {
        throw new QueryCompileError("UPDATE set and values must have the same length");
    }
    if (query.where === undefined) {
        throw new QueryCompileError("UPDATE requires a where clause");
    }

    const tableScope: CompileScope = { ...scope, table: query.table };
    const assignments = cols.map(
        (column, index) =>
            `${column} = ${compileBoundValue(values[index], tableScope, rawCols[index])}`,
    );

    return `UPDATE ${ident(query.table, scope)} SET ${assignments.join(", ")} WHERE ${compileWhere(query.where, undefined, tableScope)}${returningClause(query)}`;
}

function compileDelete(query: Record<string, unknown>, scope: CompileScope): string {
    if (typeof query.from !== "string") {
        throw new QueryCompileError("DELETE requires from");
    }
    assertIdentifier(query.from, "table");

    if (query.where === undefined) {
        throw new QueryCompileError("DELETE requires a where clause");
    }

    const tableScope: CompileScope = { ...scope, table: query.from };
    return `DELETE FROM ${ident(query.from, scope)} WHERE ${compileWhere(query.where, undefined, tableScope)}${returningClause(query)}`;
}

function inferQueryKind(query: Record<string, unknown>): CrudMethod {
    const hasInsert = "insert" in query;
    const hasSelect = "select" in query;
    const hasSet = "set" in query;
    const hasExists = query.exists === true || isRecord(query.exists);
    const markers = [hasInsert, hasSelect, hasSet, hasExists].filter(Boolean).length;

    if (markers > 1) {
        throw new QueryCompileError(
            "Ambiguous query shape; pass a CRUD method (get|create|update|delete)",
        );
    }
    if (hasInsert) {
        return "create";
    }
    if (hasSelect || hasExists) {
        return "get";
    }
    if (hasSet) {
        return "update";
    }

    throw new QueryCompileError(
        "Unsupported or ambiguous query shape; pass a CRUD method (get|create|update|delete)",
    );
}

function rejectOnConflictUnlessInsert(query: Record<string, unknown>, method: CrudMethod): void {
    if (method === "create") {
        return;
    }
    if ("onConflict" in query) {
        throw new QueryCompileError("onConflict is only valid on INSERT");
    }
    if ("onDuplicateKeyUpdate" in query) {
        throw new QueryCompileError("onDuplicateKeyUpdate is only valid on INSERT");
    }
}

function compileByMethod(
    query: Record<string, unknown>,
    method: CrudMethod,
    options?: CompileQueryOptions,
): string {
    rejectOnConflictUnlessInsert(query, method);
    const scope: CompileScope = { options };
    switch (method) {
        case "get":
            if (query.exists === true || isRecord(query.exists)) {
                return compileExists(query, scope);
            }
            if (!("select" in query)) {
                throw new QueryCompileError("GET query requires select or exists");
            }
            return compileSelect(query, scope);
        case "create":
            if (!("insert" in query)) {
                throw new QueryCompileError("CREATE query requires insert");
            }
            return compileInsert(query, scope);
        case "update":
            if (!("set" in query)) {
                throw new QueryCompileError("UPDATE query requires set");
            }
            return compileUpdate(query, scope);
        case "delete":
            if ("select" in query || "insert" in query || "set" in query) {
                throw new QueryCompileError("DELETE query has conflicting keys");
            }
            return compileDelete(query, scope);
    }
}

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
export function compileQuery(
    query: unknown,
    method?: CrudMethod,
    options?: CompileQueryOptions,
): string {
    if (!isRecord(query)) {
        throw new QueryCompileError("Query must be an object");
    }

    const resolvedMethod = method ?? inferMethodFromType(query);
    const normalized = normalizeQuery(query, resolvedMethod);
    const kind = resolvedMethod ?? inferQueryKind(normalized);
    return compileByMethod(normalized, kind, options);
}
