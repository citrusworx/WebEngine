import type { CrudMethod } from "./sql.js";
export type QueryContext = {
    resource?: string;
    query?: string;
};
export declare function unknownKeys(record: Record<string, unknown>, allowed: readonly string[]): string[];
export declare function assertQueryKeys(query: Record<string, unknown>, method: CrudMethod | undefined, context?: QueryContext): void;
export declare const MODEL_KEYS: readonly ["table", "fields", "indexes", "collection"];
export declare const FIELD_KEYS: readonly ["type", "length", "size", "primaryKey", "primary_key", "autoIncrement", "auto_increment", "unique", "null", "notNull", "not_null", "default", "foreignKey", "foreign_key"];
export declare const INDEX_KEYS: readonly ["name", "columns", "unique"];
