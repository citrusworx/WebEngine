import { describe, expect, it } from "vitest";
import { QueryCompileError } from "./errors.js";
import { compileSeedInsert } from "./seeds.js";

describe("compileSeedInsert", () => {
    it("emits a parameterised multi-row INSERT", () => {
        expect(
            compileSeedInsert({
                table: "products",
                columns: ["id", "name"],
                rowCount: 2,
            }),
        ).toBe("INSERT INTO products (id, name) VALUES ($1, $2), ($3, $4)");
    });

    it("quotes mixed-case identifiers", () => {
        expect(
            compileSeedInsert({
                table: "Products",
                columns: ["productId"],
                rowCount: 1,
            }),
        ).toBe('INSERT INTO "Products" ("productId") VALUES ($1)');
    });

    it("emits Postgres ON CONFLICT DO NOTHING for conflict skip", () => {
        expect(
            compileSeedInsert({
                table: "products",
                columns: ["id"],
                rowCount: 1,
                conflict: "skip",
            }),
        ).toBe("INSERT INTO products (id) VALUES ($1) ON CONFLICT DO NOTHING");
    });

    it("refuses conflict skip on MySQL rather than using INSERT IGNORE", () => {
        expect(() =>
            compileSeedInsert({
                table: "products",
                columns: ["id"],
                rowCount: 1,
                vendor: "mysql",
                conflict: "skip",
            }),
        ).toThrowError(QueryCompileError);
    });

    it("refuses an unsupported vendor", () => {
        expect(() =>
            compileSeedInsert({ table: "things", columns: ["id"], rowCount: 1, vendor: "mongodb" }),
        ).toThrowError(/postgres and mysql/);
    });

    it("validates identifiers and counts", () => {
        expect(() =>
            compileSeedInsert({ table: "products; DROP TABLE users", columns: ["id"], rowCount: 1 }),
        ).toThrowError(/Invalid seed table/);
        expect(() =>
            compileSeedInsert({ table: "products", columns: ["bad column"], rowCount: 1 }),
        ).toThrowError(/Invalid seed column/);
        expect(() =>
            compileSeedInsert({ table: "products", columns: ["id", "id"], rowCount: 1 }),
        ).toThrowError(/Duplicate seed column/);
        expect(() =>
            compileSeedInsert({ table: "products", columns: ["id"], rowCount: 0 }),
        ).toThrowError(/positive row count/);
        expect(() =>
            compileSeedInsert({ table: "products", columns: [], rowCount: 1 }),
        ).toThrowError(/at least one column/);
    });
});
