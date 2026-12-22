"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compileSeedInsert = compileSeedInsert;
const errors_js_1 = require("./errors.js");
const identifiers_js_1 = require("./identifiers.js");
/**
 * Compile one multi-row INSERT for a seed document.
 *
 * The library builds this SQL so seeds never carry hand-written statements and
 * values stay bound. `conflict: "skip"` is Postgres-only: MySQL's INSERT IGNORE
 * would also hide truncation and constraint errors, so it is refused instead.
 */
function compileSeedInsert(options) {
    const vendor = options.vendor ?? "postgres";
    if (vendor !== "postgres" && vendor !== "mysql") {
        throw new errors_js_1.QueryCompileError(`Seed inserts support postgres and mysql, got ${vendor}`);
    }
    if (!(0, identifiers_js_1.isSqlIdentifier)(options.table)) {
        throw new errors_js_1.QueryCompileError(`Invalid seed table: ${JSON.stringify(options.table)}`);
    }
    if (options.columns.length === 0) {
        throw new errors_js_1.QueryCompileError("Seed insert requires at least one column");
    }
    if (!Number.isInteger(options.rowCount) || options.rowCount < 1) {
        throw new errors_js_1.QueryCompileError(`Seed insert requires a positive row count, got ${options.rowCount}`);
    }
    const seen = new Set();
    for (const column of options.columns) {
        if (!(0, identifiers_js_1.isSqlIdentifier)(column)) {
            throw new errors_js_1.QueryCompileError(`Invalid seed column: ${JSON.stringify(column)}`);
        }
        if (seen.has(column)) {
            throw new errors_js_1.QueryCompileError(`Duplicate seed column: ${column}`);
        }
        seen.add(column);
    }
    const conflict = options.conflict ?? "none";
    if (conflict === "skip" && vendor !== "postgres") {
        throw new errors_js_1.QueryCompileError("Seed conflict: skip is Postgres-only; MySQL INSERT IGNORE would hide real errors");
    }
    if (conflict !== "none" && conflict !== "skip") {
        throw new errors_js_1.QueryCompileError(`Unsupported seed conflict mode: ${String(conflict)}`);
    }
    let bind = 1;
    const rows = [];
    for (let row = 0; row < options.rowCount; row++) {
        const placeholders = [];
        for (let column = 0; column < options.columns.length; column++) {
            placeholders.push(`$${bind++}`);
        }
        rows.push(`(${placeholders.join(", ")})`);
    }
    const table = (0, identifiers_js_1.quoteIdent)(options.table, vendor);
    const columns = options.columns.map((column) => (0, identifiers_js_1.quoteIdent)(column, vendor)).join(", ");
    const suffix = conflict === "skip" ? " ON CONFLICT DO NOTHING" : "";
    return `INSERT INTO ${table} (${columns}) VALUES ${rows.join(", ")}${suffix}`;
}
//# sourceMappingURL=seeds.js.map