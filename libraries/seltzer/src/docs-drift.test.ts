import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(packageRoot, "..", "..");

/**
 * The tarball currently on npm (`npm view @citrusworx/seltzer version`). It
 * normally equals `package.json` once a release is published, and differs
 * between a `version-packages` cut and the publish step. It can also differ
 * when a published patch lands ahead of the workspace manifest: npm 0.12.1 is
 * a docs-only patch while the workspace manifest stays 0.12.0 with pending
 * 0.13.0 changesets. Bump it, and every consumer install pin, in the same
 * commit that records the published version.
 */
const PUBLISHED_VERSION = "0.12.1";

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

/** Docs that describe the version of *this source tree*. */
function seltzerDocs(): string[] {
    const files = [join(packageRoot, "README.md")];
    files.push(...walk(join(repoRoot, "docs", "seltzer"), (name) => name.endsWith(".md")));
    return files;
}

/** Multi-package WebEngine docs: only Seltzer-scoped phrases are safe to check. */
function webengineDocs(): string[] {
    return [
        join(repoRoot, "docs", "webengine", "library-release-gates.md"),
        join(repoRoot, "docs", "webengine", "v1-progress.md"),
    ];
}

/**
 * Phrases that describe the version of the source tree. Historical mentions
 * ("shipped in 0.10.0", "0.11.0 added the idempotency stage") are deliberately
 * not matched: those are facts about past releases, not drift.
 */
const CURRENT_VERSION_PATTERNS: RegExp[] = [
    /(?:npm install|yarn add)[^\n]*@citrusworx\/seltzer@(\d+\.\d+\.\d+)/g,
    /Documented version: `(\d+\.\d+\.\d+)`/g,
    /Package version today: \*\*(\d+\.\d+\.\d+)\*\*/g,
    /Public surface of `@citrusworx\/seltzer` \*\*(\d+\.\d+\.\d+)\*\*/g,
    /Snapshot of `@citrusworx\/seltzer` \*\*(\d+\.\d+\.\d+)\*\*/g,
    /package\.json` is \*\*(\d+\.\d+\.\d+)\*\*/g,
    /\*\*Source version:\*\* \*\*(\d+\.\d+\.\d+)\*\*/g,
    /workspace manifest is \*\*(\d+\.\d+\.\d+)\*\*/g,
    /matches `libraries\/seltzer\/src` at (\d+\.\d+\.\d+)/g,
    /Build against the API in `libraries\/seltzer\/src` at (\d+\.\d+\.\d+)/g,
    /way the library works in \*\*(\d+\.\d+\.\d+)\*\*/g,
    /It is a shipped (\d+\.\d+\.\d+) runtime/g,
    /describe the (\d+\.\d+\.\d+) runtime on/g,
    /locked to (\d+\.\d+\.\d+) source/g,
    /APIs in `libraries\/seltzer\/src` at (\d+\.\d+\.\d+)/g,
    /The current package is `@citrusworx\/seltzer@(\d+\.\d+\.\d+)`/g,
];

/**
 * Phrases that name the *published npm tarball*. A bare `**X.Y.Z** is published`
 * would match other packages, so keep these Seltzer-scoped. These track the
 * published version, not the source-tree version.
 */
const PUBLISHED_VERSION_PATTERNS: RegExp[] = [
    /\*\*Published version:\*\* \*\*(\d+\.\d+\.\d+)\*\*/g,
    /npm `@citrusworx\/seltzer@(\d+\.\d+\.\d+)` \([^)]*\) is the current publish/g,
    /\*\*Release label:\*\* \*\*(\d+\.\d+\.\d+)\*\* is published/g,
    /Seltzer \(8\/8 at published \*\*(\d+\.\d+\.\d+)\*\*\)/g,
];

function collect(docs: string[], patterns: RegExp[]): string[] {
    const found: string[] = [];
    for (const file of docs) {
        const text = read(file);
        for (const pattern of patterns) {
            pattern.lastIndex = 0;
            for (const match of text.matchAll(pattern)) {
                found.push(`${file.slice(repoRoot.length)}: ${match[1]}`);
            }
        }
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

    it("keeps source-tree statements on the manifest and publish claims on the published version", () => {
        const version = manifest.version ?? "";
        expect(version, "package.json version").toMatch(/^\d+\.\d+\.\d+$/);

        const current = collect(seltzerDocs(), CURRENT_VERSION_PATTERNS);
        expect(current.length, "current-version statements found in docs").toBeGreaterThanOrEqual(12);
        expect(
            current.filter((entry) => !entry.endsWith(version)),
            "docs naming a stale source version",
        ).toEqual([]);

        const published = collect(
            [...seltzerDocs(), ...webengineDocs()],
            PUBLISHED_VERSION_PATTERNS,
        );
        expect(published.length, "published-version statements found in docs").toBeGreaterThanOrEqual(2);
        expect(
            published.filter((entry) => !entry.endsWith(PUBLISHED_VERSION)),
            "docs naming the wrong published version",
        ).toEqual([]);
    });

    it("keeps standalone consumer examples pinned to the published tarball", () => {
        expect(PUBLISHED_VERSION).toMatch(/^\d+\.\d+\.\d+$/);

        const example = JSON.parse(
            read(join(repoRoot, "examples", "todo-app", "package.json")),
        ) as { dependencies?: Record<string, string> };
        expect(example.dependencies?.["@citrusworx/seltzer"], "todo-app package.json").toBe(
            PUBLISHED_VERSION,
        );

        const lock = JSON.parse(
            read(join(repoRoot, "examples", "todo-app", "package-lock.json")),
        ) as {
            packages?: Record<
                string,
                { dependencies?: Record<string, string>; version?: string; resolved?: string }
            >;
        };
        expect(lock.packages?.[""]?.dependencies?.["@citrusworx/seltzer"], "todo-app lock root").toBe(
            PUBLISHED_VERSION,
        );
        const installed = lock.packages?.["node_modules/@citrusworx/seltzer"];
        expect(installed?.version, "todo-app lock version").toBe(PUBLISHED_VERSION);
        expect(installed?.resolved, "todo-app lock resolved").toContain(
            `seltzer-${PUBLISHED_VERSION}.tgz`,
        );

        const pinPatterns = [
            /@citrusworx\/seltzer@(\d+\.\d+\.\d+)/g,
            /"@citrusworx\/seltzer":\s*"(\d+\.\d+\.\d+)"/g,
        ];
        for (const file of [
            join(repoRoot, "examples", "todo-app", "README.md"),
            join(repoRoot, "docs", "webengine", "todo-course", "00-setup.md"),
            join(repoRoot, "docs", "webengine", "make-a-web-app.md"),
            join(packageRoot, "examples", "hello-world", "README.md"),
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
            expect(pins.filter((pin) => pin !== PUBLISHED_VERSION), file).toEqual([]);
        }
    });
});
