import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

/**
 * Juice does not use HTML5 custom data attributes. Runtime state lives in named
 * attributes (`motion-state`, `nav-toggle-icon`, `option-value`, `step-value`,
 * `sort-value`). This guard fails the suite if a dash-prefixed custom attribute
 * comes back in source or in the built CSS, scripts, declarations, or themes.
 */
const SRC = join(process.cwd(), "src");
const DIST = join(process.cwd(), "dist");
const SELF = "juice.no-dash-attrs.test.ts";
const NEEDLE = new RegExp("\\bda" + "ta-[a-z0-9-]+", "i");
const TEXT = /\.(tsx?|jsx?|mts|cts|scss|css|html|svg|md|json|ya?ml|d\.ts)$/;

function walk(dir: string, out: string[] = []): string[] {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full, out);
        else out.push(full);
    }
    return out;
}

function offendersIn(files: string[], base: string): string[] {
    const offenders: string[] = [];
    for (const file of files) {
        if (!TEXT.test(file) || file.endsWith(SELF)) {
            continue;
        }
        const text = readFileSync(file, "utf-8");
        text.split(/\r?\n/).forEach((line, index) => {
            if (NEEDLE.test(line)) {
                offenders.push(`${relative(base, file)}:${index + 1}: ${line.trim()}`);
            }
        });
    }
    return offenders;
}

describe("no dash-prefixed custom attributes", () => {
    it("does not use them anywhere in src", () => {
        const offenders = offendersIn(walk(SRC), process.cwd());
        expect(offenders, offenders.join("\n")).toEqual([]);
    });

    it("does not emit them in the built stylesheets, scripts, declarations, or themes", () => {
        const files = walk(DIST).filter((file) =>
            /\.(css|js|d\.ts)$/.test(file)
        );
        const offenders = offendersIn(files, process.cwd());
        expect(offenders, offenders.join("\n")).toEqual([]);
    });
});
