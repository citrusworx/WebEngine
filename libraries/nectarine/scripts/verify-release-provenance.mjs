#!/usr/bin/env node
/**
 * Pre-publish release-provenance gate.
 *
 * Implements PR-2 through PR-5 and PR-8 from the Nectarine release-provenance
 * standard (docs/nectarine/reconciliation/04-release-provenance-standard.md),
 * with the Gate 0 corrections recorded in the decision register:
 *
 *   - PR-5 compares normalized content, never `git diff` (D-N32);
 *   - PR-1 ancestry is a post-publish check and is not attempted here.
 *
 * Requires no credentials and writes nothing outside a temporary directory.
 *
 * Usage:
 *   node scripts/verify-release-provenance.mjs [--offline] [--skip-build] [--update-exports]
 */

import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const PKG_DIR = dirname(dirname(fileURLToPath(import.meta.url)));
const args = new Set(process.argv.slice(2));
const OFFLINE = args.has("--offline");
const PRE_PUBLISH = args.has("--pre-publish");
const SKIP_BUILD = args.has("--skip-build");
const UPDATE_EXPORTS = args.has("--update-exports");
const SNAPSHOT_PATH = join(PKG_DIR, "export-surface.json");

const results = [];
function check(id, title) {
    const result = { id, title, status: "pass", notes: [] };
    results.push(result);
    return {
        fail(message) {
            result.status = "fail";
            result.notes.push(message);
        },
        skip(message) {
            if (result.status !== "fail") result.status = "skip";
            result.notes.push(message);
        },
        note(message) {
            result.notes.push(message);
        },
    };
}

const read = (path) => readFileSync(path, "utf-8");
const normalize = (text) => text.replace(/\r\n/g, "\n");
const hash = (text) => createHash("sha256").update(normalize(text), "utf8").digest("hex");
const readJson = (path) => JSON.parse(read(path));

function run(command, argv, options = {}) {
    const result = spawnSync(command, argv, {
        encoding: "utf-8",
        ...options,
    });
    return {
        ok: result.status === 0,
        status: result.status,
        stdout: result.stdout ?? "",
        stderr: result.stderr ?? "",
    };
}

function repoRoot() {
    const found = run("git", ["rev-parse", "--show-toplevel"], { cwd: PKG_DIR });
    if (!found.ok) throw new Error("not inside a git repository");
    return found.stdout.trim();
}

function walk(dir, base = dir, out = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full, base, out);
        else if (entry.isFile()) out.push(relative(base, full).replaceAll("\\", "/"));
    }
    return out.sort();
}

function compareVersions(left, right) {
    const a = left.split(".").map(Number);
    const b = right.split(".").map(Number);
    for (let index = 0; index < 3; index += 1) {
        if (a[index] !== b[index]) return a[index] - b[index];
    }
    return 0;
}

function registry(cmd, argv) {
    const result = run("npm", [cmd, "@citrusworx/nectarine", ...argv], { shell: true });
    if (!result.ok) return { ok: false, error: result.stderr.trim() || `exit ${result.status}` };
    return { ok: true, value: result.stdout.trim() };
}

