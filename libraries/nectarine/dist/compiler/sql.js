"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CRUD_METHODS = exports.OP_TOKENS = exports.QueryCompileError = exports.isRecord = void 0;
exports.isCrudMethod = isCrudMethod;
exports.isCleanedQueries = isCleanedQueries;
exports.compileValue = compileValue;
exports.compileQuery = compileQuery;
const errors_js_1 = require("./errors.js");
const fragments_js_1 = require("./fragments.js");
const identifiers_js_1 = require("./identifiers.js");
const normalize_js_1 = require("./normalize.js");
const placeholders_js_1 = require("./placeholders.js");
var errors_js_2 = require("./errors.js");
Object.defineProperty(exports, "isRecord", { enumerable: true, get: function () { return errors_js_2.isRecord; } });
Object.defineProperty(exports, "QueryCompileError", { enumerable: true, get: function () { return errors_js_2.QueryCompileError; } });
exports.OP_TOKENS = {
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
};
exports.CRUD_METHODS = ["get", "create", "update", "delete"];
/** Comparisons whose right-hand bind is the JSON value, not extracted text or a key name. */
const JSON_VALUE_OPS = new Set(["eq", "neq", "contains"]);
/** Operators that keep a JSONB operand (`->`) instead of text (`->>`). */
const JSONB_KEEP_OPS = new Set(["contains", "has_key"]);
const NOW_LITERAL = /^now\(\)$/i;
const ALLOWED_CASTS = new Set(placeholders_js_1.BIND_CASTS);
function isCrudMethod(value) {
    return typeof value === "string" && exports.CRUD_METHODS.includes(value);
}
function isCleanedQueries(value) {
    return ((0, errors_js_1.isRecord)(value) &&
        typeof value.type === "string" &&
        isCrudMethod(value.method) &&
        (0, errors_js_1.isRecord)(value.queries));
}
function assertIdentifier(name, label) {
    if (!(0, identifiers_js_1.isSqlIdentifierPath)(name)) {
        throw new errors_js_1.QueryCompileError(`Invalid ${label}: ${name}`);
    }
}
function ident(name, scope) {
    return (0, identifiers_js_1.quoteIdentPath)(name, scope?.options?.vendor);
}
function compileFunction(fn) {
    if (typeof fn !== "string") {
        throw new errors_js_1.QueryCompileError("SQL function name must be a string");
    }
    if (fn.toLowerCase() !== "now") {
        throw new errors_js_1.QueryCompileError(`Unknown SQL function: ${fn}`);
    }
    return "NOW()";
}
function compileConst(value) {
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
    throw new errors_js_1.QueryCompileError(`Unsupported constant ${JSON.stringify(value)}; use a boolean, number, string, or null`);
}
function compileTypedValue(value) {
    const cast = value.cast;
    if (typeof cast !== "string" || !ALLOWED_CASTS.has(cast.toLowerCase())) {
        throw new errors_js_1.QueryCompileError(`Unsupported cast ${JSON.stringify(cast)}; allowed: ${[...ALLOWED_CASTS].join(", ")}`);
    }
    const inner = value.value !== undefined ? value.value : value.placeholder;
    if (inner === undefined) {
        throw new errors_js_1.QueryCompileError("cast requires value (a $N placeholder)");
    }
    return `${compileValue(inner)}::${cast.toLowerCase()}`;
}
function compileValue(value) {
    if ((0, errors_js_1.isRecord)(value) && "cast" in value) {
        return compileTypedValue(value);
    }
    if ((0, errors_js_1.isRecord)(value) && "fn" in value) {
        return compileFunction(value.fn);
    }
    if ((0, errors_js_1.isRecord)(value) && "const" in value) {
        return compileConst(value.const);
    }
    if (typeof value === "string") {
        if (placeholders_js_1.PLACEHOLDER.test(value) || placeholders_js_1.TYPED_PLACEHOLDER.test(value)) {
            return (0, placeholders_js_1.normalizePlaceholder)(value);
        }
        if (NOW_LITERAL.test(value)) {
            return "NOW()";
        }
        throw new errors_js_1.QueryCompileError(`Unsupported value ${JSON.stringify(value)}; use a $1-style placeholder, $1::jsonb, or { fn: now }`);
    }
    throw new errors_js_1.QueryCompileError(`Unsupported value ${JSON.stringify(value)}; use a $1-style placeholder, $1::jsonb, or { fn: now }`);
}
/**
 * Stamp `::json` / `::jsonb` onto a bare `$N` when the schema column is JSON.
 * Explicit `$N::cast` and non-placeholders (`NOW()`, constants) stay as compiled.
 */
