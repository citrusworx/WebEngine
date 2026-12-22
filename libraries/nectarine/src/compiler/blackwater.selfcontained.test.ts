import { describe, expect, it } from "vitest";
import { compileQuery, compileSchemas } from "./compiler.js";

/**
 * Self-contained Blackwater coverage.
 *
 * The original suite read YAML from `apps/blackwatersound`, which has no
 * tracked files and is being replaced at 1.0. These declarations are written
 * here so the dialect stays tested without an application checkout.
 */
describe("Blackwater dialect (self-contained fixtures)", () => {
    it("compiles a SELECT fragment with mixed-case constants", () => {
        expect(
            compileQuery(
                { type: "SELECT", table: "products", fields: "*", where: "isActive = true", orderBy: "name" },
                "read",
            ),
        ).toBe('SELECT * FROM products WHERE "isActive" = TRUE ORDER BY name');
    });

    it("keeps placeholders bound and never interpolates caller values", () => {
        expect(
            compileQuery(
                {
                    type: "SELECT",
                    table: "products",
                    fields: "*",
                    where: "catalog = $1 AND isActive = true",
                    orderBy: "name",
                },
                "read",
            ),
        ).toBe('SELECT * FROM products WHERE catalog = $1 AND "isActive" = TRUE ORDER BY name');
    });

    it("treats read as an alias of get", () => {
        const declaration = {
            type: "SELECT",
            table: "products",
            fields: "*",
            where: { column: "id", operator: "eq", value: "$1" },
        };

        expect(compileQuery(declaration, "read")).toBe(compileQuery(declaration, "get"));
        expect(compileQuery(declaration, "read")).toBe("SELECT * FROM products WHERE id = $1");
    });

    it("remaps UPDATE placeholders from SET fields to WHERE", () => {
        expect(
            compileQuery(
                {
                    type: "UPDATE",
                    table: "products",
                    fields: ["name", "price"],
                    where: { column: "id", operator: "eq", value: "$1" },
                },
                "update",
            ),
        ).toBe("UPDATE products SET name = $1, price = $2 WHERE id = $3");
    });

    it("compiles DELETE with a where condition", () => {
        expect(
            compileQuery(
                { type: "DELETE", table: "products", where: { column: "id", operator: "eq", value: "$1" } },
                "delete",
            ),
        ).toBe("DELETE FROM products WHERE id = $1");
    });

    it("compiles INSERT with implicit values and RETURNING", () => {
        expect(
            compileQuery(
                { type: "INSERT", table: "products", fields: ["id", "name"], returning: ["id"] },
                "create",
            ),
        ).toBe("INSERT INTO products (id, name) VALUES ($1, $2) RETURNING id");
    });

    it("compiles COUNT and EXISTS without a GROUP BY", () => {
        expect(compileQuery({ type: "SELECT", table: "products", count: true }, "read")).toBe(
            "SELECT COUNT(*) FROM products",
        );
        expect(
            compileQuery(
                { type: "SELECT", table: "products", exists: true, where: "id = $1" },
                "read",
            ),
        ).toBe("SELECT EXISTS(SELECT 1 FROM products WHERE id = $1)");
    });

    it("compiles ON CONFLICT DO NOTHING with RETURNING", () => {
        expect(
            compileQuery(
                {
                    type: "INSERT",
                    table: "products",
                    fields: ["id"],
                    onConflict: { target: "id", do: "nothing" },
                    returning: ["id"],
                },
                "create",
            ),
        ).toBe("INSERT INTO products (id) VALUES ($1) ON CONFLICT (id) DO NOTHING RETURNING id");
    });

    it("casts a JSONB containment bind", () => {
        expect(
            compileQuery(
                {
                    type: "SELECT",
                    table: "products",
                    fields: "*",
                    where: {
                        column: "payload",
                        operator: "contains",
                        value: { value: "$1", cast: "jsonb" },
                    },
                },
                "read",
            ),
        ).toBe("SELECT * FROM products WHERE payload @> $1::jsonb");
    });

    it("orders referenced tables before their dependents", () => {
        const ddl = compileSchemas([
            {
                Order: {
                    table: "orders",
                    fields: { id: "text PRIMARY KEY", product_id: "text references products(id)" },
                },
            },
            {
                Product: {
                    table: "products",
                    fields: {
                        id: "text PRIMARY KEY",
                        payload: "jsonb",
                        status: { type: "enum(a, b)" },
                    },
                    indexes: [{ name: "products_status_idx", columns: ["status"], unique: false }],
                },
            },
        ]);

        expect(ddl).toContain("payload JSONB");
        expect(ddl).toContain("CHECK (status IN ('a', 'b'))");
        expect(ddl).toContain("CREATE INDEX IF NOT EXISTS products_status_idx");
        expect(ddl).toContain("REFERENCES products(id)");
        expect(ddl.indexOf("CREATE TABLE IF NOT EXISTS products")).toBeLessThan(
            ddl.indexOf("CREATE TABLE IF NOT EXISTS orders"),
        );
    });
});
