import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(packageRoot, "..", "..");

function read(path: string): string {
    return readFileSync(path, "utf8");
}

function walk(dir: string, matches: (name: string) => boolean, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) {
            walk(path, matches, out);
            continue;
        }
        if (matches(name)) {
            out.push(path);
        }
    }
    return out;
}

function section(readme: string): string {
    const start = readme.indexOf("<!-- seltzer-docs-drift -->");
    const end = readme.indexOf("<!-- /seltzer-docs-drift -->");
    if (start < 0 || end < start) {
        throw new Error("README is missing the seltzer-docs-drift markers");
    }
    return readme.slice(start, end);
}

function documentedNames(table: string): string[] {
    const names: string[] = [];
    for (const match of table.matchAll(/`([A-Za-z][A-Za-z0-9]*)`/g)) {
        names.push(match[1]);
    }
    return names;
}

function isPublicName(name: string, sources: string[]): boolean {
    const exportDecl = new RegExp(
        `export\\s+(?:declare\\s+)?(?:async\\s+)?(?:class|function|const|let|type|interface|enum)\\s+${name}\\b`,
    );
    const reexport = new RegExp(`export\\s*\\{[^}]*\\b${name}\\b`);
    const property = new RegExp(`(?:^|[\\n;])\\s*(?:readonly\\s+)?${name}\\??\\s*:`);
    return sources.some(
        (source) => exportDecl.test(source) || reexport.test(source) || property.test(source),
    );
}

/**
 * Docs that state the *current* Seltzer version. Walk `docs/seltzer` and the
 * package `examples/` recursively so new docs with a version pin are covered.
 */
function seltzerDocs(): string[] {
    const files = [join(packageRoot, "README.md")];
    files.push(...walk(join(packageRoot, "examples"), (name) => name.endsWith(".md")));
    files.push(...walk(join(repoRoot, "docs", "seltzer"), (name) => name.endsWith(".md")));
    return files;
}

/** Multi-package WebEngine docs: only Seltzer-scoped phrases may be checked. */
function webengineDocs(): string[] {
    return [
        join(repoRoot, "docs", "webengine", "library-release-gates.md"),
        join(repoRoot, "docs", "webengine", "v1-progress.md"),
    ];
}

/**
 * Phrases that declare the current version. Historical mentions
 * ("shipped in 0.10.0", "0.9.0 is the HTTP core") are deliberately not matched:
 * those are facts about past releases, not drift.
 */