function compileBoundValue(value, scope, column) {
    const sql = compileValue(value);
    if (!column || !scope.table || !scope.options?.jsonColumns) {
        return sql;
    }
    if (!placeholders_js_1.PLACEHOLDER.test(sql)) {
        return sql;
    }
    const cast = scope.options.jsonColumns.get(`${scope.table}.${column}`);
    if (!cast) {
        return sql;
    }
    return `${sql}::${cast}`;
}
function returningClause(query, nested) {
    const fromNested = (0, errors_js_1.isRecord)(nested) ? nested.returning : undefined;
    const returning = query.returning !== undefined ? query.returning : fromNested;
    if (returning === undefined) {
        return "";
    }
    return ` RETURNING ${normalizeColumns(returning, "returning", true).join(", ")}`;
}
function rawColumnNames(columns) {
    if (typeof columns === "string") {
        return [columns.trim()];
    }
    if (!Array.isArray(columns)) {
        return [];
    }
    return columns.map((column) => (typeof column === "string" ? column.trim() : ""));
}
function normalizeColumns(columns, label, allowStar, scope) {
    if (typeof columns === "string") {
        const trimmed = columns.trim();
        if (trimmed === "*") {
            if (!allowStar) {
                throw new errors_js_1.QueryCompileError(`${label} cannot include *`);
            }
            return ["*"];
        }
        assertIdentifier(trimmed, label);
        return [ident(trimmed, scope)];
    }
    if (!Array.isArray(columns) || columns.length === 0) {
        throw new errors_js_1.QueryCompileError(`${label} must be a non-empty string or array`);
    }
    return columns.map((column, index) => {
        if (typeof column !== "string") {
            throw new errors_js_1.QueryCompileError(`${label}[${index}] must be a string`);
        }
        if (column === "*") {
            if (!allowStar) {
                throw new errors_js_1.QueryCompileError(`${label} cannot include *`);
            }
            return "*";
        }
        assertIdentifier(column, label);
        return ident(column, scope);
    });
}
function normalizeJsonPath(path) {
    if (path === undefined) {
        return undefined;
    }
    const keys = typeof path === "string" ? [path] : path;
    if (!Array.isArray(keys) || keys.length === 0) {
        throw new errors_js_1.QueryCompileError("where.path must be a string or a non-empty array of strings");
    }
    return keys.map((key, index) => {
        if (typeof key !== "string" || key.length === 0) {
            throw new errors_js_1.QueryCompileError(`where.path[${index}] must be a non-empty string`);
        }
        if (placeholders_js_1.PLACEHOLDER.test(key) || placeholders_js_1.TYPED_PLACEHOLDER.test(key)) {
            throw new errors_js_1.QueryCompileError("JSONB path keys must be YAML-authored constants, not $N binds");
        }
        return key;
    });
}
/**
 * `payload`, `payload->>'catalog'`, or `payload->'tags'` (JSONB ops keep jsonb).
 * Path keys are compile-time constants — never interpolated user input.
 */
