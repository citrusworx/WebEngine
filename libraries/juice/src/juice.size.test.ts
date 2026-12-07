import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";
import postcss from "postcss";

/**
 * Shipped-size budgets for `dist/index.css`.
 *
 * These are ceilings, not targets: raise one only with a matching plan entry.
 * Phase 1 tightens them after the minification and duplicate-include fixes.
 */
const BUDGET = {
    raw: 2_400_000,
    gzip: 250_000,
    brotli: 110_000,
    rules: 35_000
} as const;

const css = readFileSync(join(process.cwd(), "dist", "index.css"), "utf8");
const raw = Buffer.byteLength(css);
const gzip = gzipSync(Buffer.from(css)).length;
const brotli = brotliCompressSync(Buffer.from(css)).length;
let rules = 0;
postcss.parse(css).walkRules(() => {
    rules += 1;
});

describe("juice shipped size budgets", () => {
    it("keeps the raw stylesheet under budget", () => {
        expect(raw, `raw ${raw} > ${BUDGET.raw}`).toBeLessThanOrEqual(BUDGET.raw);
    });

    it("keeps the gzip payload under budget", () => {
        expect(gzip, `gzip ${gzip} > ${BUDGET.gzip}`).toBeLessThanOrEqual(BUDGET.gzip);
    });

    it("keeps the brotli payload under budget", () => {
        expect(brotli, `brotli ${brotli} > ${BUDGET.brotli}`).toBeLessThanOrEqual(BUDGET.brotli);
    });

    it("keeps the rule count under budget", () => {
        expect(rules, `rules ${rules} > ${BUDGET.rules}`).toBeLessThanOrEqual(BUDGET.rules);
    });
});
