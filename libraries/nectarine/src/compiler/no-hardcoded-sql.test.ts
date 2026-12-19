import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Tracked snapshot of the MiaMakes data-access store modules (`apps/miamakes/back/src/store`,
// non-test `.ts` files). Keeping the snapshot in-package makes the assertion self-contained; it
// does not depend on the local, untracked MiaMakes app checkout. Refresh the snapshot when that
// store changes.
const miamakesStore = path.resolve(
    import.meta.dirname,
    "__fixtures__/miamakes-store",
);

const SQL_LITERAL =
    /(['"`])(?:(?!\1)[\s\S])*?\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\b(?:(?!\1)[\s\S])*?\1/;

function stripComments(src: string): string {
    return src
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function listTsFiles(dir: string): string[] {
    return fs
        .readdirSync(dir)
        .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
        .map((name) => path.join(dir, name));
}

describe("MiaMakes data access has no hard-coded SQL", () => {
    it("store modules contain no DML or DDL string literals", () => {
        const files = listTsFiles(miamakesStore);
        expect(files.length).toBeGreaterThan(2);
        expect(files.some((file) => file.endsWith("named-ddl.ts"))).toBe(true);

        const namedDdlSrc = fs.readFileSync(path.join(miamakesStore, "named-ddl.ts"), "utf8");
        expect(namedDdlSrc).toContain("applyMigrations");
        expect(namedDdlSrc).toContain("loadMigrationDocuments");
        expect(namedDdlSrc).toContain('table: "recipes"');
        expect(namedDdlSrc).toContain('column: "ingredients"');

        const postgresSrc = fs.readFileSync(path.join(miamakesStore, "postgres.ts"), "utf8");
        expect(postgresSrc).toContain("applyNamedMigrations");
        expect(postgresSrc).not.toContain("runNamedDdl");

        for (const file of files) {
            const src = stripComments(fs.readFileSync(file, "utf8"));
            const relative = path.relative(miamakesStore, file);
            expect(src, relative).not.toMatch(SQL_LITERAL);
            expect(src, relative).not.toMatch(/\bCREATE TABLE\b/);
        }
    });
});