// ---------------------------------------------------------------- PR-2
function checkManifest() {
    const pr = check("PR-2", "Package manifest consistency");
    const manifest = readJson(join(PKG_DIR, "package.json"));
    const changelog = read(join(PKG_DIR, "CHANGELOG.md"));
    const changelogVersion = changelog.match(/^## (\d+\.\d+\.\d+)\b/m)?.[1];

    const statusPath = join(repoRoot(), "docs", "nectarine", "nectarine-status.md");
    const statusText = existsSync(statusPath) ? read(statusPath) : "";
    const publishedStatus = statusText.match(/Current published version:\s*(\d+\.\d+\.\d+)/)?.[1];
    const candidateStatus = statusText.match(/Release candidate:\**\s*(\d+\.\d+\.\d+)/)?.[1];
    const statusVersion = PRE_PUBLISH ? (candidateStatus ?? publishedStatus) : publishedStatus;

    pr.note(`manifest ${manifest.version}`);
    pr.note(`changelog ${changelogVersion ?? "missing"}`);
    pr.note(`status ${statusVersion ?? "missing"}`);

    if (!changelogVersion) pr.fail("CHANGELOG.md has no version heading");
    else if (changelogVersion !== manifest.version) {
        pr.fail(`changelog ${changelogVersion} != manifest ${manifest.version}`);
    }
    if (statusVersion && statusVersion !== manifest.version) {
        pr.fail(`status ${statusVersion} != manifest ${manifest.version}`);
    }

    if (OFFLINE) {
        pr.skip("registry check skipped (--offline)");
        return;
    }
    const published = registry("view", ["version"]);
    if (!published.ok) {
        pr.fail(`npm view failed: ${published.error}`);
        return;
    }
    pr.note(`published ${published.value}`);
    if (PRE_PUBLISH) {
        if (published.value === manifest.version) {
            pr.fail(`candidate ${manifest.version} equals the published version`);
        } else if (compareVersions(published.value, manifest.version) > 0) {
            pr.fail(`published ${published.value} is ahead of candidate ${manifest.version}`);
        }
        return;
    }
    if (published.value !== manifest.version) {
        pr.fail(`published ${published.value} != manifest ${manifest.version}`);
    }
}

// ---------------------------------------------------------------- PR-3
function checkChangelog() {
    const pr = check("PR-3", "Changelog consistency");
    const changelog = read(join(PKG_DIR, "CHANGELOG.md"));
    const entries = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)\b/gm)].map((match) => match[1]);

    if (OFFLINE) {
        pr.skip(`registry check skipped (--offline); ${entries.length} entries present`);
        return;
    }
    const versions = registry("view", ["versions", "--json"]);
    if (!versions.ok) {
        pr.fail(`npm view failed: ${versions.error}`);
        return;
    }
    const published = JSON.parse(versions.value);
    const missing = published.filter((version) => !entries.includes(version));
    const untracked = entries.filter((version) => !published.includes(version));

    pr.note(`published ${published.length}, changelog ${entries.length}`);
    if (missing.length) pr.fail(`published but not in changelog: ${missing.join(", ")}`);
    const manifestVersion = readJson(join(PKG_DIR, "package.json")).version;
    for (const version of untracked) {
        if (PRE_PUBLISH && version === manifestVersion) {
            pr.note(`${version} is the unpublished candidate`);
            continue;
        }
        const disclosed = new RegExp(`${version}[^\\n]*never published|never published[^\\n]*${version}`, "i").test(changelog);
        if (!disclosed) pr.fail(`${version} is in the changelog but not published and not marked cut`);
    }
}

// ---------------------------------------------------------------- PR-4
function checkCleanTree() {
    const pr = check("PR-4", "Clean release build input");
    const root = repoRoot();
    const rel = relative(root, PKG_DIR).replaceAll("\\", "/");
    // autocrlf=false makes line-ending-only differences invisible, so this
    // reports content changes only (Gate 0 errata E-4).
    const status = run("git", ["-c", "core.autocrlf=false", "status", "--porcelain", "--", rel], {
        cwd: root,
    });
    if (!status.ok) {
        pr.fail(`git status failed: ${status.stderr.trim()}`);
        return;
    }
    const dirty = status.stdout.split("\n").map((line) => line.trim()).filter(Boolean);
    if (dirty.length) pr.fail(`${dirty.length} uncommitted entries under ${rel}`);
}

// ---------------------------------------------------------------- PR-5
function checkDistMatchesSource() {
    const pr = check("PR-5", "Distribution artefact verification");
    const distDir = join(PKG_DIR, "dist");
    if (!existsSync(distDir)) {
        pr.fail("dist/ is missing");
        return;
    }

    if (!SKIP_BUILD) {
        const require = createRequire(join(PKG_DIR, "package.json"));
        let tsc;
        try {
            tsc = require.resolve("typescript/bin/tsc");
        } catch {
            pr.fail("typescript is not installed");
            return;
        }
        const outDir = mkdtempSync(join(tmpdir(), "nectarine-provenance-"));
        try {
            const build = run(process.execPath, [tsc, "-p", join(PKG_DIR, "tsconfig.json"), "--outDir", outDir], {
                cwd: PKG_DIR,
            });
            if (!build.ok) {
                pr.fail(`build failed: ${(build.stdout + build.stderr).trim().split("\n").slice(-3).join(" | ")}`);
                return;
            }
            const comparable = (file) => file.endsWith(".js") || file.endsWith(".d.ts");
            const built = walk(outDir).filter(comparable);
            const committed = walk(distDir).filter(comparable);
            const builtSet = new Set(built);
            const committedSet = new Set(committed);
            const onlyBuilt = built.filter((file) => !committedSet.has(file));
            const onlyCommitted = committed.filter((file) => !builtSet.has(file));
            const differing = built.filter(
                (file) => committedSet.has(file) && hash(read(join(outDir, file))) !== hash(read(join(distDir, file))),
            );
            pr.note(`compared ${built.length} built files against ${committed.length} committed`);
            if (onlyBuilt.length) pr.fail(`built but not committed: ${onlyBuilt.slice(0, 5).join(", ")}`);
            if (onlyCommitted.length) pr.fail(`committed but not built: ${onlyCommitted.slice(0, 5).join(", ")}`);
            if (differing.length) pr.fail(`content differs: ${differing.slice(0, 5).join(", ")}`);
        } finally {
            rmSync(outDir, { recursive: true, force: true });
        }
    } else {
        pr.skip("build comparison skipped (--skip-build)");
    }

    const pack = run("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: PKG_DIR, shell: true });
    if (!pack.ok) {
        pr.fail(`npm pack failed: ${pack.stderr.trim()}`);
        return;
    }
    try {
        const packed = JSON.parse(pack.stdout)[0]?.files?.map((file) => file.path) ?? [];
        // npm always includes these regardless of `files`.
        const alwaysIncluded = new Set(["package.json", "README.md", "LICENSE"]);
        const stray = packed.filter((file) => !file.startsWith("dist/") && !alwaysIncluded.has(file));
        pr.note(`${packed.length} packed files`);
        if (stray.length) pr.fail(`packed outside dist/: ${stray.slice(0, 5).join(", ")}`);
    } catch {
        pr.fail("could not parse npm pack --json output");
    }
}

// ---------------------------------------------------------------- PR-8
const DECLARATION = /^export\s+(?:declare\s+)?(?:abstract\s+)?(?:class|function|const|let|var|type|interface|enum|namespace)\s+([A-Za-z_$][\w$]*)/gm;
const NAMED_EXPORT = /^export\s*\{([^}]*)\}\s*(?:from\s*["']([^"']+)["'])?/gm;
const STAR_EXPORT = /^export\s+\*\s+from\s+["']([^"']+)["']/gm;

