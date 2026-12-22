import { describe, expect, it } from "vitest";
import { CCompiler } from "./compiler.js";
import { compileQuery } from "./sql.js";
import { compileTable } from "./ddl.js";

describe("strict declarative validation (A1)", () => {
    it("rejects every silently-dropped canonical query key", () => {
        for (const key of ["limit", "offset", "join", "joins", "groupBy", "group_by", "having", "count"]) {
            expect(() =>
                compileQuery({ select: ["*"], from: "products", [key]: 1 }, "get"),
            ).toThrowError(new RegExp(`unknown property "${key}"`));
        }
    });

    it("rejects unsupported keys on a Blackwater query", () => {
        expect(() =>
            compileQuery({ type: "SELECT", table: "products", fields: "*", limit: 5 }, "get"),
        ).toThrowError(/unknown property "limit"/);
        expect(() =>
            compileQuery({ type: "SELECT", table: "products", fields: "*", join: "categories" }, "get"),
        ).toThrowError(/unknown property "join"/);
    });

    it("names resource, method, query and offending key", () => {
        const compiler = new CCompiler();
        const document = {
            product: {
                get: {
                    bySku: { select: ["*"], from: "products", limit: 5 },
                },
            },
        };
        const cleaned = compiler.clean_parse(document, "product", "get");

        expect(() => compiler.buildQuery(cleaned, "bySku", "get")).toThrowError(
            /Query product\.get\.bySku: unknown property "limit"/,
        );
    });

    it("accepts every supported declaration shape", () => {
        expect(compileQuery({ select: ["*"], from: "products", orderBy: "id ASC" }, "get")).toContain(
            "ORDER BY id",
        );
        expect(
            compileQuery(
                { insert: { into: "products", columns: ["id"], values: ["$1"], onConflict: { target: "id", do: "nothing" } } },
                "create",
            ),
        ).toContain("DO NOTHING");
        expect(
            compileQuery({ table: "products", set: ["name"], values: ["$1"], where: { column: "id", operator: "eq", value: "$2" } }, "update"),
        ).toContain("UPDATE products");
        expect(
            compileQuery({ from: "products", where: { column: "id", operator: "eq", value: "$1" } }, "delete"),
        ).toContain("DELETE FROM products");
        expect(
            compileQuery({ type: "SELECT", table: "products", fields: "*", orderBy: "id ASC" }, "get"),
        ).toContain("ORDER BY id");
    });

    it("rejects unknown keys inside insert, onConflict and exists", () => {
        expect(() =>
            compileQuery({ insert: { into: "products", columns: ["id"], values: ["$1"], bogus: true } }, "create"),
        ).toThrowError(/Query\.insert: unknown property "bogus"/);
        expect(() =>
            compileQuery({ insert: { into: "products", columns: ["id"], values: ["$1"], onConflict: { target: "id", bogus: true } } }, "create"),
        ).toThrowError(/Unknown onConflict key: bogus/);
        expect(() =>
            compileQuery({ select: ["*"], from: "products", exists: { from: "products", bogus: true } }, "get"),
        ).toThrowError(/exists: unknown property "bogus"/);
    });

    it("rejects unknown schema model, field and index keys", () => {
        expect(() =>
            compileTable(
                { Thing: { table: "things", fields: { id: "text" }, constraints: ["CHECK (id <> '')"] } },
                "Thing",
            ),
        ).toThrowError(/Model Thing: unknown properties \["constraints"\]/);

        expect(() =>
            compileTable({ Thing: { table: "things", fields: { id: { type: "text", bogus: true } } } }, "Thing"),
        ).toThrowError(/Field id: unknown properties \["bogus"\]/);

        expect(() =>
            compileTable({ Thing: { table: "things", fields: { id: "text" }, indexes: { idx: { columns: ["id"], bogus: true } } } }, "Thing"),
        ).toThrowError(/Index idx: unknown properties \["bogus"\]/);
    });

    it("rejects ignored field options that were previously silent", () => {
        for (const key of ["values", "required"]) {
            expect(() =>
                compileTable({ Thing: { table: "things", fields: { status: { type: "text", [key]: true } } } }, "Thing"),
            ).toThrowError(new RegExp(`unknown properties \\["${key}"\\]`));
        }
    });

    it("still compiles the supported enum token and index forms", () => {
        const ddl = compileTable(
            {
                Thing: {
                    table: "things",
                    fields: { status: { type: "enum(a, b)" } },
                    indexes: [{ name: "things_status_idx", columns: ["status"], unique: false }],
                },
            },
            "Thing",
        );
        expect(ddl).toContain("CHECK");
        expect(ddl).toContain("CREATE INDEX");
    });
});
