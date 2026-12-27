#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkDocsVersions } from "./docs-versions.mjs";
import {
  applyMatrix,
  loadStatus,
  readMatrix,
  readmePath,
  renderMatrix
} from "./status.mjs";

const args = new Set(process.argv.slice(2));
const FIX = args.has("--fix");
const OFFLINE = args.has("--offline");

if (args.has("--help") || args.has("-h")) {
  console.log(`Usage: node scripts/check-status.mjs [--fix] [--offline]

  (no flags)  Verify docs/status.json against the npm registry, check that
              the docs/README.md matrix matches, and check package-doc
              current-version statements against status.json. Exits 1 on any
              mismatch.
  --fix       Rewrite the docs/README.md matrix from docs/status.json.
  --offline   Skip the registry check (README sync only).`);
  process.exit(0);
}

const REGISTRY = "https://registry.npmjs.org";

async function publishedVersion(name) {
  const url = `${REGISTRY}/${encodeURIComponent(name)}/latest`;
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (response.status === 404) {
        return null;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = await response.json();
      return typeof payload.version === "string" ? payload.version : null;
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`registry lookup failed for ${name}: ${lastError?.message ?? lastError}`);
}

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const status = loadStatus();
const failures = [];
const notes = [];

if (!OFFLINE) {
  const versions = await Promise.all(
    status.packages.map(async (entry) => [entry, await publishedVersion(entry.name)])
  );
  for (const [entry, latest] of versions) {
    if (latest === null) {
      failures.push(`${entry.name}: not found on npm, but docs/status.json records ${entry.version}`);
    } else if (latest !== entry.version) {
      failures.push(`${entry.name}: docs/status.json says ${entry.version}, npm latest is ${latest}`);
    } else {
      notes.push(`ok ${entry.name}@${entry.version}`);
    }
  }
} else {
  notes.push("registry check skipped (--offline)");
}

const docsFailures = checkDocsVersions(status, repoRoot);
if (docsFailures.length > 0) {
  failures.push(...docsFailures);
} else {
  notes.push("package docs current-version statements match docs/status.json");
}

const readme = readFileSync(readmePath, "utf8");
const expected = renderMatrix(status);
const actual = readMatrix(readme);

if (actual !== expected) {
  if (FIX) {
    writeFileSync(readmePath, applyMatrix(readme, expected));
    notes.push("docs/README.md matrix rewritten");
  } else {
    failures.push("docs/README.md matrix is stale; run `node scripts/check-status.mjs --fix`");
  }
} else {
  notes.push("docs/README.md matrix is current");
}

for (const line of notes) {
  console.log(`✓ ${line}`);
}
for (const line of failures) {
  console.error(`✗ ${line}`);
}

if (failures.length > 0) {
  console.error(`\n${failures.length} status problem(s).`);
  process.exit(1);
}

console.log(`\n${status.packages.length} packages verified.`);