const CURRENT_VERSION_PATTERNS: RegExp[] = [
    /(?:npm install|yarn add)[^\n]*@citrusworx\/seltzer@(\d+\.\d+\.\d+)/g,
    /Documented version: `(\d+\.\d+\.\d+)`/g,
    /Package version today: \*\*(\d+\.\d+\.\d+)\*\*/g,
    /Public surface of `@citrusworx\/seltzer` \*\*(\d+\.\d+\.\d+)\*\*/g,
    /Snapshot of `@citrusworx\/seltzer` \*\*(\d+\.\d+\.\d+)\*\*/g,
    /package\.json` is \*\*(\d+\.\d+\.\d+)\*\*/g,
    /workspace manifest is \*\*(\d+\.\d+\.\d+)\*\*/g,
    /matches `libraries\/seltzer\/src` at (\d+\.\d+\.\d+)/g,
    /Build against the API in `libraries\/seltzer\/src` at (\d+\.\d+\.\d+)/g,
    /way the library works in \*\*(\d+\.\d+\.\d+)\*\*/g,
    /a shipped (\d+\.\d+\.\d+) runtime/g,
    /describe the (\d+\.\d+\.\d+) runtime on/g,
    /locked to (\d+\.\d+\.\d+) source/g,
    /APIs in `libraries\/seltzer\/src` at (\d+\.\d+\.\d+)/g,
    /The current package is `@citrusworx\/seltzer@(\d+\.\d+\.\d+)`/g,
    /\*\*Published version:\*\* \*\*(\d+\.\d+\.\d+)\*\*/g,
];

/**
 * The WebEngine docs name many packages (Sig, Nectarine, Juice). Only phrases
 * that explicitly mention Seltzer, or its own "Release label" line, are safe to
 * check there — a bare `**X.Y.Z** is published` would match other packages.
 */
const WEBENGINE_SELTZER_PATTERNS: RegExp[] = [
    /(?:npm install|yarn add)[^\n]*@citrusworx\/seltzer@(\d+\.\d+\.\d+)/g,
    /npm `@citrusworx\/seltzer@(\d+\.\d+\.\d+)` \([^)]*\) is the current publish/g,
    /\*\*Release label:\*\* \*\*(\d+\.\d+\.\d+)\*\* is published/g,
    /npm `@citrusworx\/seltzer@(\d+\.\d+\.\d+)` \([^)]*\) matches the workspace manifest/g,
    /Seltzer \(8\/8 at published \*\*(\d+\.\d+\.\d+)\*\*\)/g,
];

function collect(file: string, patterns: RegExp[], found: string[]): void {
    const text = read(file);
    const label = file.slice(repoRoot.length);
    for (const pattern of patterns) {
        pattern.lastIndex = 0;
        for (const match of text.matchAll(pattern)) {
            found.push(`${label}: ${match[1]}`);
        }
    }
}

function currentVersionDeclarations(): string[] {
    const found: string[] = [];
    for (const file of seltzerDocs()) {
        collect(file, CURRENT_VERSION_PATTERNS, found);
    }
    for (const file of webengineDocs()) {
        collect(file, WEBENGINE_SELTZER_PATTERNS, found);
    }
    return found;
}

describe("docs drift", () => {
    const readme = read(join(packageRoot, "README.md"));
    const manifest = JSON.parse(read(join(packageRoot, "package.json"))) as { version?: string };
    const sources = walk(
        join(packageRoot, "src"),
        (name) => name.endsWith(".ts") && !name.endsWith(".test.ts"),
    ).map(read);

    it("pins the README install snippet and documented version to package.json", () => {
        const version = manifest.version;
        expect(version, "package.json version").toMatch(/^\d+\.\d+\.\d+$/);
        const pins = [...readme.matchAll(/npm install @citrusworx\/seltzer@(\d+\.\d+\.\d+)/g)].map(
            (match) => match[1],
        );
        expect(pins, "README install snippet").toEqual([version]);
        expect(readme).toContain(`Documented version: \`${version}\``);
    });

    it("checks README public names against source exports and option fields", () => {
        const names = documentedNames(section(readme));
        expect(names.length).toBeGreaterThan(0);
        const missing = names.filter((name) => !isPublicName(name, sources));
        expect(missing, "names missing from public source").toEqual([]);
    });

    it("keeps every current-version statement across the docs set on package.json", () => {
        const version = manifest.version ?? "";
        expect(version, "package.json version").toMatch(/^\d+\.\d+\.\d+$/);
        const declarations = currentVersionDeclarations();
        expect(
            declarations.length,
            "current-version statements found in docs",
        ).toBeGreaterThanOrEqual(15);
        const drift = declarations.filter((entry) => !entry.endsWith(version));
        expect(drift, "docs still naming an older current version").toEqual([]);
    });

    it("keeps the todo-app example and course pins on the published version", () => {
        const version = manifest.version ?? "";
        expect(version, "package.json version").toMatch(/^\d+\.\d+\.\d+$/);

        const example = JSON.parse(
            read(join(repoRoot, "examples", "todo-app", "package.json")),
        ) as { dependencies?: Record<string, string> };
        expect(example.dependencies?.["@citrusworx/seltzer"], "todo-app package.json").toBe(version);

        const lock = JSON.parse(
            read(join(repoRoot, "examples", "todo-app", "package-lock.json")),
        ) as {
            packages?: Record<
                string,
                { dependencies?: Record<string, string>; version?: string; resolved?: string }
            >;
        };
        expect(lock.packages?.[""]?.dependencies?.["@citrusworx/seltzer"], "todo-app lock root").toBe(
            version,
        );
        const installed = lock.packages?.["node_modules/@citrusworx/seltzer"];
        expect(installed?.version, "todo-app lock version").toBe(version);
        expect(installed?.resolved, "todo-app lock resolved").toContain(`seltzer-${version}.tgz`);

        const pinPatterns = [
            /@citrusworx\/seltzer@(\d+\.\d+\.\d+)/g,
            /"@citrusworx\/seltzer":\s*"(\d+\.\d+\.\d+)"/g,
        ];
        for (const file of [
            join(repoRoot, "examples", "todo-app", "README.md"),
            join(repoRoot, "docs", "webengine", "todo-course", "00-setup.md"),
            join(repoRoot, "docs", "webengine", "make-a-web-app.md"),
        ]) {
            const text = read(file);
            const pins: string[] = [];
            for (const pattern of pinPatterns) {
                pattern.lastIndex = 0;
                for (const match of text.matchAll(pattern)) {
                    pins.push(match[1]);
                }
            }
            expect(pins.length, `${file} has Seltzer pins`).toBeGreaterThan(0);
            expect(pins.filter((pin) => pin !== version), file).toEqual([]);
        }
    });
});