function declarationNames(file, seen = new Set()) {
    if (seen.has(file) || !existsSync(file)) return [];
    seen.add(file);
    const text = read(file);
    const names = new Set();
    for (const match of text.matchAll(DECLARATION)) names.add(match[1]);
    for (const match of text.matchAll(NAMED_EXPORT)) {
        for (const part of match[1].split(",")) {
            const alias = part.trim().split(/\s+as\s+/).pop()?.trim();
            if (alias) names.add(alias);
        }
    }
    for (const match of text.matchAll(STAR_EXPORT)) {
        const target = match[1];
        if (!target.startsWith(".")) continue;
        const resolved = join(dirname(file), target.replace(/\.js$/, ".d.ts"));
        for (const name of declarationNames(resolved, seen)) names.add(name);
    }
    return [...names].sort();
}

async function exportSurface() {
    const manifest = readJson(join(PKG_DIR, "package.json"));
    const require = createRequire(join(PKG_DIR, "package.json"));
    const surface = {};
    for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
        if (typeof target === "string") continue;
        const jsPath = join(PKG_DIR, target.default);
        const dtsPath = join(PKG_DIR, target.types);
        // The build is CommonJS today; `require` exposes __exportStar properties
        // that the ESM named-export detector cannot always see. Fall back to
        // import() if an entry becomes a real ES module.
        let module;
        try {
            module = require(jsPath);
        } catch {
            module = await import(pathToFileURL(jsPath).href);
        }
        const names = new Set([...Object.keys(module), ...declarationNames(dtsPath)]);
        surface[subpath] = [...names].sort();
    }
    return surface;
}

async function checkExports() {
    const pr = check("PR-8", "Public export compatibility");
    const current = await exportSurface();

    if (UPDATE_EXPORTS) {
        writeFileSync(SNAPSHOT_PATH, `${JSON.stringify({ entries: current }, null, 2)}\n`, "utf-8");
        pr.note(`snapshot written to ${relative(PKG_DIR, SNAPSHOT_PATH)}`);
        return;
    }
    if (!existsSync(SNAPSHOT_PATH)) {
        pr.fail("export-surface.json is missing; run with --update-exports once and commit it");
        return;
    }

    const snapshot = readJson(SNAPSHOT_PATH).entries ?? {};
    for (const [subpath, names] of Object.entries(snapshot)) {
        const now = current[subpath];
        if (!now) {
            pr.fail(`${subpath} no longer exists`);
            continue;
        }
        const removed = names.filter((name) => !now.includes(name));
        const added = now.filter((name) => !names.includes(name));
        if (removed.length) pr.fail(`${subpath} removed: ${removed.join(", ")}`);
        if (added.length) pr.note(`${subpath} added: ${added.join(", ")}`);
    }
    for (const subpath of Object.keys(current)) {
        if (!snapshot[subpath]) pr.note(`${subpath} is new since the snapshot`);
    }
}

// ---------------------------------------------------------------- run
checkManifest();
checkChangelog();
checkCleanTree();
checkDistMatchesSource();
await checkExports();

const order = ["pass", "skip", "fail"];
for (const result of results) {
    console.log(`${result.status.toUpperCase().padEnd(4)}  ${result.id}  ${result.title}`);
    for (const note of result.notes) console.log(`        ${note}`);
}
const failed = results.filter((result) => result.status === "fail");
console.log(`\n${results.length - failed.length}/${results.length} checks did not fail (${failed.length} failed).`);
process.exit(failed.length === 0 ? 0 : 1);

