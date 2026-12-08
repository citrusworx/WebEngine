import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JUICE_FONT_CATALOG, TYPEKIT_URL } from "./catalog.js";

const SRC = process.cwd();

function valuesFrom(relativePath: string): string[] {
    const source = readFileSync(join(SRC, relativePath), "utf-8");
    return [...source.matchAll(/\[font="([^"]+)"\]/g)].map((match) => match[1].toLowerCase());
}

const declared = [
    ...valuesFrom("src/styles/fonts/google.scss"),
    ...valuesFrom("src/styles/fonts/adobe.scss"),
    ...valuesFrom("src/core/typography.scss")
];

describe("font catalog", () => {
    it("covers every declared [font] value", () => {
        const missing = declared.filter((value) => !JUICE_FONT_CATALOG[value]);
        expect(missing, missing.join(", ")).toEqual([]);
    });

    it("has no stale entries", () => {
        const declaredSet = new Set(declared);
        const stale = Object.keys(JUICE_FONT_CATALOG).filter((value) => !declaredSet.has(value));
        expect(stale, stale.join(", ")).toEqual([]);
    });

    it("uses lowercase keys", () => {
        expect(Object.keys(JUICE_FONT_CATALOG).filter((key) => key !== key.toLowerCase())).toEqual([]);
    });

    it("points Google entries at the CSS2 API and Adobe entries at the kit", () => {
        for (const [value, entry] of Object.entries(JUICE_FONT_CATALOG)) {
            expect(entry.family.length, value).toBeGreaterThan(0);
            if (entry.source === "google") {
                expect(entry.url, value).toMatch(/^https:\/\/fonts\.googleapis\.com\/css2\?/);
            } else {
                expect(entry.url, value).toBe(TYPEKIT_URL);
            }
        }
    });
});