function compileJsonOperand(column, path, operator, scope) {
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
function compileCount(item, scope) {
    if (typeof item.fn !== "string" || item.fn.toLowerCase() !== "count") {
        throw new errors_js_1.QueryCompileError(`Unknown select function: ${String(item.fn)}; allowed: count`);
    }
    let inner = "*";
    if (item.column !== undefined) {
        if (item.column !== "*" && typeof item.column !== "string") {
            throw new errors_js_1.QueryCompileError("count.column must be * or an identifier");
        }
        if (item.column !== "*") {
            assertIdentifier(item.column, "count");
            inner = ident(item.column, scope);
        }
    }
    let sql = `COUNT(${inner})`;
    if (item.as !== undefined) {
        if (typeof item.as !== "string") {
            throw new errors_js_1.QueryCompileError("count.as must be an identifier");
        }
        assertIdentifier(item.as, "alias");
        sql += ` AS ${ident(item.as, scope)}`;
    }
    return sql;
}
function compileSelectList(select, scope) {
    if ((0, errors_js_1.isRecord)(select) && "fn" in select) {
        return compileCount(select, scope);
    }
    if (typeof select === "string") {
        return normalizeColumns(select, "select", true, scope).join(", ");
    }
    if (!Array.isArray(select) || select.length === 0) {
        throw new errors_js_1.QueryCompileError("select must be a non-empty string or array");
    }
    const items = select.map((item, index) => {
        if ((0, errors_js_1.isRecord)(item) && "fn" in item) {
            return { kind: "count", sql: compileCount(item, scope) };
        }
        if (typeof item !== "string") {
            throw new errors_js_1.QueryCompileError(`select[${index}] must be a string or { fn: count }`);
        }
        if (item === "*") {
            return { kind: "column", sql: "*" };
        }
        assertIdentifier(item, "select");
        return { kind: "column", sql: ident(item, scope) };
    });
    const counts = items.filter((item) => item.kind === "count");
    if (counts.length > 0 && items.length !== counts.length) {
        throw new errors_js_1.QueryCompileError("COUNT cannot mix with other select columns (GROUP BY is not compiled)");
    }
    if (counts.length > 1) {
        throw new errors_js_1.QueryCompileError("COUNT must be the only select item");
    }
    return items.map((item) => item.sql).join(", ");
}
function isCountSelect(select) {
    if ((0, errors_js_1.isRecord)(select) && typeof select.fn === "string" && select.fn.toLowerCase() === "count") {
        return true;
    }
    return (Array.isArray(select) &&
        select.length === 1 &&
        (0, errors_js_1.isRecord)(select[0]) &&
        typeof select[0].fn === "string" &&
        select[0].fn.toLowerCase() === "count");
}
function compileInList(value) {
    if ((0, errors_js_1.isRecord)(value) && "list" in value) {
        if (!Array.isArray(value.list) || value.list.length === 0) {
            throw new errors_js_1.QueryCompileError("IN list cannot be empty");
        }
        return value.list.map((item) => compileValue(item)).join(", ");
    }
    if ((0, errors_js_1.isRecord)(value) && "const" in value && Array.isArray(value.const)) {
        if (value.const.length === 0) {
            throw new errors_js_1.QueryCompileError("IN list cannot be empty");
        }
        return value.const.map((item) => compileConst(item)).join(", ");
    }
    if (Array.isArray(value) && value.length > 0) {
        return value.map((item) => compileValue(item)).join(", ");
    }
    throw new errors_js_1.QueryCompileError("IN / NOT IN requires a non-empty list");
}
function compilePredicate(where, scope) {
    const { column, operator, value } = where;
    if (typeof column !== "string") {
        throw new errors_js_1.QueryCompileError("where.column is required");
    }
    assertIdentifier(column, "column");
    if (typeof operator !== "string") {
        throw new errors_js_1.QueryCompileError("where.operator is required");
    }
    if (!(operator in exports.OP_TOKENS)) {
        throw new errors_js_1.QueryCompileError(`Unknown operator: ${operator}`);
    }
    const token = operator;
    const sqlOp = exports.OP_TOKENS[token];
    const path = normalizeJsonPath(where.path);
    const left = compileJsonOperand(column, path, token, scope);
    if (operator === "is_null" || operator === "is_not_null") {
        if (value !== undefined) {
            throw new errors_js_1.QueryCompileError(`${operator} does not take a value`);
        }
        return `${left} ${sqlOp}`;
    }
    if (value === undefined) {
        throw new errors_js_1.QueryCompileError("where.value is required");
    }
    if (operator === "in" || operator === "not_in") {
        return `${left} ${sqlOp} (${compileInList(value)})`;
    }
    const castColumn = path === undefined && JSON_VALUE_OPS.has(token) ? column : undefined;
    return `${left} ${sqlOp} ${compileBoundValue(value, scope, castColumn)}`;
}
function compileWhere(where, parent, scope) {
    if (typeof where === "string") {
        return compileWhere((0, fragments_js_1.whereNodeToYaml)((0, fragments_js_1.parseWhereFragment)(where)), parent, scope);
    }
    if (Array.isArray(where)) {
        if (where.length === 0) {
            throw new errors_js_1.QueryCompileError("where list cannot be empty");
        }
        const sql = where.map((item) => compileWhere(item, "and", scope)).join(" AND ");
        return parent === "or" ? `(${sql})` : sql;
    }
    if (!(0, errors_js_1.isRecord)(where)) {
        throw new errors_js_1.QueryCompileError("where must be an object");
    }
    if ("and" in where) {
        if (!Array.isArray(where.and) || where.and.length === 0) {
            throw new errors_js_1.QueryCompileError("where.and must be a non-empty array");
        }
        const sql = where.and.map((item) => compileWhere(item, "and", scope)).join(" AND ");
        return parent === "or" ? `(${sql})` : sql;
    }
    if ("or" in where) {
        if (!Array.isArray(where.or) || where.or.length === 0) {
            throw new errors_js_1.QueryCompileError("where.or must be a non-empty array");
        }
        const sql = where.or.map((item) => compileWhere(item, "or", scope)).join(" OR ");
        return parent === "and" ? `(${sql})` : sql;
    }
    return compilePredicate(where, scope);
}
function compileOrderBy(orderBy, scope) {
    const terms = typeof orderBy === "string" ? (0, fragments_js_1.parseOrderByFragment)(orderBy) : orderBy;
    if (!Array.isArray(terms) || terms.length === 0) {
        throw new errors_js_1.QueryCompileError("orderBy must be a non-empty list");
    }
    return terms
        .map((term, index) => {
        if (typeof term === "string") {
            assertIdentifier(term, "orderBy");
            return ident(term, scope);
        }
        if (!(0, errors_js_1.isRecord)(term) || typeof term.column !== "string") {
            throw new errors_js_1.QueryCompileError(`orderBy[${index}] requires column`);
        }
        assertIdentifier(term.column, "orderBy");
        if (term.direction === undefined) {
            return ident(term.column, scope);
        }
        if (term.direction !== "ASC" && term.direction !== "DESC") {
            throw new errors_js_1.QueryCompileError(`Invalid orderBy direction: ${String(term.direction)}`);
        }
        return `${ident(term.column, scope)} ${term.direction}`;
    })
        .join(", ");
}
function compileSelect(query, scope) {
    if (typeof query.from !== "string") {
        throw new errors_js_1.QueryCompileError("SELECT requires from");
    }
    assertIdentifier(query.from, "table");
    const tableScope = { ...scope, table: query.from };
    const fields = compileSelectList(query.select, scope);
    let sql = `SELECT ${fields} FROM ${ident(query.from, scope)}`;
    if (query.where !== undefined) {
        sql += ` WHERE ${compileWhere(query.where, undefined, tableScope)}`;
    }
    if (query.orderBy !== undefined) {
        if (isCountSelect(query.select)) {
            throw new errors_js_1.QueryCompileError("COUNT cannot include orderBy (GROUP BY is not compiled)");
        }
        sql += ` ORDER BY ${compileOrderBy(query.orderBy, scope)}`;
    }
    return sql;
}
function compileExists(query, scope) {
    let from;
    let where;
    if (query.exists === true) {
        from = query.from;
        where = query.where;
    }
    else if ((0, errors_js_1.isRecord)(query.exists)) {
        from = query.exists.from ?? query.from;
        where = query.exists.where ?? query.where;
    }
    else {
        throw new errors_js_1.QueryCompileError("exists must be true or an object with from");
    }
    if (typeof from !== "string") {
        throw new errors_js_1.QueryCompileError("EXISTS requires from");
    }
    assertIdentifier(from, "table");
    if (query.select !== undefined) {
        throw new errors_js_1.QueryCompileError("EXISTS cannot include select");
    }
    if (query.orderBy !== undefined) {
        throw new errors_js_1.QueryCompileError("EXISTS cannot include orderBy");
    }
    const tableScope = { ...scope, table: from };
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
};
function normalizeOnConflictTarget(target) {
    const raw = typeof target === "string"
        ? target.split(",").map((part) => part.trim()).filter(Boolean)
        : target;
    if (!Array.isArray(raw) || raw.length === 0) {
        throw new errors_js_1.QueryCompileError("onConflict.target must be a column or a non-empty list of columns");
    }
    return raw.map((column, index) => {
        if (typeof column !== "string") {
            throw new errors_js_1.QueryCompileError(`onConflict.target[${index}] must be a string`);
        }
        assertIdentifier(column, "onConflict.target");
        return ident(column);
    });
}
function resolveOnConflictDo(onConflict) {
    const tokens = [];
    if (onConflict.do !== undefined) {
        if (typeof onConflict.do !== "string") {
            throw new errors_js_1.QueryCompileError("onConflict.do must be nothing or update");
        }
        tokens.push(onConflict.do.toLowerCase());
    }
    if (onConflict.action !== undefined) {
        if (typeof onConflict.action !== "string") {
            throw new errors_js_1.QueryCompileError("onConflict.action must be do_nothing or do_update");
        }
        tokens.push(onConflict.action.toLowerCase());
    }
    if (tokens.length === 0) {
        throw new errors_js_1.QueryCompileError("onConflict requires do (nothing|update) or action (do_nothing|do_update)");
    }
    const resolved = tokens.map((token) => {
        if (!(token in ON_CONFLICT_DO)) {
            throw new errors_js_1.QueryCompileError(`Unknown onConflict action: ${token}`);
        }
        return ON_CONFLICT_DO[token];
    });
    if (resolved.some((item) => item !== resolved[0])) {
        throw new errors_js_1.QueryCompileError("onConflict.do and onConflict.action must agree");
    }
    return resolved[0] ?? "nothing";
}
/**
 * Postgres `ON CONFLICT (cols) DO NOTHING` or
 * `DO UPDATE SET col = EXCLUDED.col` (allowlisted columns only).
 * No `ON CONSTRAINT`, no DO UPDATE WHERE, no expressions in SET.
 */
function compileOnConflict(onConflict) {
    if (!(0, errors_js_1.isRecord)(onConflict)) {
        throw new errors_js_1.QueryCompileError("onConflict must be an object");
    }
    for (const key of Object.keys(onConflict)) {
        if (!ON_CONFLICT_KEYS.has(key)) {
            throw new errors_js_1.QueryCompileError(`Unknown onConflict key: ${key}`);
        }
    }
    const targets = normalizeOnConflictTarget(onConflict.target);
    const action = resolveOnConflictDo(onConflict);
    if (action === "nothing") {
        if (onConflict.set !== undefined) {
            throw new errors_js_1.QueryCompileError("onConflict do nothing cannot include set");
        }
        return `ON CONFLICT (${targets.join(", ")}) DO NOTHING`;
    }
    const setCols = normalizeColumns(onConflict.set, "onConflict.set", false);
    const assignments = setCols.map((column) => `${column} = EXCLUDED.${column}`);
    return `ON CONFLICT (${targets.join(", ")}) DO UPDATE SET ${assignments.join(", ")}`;
}
function compileInsert(query, scope) {
    if (!(0, errors_js_1.isRecord)(query.insert)) {
        throw new errors_js_1.QueryCompileError("INSERT requires an insert object");
    }
    const { into, columns, values } = query.insert;
    if (typeof into !== "string") {
        throw new errors_js_1.QueryCompileError("INSERT requires insert.into");
    }
    assertIdentifier(into, "table");
    const cols = normalizeColumns(columns, "columns", false, scope);
    const rawCols = rawColumnNames(columns);
    if (!Array.isArray(values) || values.length === 0) {
        throw new errors_js_1.QueryCompileError("INSERT requires insert.values");
    }
    if (cols.length !== values.length) {
        throw new errors_js_1.QueryCompileError("INSERT columns and values must have the same length");
    }
    const tableScope = { ...scope, table: into };
    const compiled = values.map((value, index) => compileBoundValue(value, tableScope, rawCols[index]));
    let sql = `INSERT INTO ${ident(into, scope)} (${cols.join(", ")}) VALUES (${compiled.join(", ")})`;
    const onConflict = query.onConflict ?? query.insert.onConflict;
    const duplicate = query.onDuplicateKeyUpdate ?? query.insert.onDuplicateKeyUpdate;
    if (duplicate !== undefined) {
        if (scope.options?.vendor !== "mysql" || onConflict !== undefined) {
            throw new errors_js_1.QueryCompileError("onDuplicateKeyUpdate requires MySQL and cannot be combined with onConflict");
        }
        const assignments = normalizeColumns(duplicate, "onDuplicateKeyUpdate", false, scope).map((column) => {
            const index = cols.indexOf(column);
            if (index < 0) {
                throw new errors_js_1.QueryCompileError(`onDuplicateKeyUpdate column must be in insert.columns: ${column}`);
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
function compileUpdate(query, scope) {
    if (typeof query.table !== "string") {
        throw new errors_js_1.QueryCompileError("UPDATE requires table");
    }
    assertIdentifier(query.table, "table");
    const cols = normalizeColumns(query.set, "set", false, scope);
    const rawCols = rawColumnNames(query.set);
    const values = query.values;
    if (!Array.isArray(values) || values.length === 0) {
        throw new errors_js_1.QueryCompileError("UPDATE requires values");
    }
    if (cols.length !== values.length) {
        throw new errors_js_1.QueryCompileError("UPDATE set and values must have the same length");
    }
    if (query.where === undefined) {
        throw new errors_js_1.QueryCompileError("UPDATE requires a where clause");
    }
    const tableScope = { ...scope, table: query.table };
    const assignments = cols.map((column, index) => `${column} = ${compileBoundValue(values[index], tableScope, rawCols[index])}`);
    return `UPDATE ${ident(query.table, scope)} SET ${assignments.join(", ")} WHERE ${compileWhere(query.where, undefined, tableScope)}${returningClause(query)}`;
}
function compileDelete(query, scope) {
    if (typeof query.from !== "string") {
        throw new errors_js_1.QueryCompileError("DELETE requires from");
    }
    assertIdentifier(query.from, "table");
    if (query.where === undefined) {
        throw new errors_js_1.QueryCompileError("DELETE requires a where clause");
    }
    const tableScope = { ...scope, table: query.from };
    return `DELETE FROM ${ident(query.from, scope)} WHERE ${compileWhere(query.where, undefined, tableScope)}${returningClause(query)}`;
}
function inferQueryKind(query) {
    const hasInsert = "insert" in query;
    const hasSelect = "select" in query;
    const hasSet = "set" in query;
    const hasExists = query.exists === true || (0, errors_js_1.isRecord)(query.exists);
    const markers = [hasInsert, hasSelect, hasSet, hasExists].filter(Boolean).length;
    if (markers > 1) {
        throw new errors_js_1.QueryCompileError("Ambiguous query shape; pass a CRUD method (get|create|update|delete)");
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
    throw new errors_js_1.QueryCompileError("Unsupported or ambiguous query shape; pass a CRUD method (get|create|update|delete)");
}
function rejectOnConflictUnlessInsert(query, method) {
    if (method === "create") {
        return;
    }
    if ("onConflict" in query) {
        throw new errors_js_1.QueryCompileError("onConflict is only valid on INSERT");
    }
    if ("onDuplicateKeyUpdate" in query) {
        throw new errors_js_1.QueryCompileError("onDuplicateKeyUpdate is only valid on INSERT");
    }
}
function compileByMethod(query, method, options) {
    rejectOnConflictUnlessInsert(query, method);
    const scope = { options };
    switch (method) {
        case "get":
            if (query.exists === true || (0, errors_js_1.isRecord)(query.exists)) {
                return compileExists(query, scope);
            }
            if (!("select" in query)) {
                throw new errors_js_1.QueryCompileError("GET query requires select or exists");
            }
            return compileSelect(query, scope);
        case "create":
            if (!("insert" in query)) {
                throw new errors_js_1.QueryCompileError("CREATE query requires insert");
            }
            return compileInsert(query, scope);
        case "update":
            if (!("set" in query)) {
                throw new errors_js_1.QueryCompileError("UPDATE query requires set");
            }
            return compileUpdate(query, scope);
        case "delete":
            if ("select" in query || "insert" in query || "set" in query) {
                throw new errors_js_1.QueryCompileError("DELETE query has conflicting keys");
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
function compileQuery(query, method, options) {
    if (!(0, errors_js_1.isRecord)(query)) {
        throw new errors_js_1.QueryCompileError("Query must be an object");
    }
    const resolvedMethod = method ?? (0, normalize_js_1.inferMethodFromType)(query);
    const normalized = (0, normalize_js_1.normalizeQuery)(query, resolvedMethod);
    const kind = resolvedMethod ?? inferQueryKind(normalized);
    return compileByMethod(normalized, kind, options);
}
//# sourceMappingURL=sql.js.map