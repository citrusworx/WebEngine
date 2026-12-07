import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

export const repoRoot = resolve(here, "..");
export const statusPath = join(repoRoot, "docs", "status.json");
export const readmePath = join(repoRoot, "docs", "README.md");

export const MATRIX_START = "<!-- status-matrix:start -->";
export const MATRIX_END = "<!-- status-matrix:end -->";

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export function validateStatus(status) {
  if (!status || typeof status !== "object") {
    throw new Error("docs/status.json must contain an object");
  }
  if (!Array.isArray(status.packages) || status.packages.length === 0) {
    throw new Error("docs/status.json must contain a non-empty packages array");
  }
  const names = new Set();
  const workspaces = new Set();
  for (const entry of status.packages) {
    for (const key of ["workspace", "name", "version", "maturity", "docs"]) {
      const value = entry[key];
      if (typeof value !== "string" || value.trim() === "") {
        throw new Error(`docs/status.json: ${entry.name ?? "unknown entry"} needs a non-empty "${key}"`);
      }
    }
    if (!("site" in entry)) {
      throw new Error(`docs/status.json: ${entry.name} needs a "site" field (string or null)`);
    }
    if (entry.site !== null && typeof entry.site !== "string") {
      throw new Error(`docs/status.json: ${entry.name} "site" must be a string or null`);
    }
    if (!SEMVER.test(entry.version)) {
      throw new Error(`docs/status.json: ${entry.name} has invalid version ${entry.version}`);
    }
    if (!entry.docs.startsWith("docs/")) {
      throw new Error(`docs/status.json: ${entry.name} "docs" must be a repo path under docs/`);
    }
    if (names.has(entry.name)) {
      throw new Error(`docs/status.json: duplicate package ${entry.name}`);
    }
    if (workspaces.has(entry.workspace)) {
      throw new Error(`docs/status.json: duplicate workspace ${entry.workspace}`);
    }
    names.add(entry.name);
    workspaces.add(entry.workspace);
  }
  return status;
}

export function loadStatus() {
  return validateStatus(JSON.parse(readFileSync(statusPath, "utf8")));
}

export function findPackage(status, name) {
  const entry = status.packages.find((candidate) => candidate.name === name);
  if (!entry) {
    throw new Error(`docs/status.json has no entry for ${name}`);
  }
  return entry;
}

export function renderMatrix(status) {
  const rows = status.packages.map((entry) => {
    const site = entry.site ? `[site](${entry.site})` : "—";
    const doc = `[docs](./${entry.docs.slice("docs/".length)}/README.md)`;
    return `| \`${entry.workspace}\` | \`${entry.name}\` | ${entry.version} | ${entry.maturity} | ${site} | ${doc} |`;
  });
  return [
    "| Workspace | Package | npm | Maturity | Site | Docs |",
    "|---|---|---|---|---|---|",
    ...rows
  ].join("\n");
}

export function applyMatrix(readme, table) {
  const start = readme.indexOf(MATRIX_START);
  const end = readme.indexOf(MATRIX_END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("docs/README.md is missing the status-matrix markers");
  }
  const afterStart = start + MATRIX_START.length;
  return `${readme.slice(0, afterStart)}\n${table}\n${readme.slice(end)}`;
}

export function readMatrix(readme) {
  const start = readme.indexOf(MATRIX_START);
  const end = readme.indexOf(MATRIX_END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("docs/README.md is missing the status-matrix markers");
  }
  return readme.slice(start + MATRIX_START.length, end).trim();
}
