"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INDEX_KEYS = exports.FIELD_KEYS = exports.MODEL_KEYS = void 0;
exports.unknownKeys = unknownKeys;
exports.assertQueryKeys = assertQueryKeys;
const errors_js_1 = require("./errors.js");
/**
 * Strict declarative validation (A1, N07/N12).
 *
 * A declaration must either compile to what it says or be rejected. Silent
 * dropping is the defect these sets exist to prevent: `limit: 5` compiled to
 * `SELECT * FROM products` before A1.
 *
 * Scope is deliberate: top-level query keys and the objects the compiler
 * interprets (insert, onConflict, exists), plus schema model/field/index keys.
 * `where` and `orderBy` expression nodes keep their own grammar.
 */
const BLACKWATER = {
    get: ["type", "table", "fields", "select", "from", "where", "orderBy", "count", "exists", "onConflict"],
    create: [
        "type",
        "table",
        "fields",
        "columns",
        "values",
        "into",
        "onConflict",
        "returning",
    ],
    update: ["type", "table", "fields", "set", "values", "where", "returning", "onConflict"],
    delete: ["type", "table", "from", "where", "returning", "onConflict"],
};
const CANONICAL = {
    get: ["select", "from", "where", "orderBy", "exists"],
    create: ["insert", "returning", "onConflict"],
    update: ["table", "set", "values", "where", "returning"],
    delete: ["from", "where", "returning"],
};
const INSERT_KEYS = ["into", "columns", "values", "onConflict"];
const ON_CONFLICT_KEYS = ["target", "do", "action", "set"];
const EXISTS_KEYS = ["from", "where"];
const ALL_CANONICAL = [...new Set(Object.values(CANONICAL).flat())];
const ALL_BLACKWATER = [...new Set(Object.values(BLACKWATER).flat())];
function unknownKeys(record, allowed) {
    const set = new Set(allowed);
    return Object.keys(record).filter((key) => !set.has(key));
}
function reject(label, keys) {
    if (keys.length === 0) {
        return;
    }
    const list = keys.map((key) => `"${key}"`).join(", ");
    throw new errors_js_1.QueryCompileError(`${label}: unknown ${keys.length === 1 ? "property" : "properties"} ${list}`);
}
function assertQueryKeys(query, method, context = {}) {
    const blackwater = typeof query.type === "string";
    const table = blackwater ? BLACKWATER : CANONICAL;
    // `read` is a documented alias that `buildQuery` normalises first. A direct
    // `compileQuery(query, "read")` must not reject every key, so an unknown
    // method falls back to the dialect union rather than to an empty set.
    const methodKeys = method === undefined ? undefined : table[method];
    const allowed = methodKeys ?? (blackwater ? ALL_BLACKWATER : ALL_CANONICAL);
    const hasContext = context.resource !== undefined || context.query !== undefined;
    const name = [context.resource, method, context.query].filter((part) => part !== undefined);
    const label = hasContext ? `Query ${name.join(".")}` : "Query";
    reject(label, unknownKeys(query, allowed));
    if ((0, errors_js_1.isRecord)(query.insert)) {
        reject(`${label}.insert`, unknownKeys(query.insert, INSERT_KEYS));
    }
    if ((0, errors_js_1.isRecord)(query.exists)) {
        reject(`${label}.exists`, unknownKeys(query.exists, EXISTS_KEYS));
    }
}
exports.MODEL_KEYS = ["table", "fields", "indexes", "collection"];
exports.FIELD_KEYS = [
    "type",
    "length",
    "size",
    "primaryKey",
    "primary_key",
    "autoIncrement",
    "auto_increment",
    "unique",
    "null",
    "notNull",
    "not_null",
    "default",
    "foreignKey",
    "foreign_key",
];
exports.INDEX_KEYS = ["name", "columns", "unique"];
//# sourceMappingURL=validate.js.map