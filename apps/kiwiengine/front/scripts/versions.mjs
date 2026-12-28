/*
  Build-time version resolution for the KiwiEngine site.

  Versions are never written by hand and never read in the browser. This module
  reads each workspace `package.json` once per Node process and exposes:

    - `VERSIONS` / `version(id)` for the register and the page generator
    - `resolveContentTokens(html)` for the Vite plugin ({{version:id}})
    - `computeDrift()` / `renderDriftRows()` for the generated /status/ table

  The register (`src/content/stack.mjs`) carries the manifest path (`repo`); it
  does not carry a version. A missing or renamed manifest throws here, at build
  time, instead of producing a page that disagrees with the workspace.

  `docs/status.json` is read only for the drift comparison. It is not the
  source for the site's versions, and it is never served to the browser.
*/

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENGINE, STACK } from "../src/content/stack.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Repository root, resolved from `front/scripts` or from any importer. */
export const REPO_ROOT = path.resolve(here, "..", "..", "..", "..");

const STATUS_FILE = path.join(REPO_ROOT, "docs", "status.json");

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** Read one workspace manifest, failing loudly when it is absent or renamed. */
export function readManifest(repo) {
  const file = path.join(REPO_ROOT, repo, "package.json");
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`version resolution: cannot read ${repo}/package.json (${error.message})`);
  }
  if (typeof manifest.name !== "string" || typeof manifest.version !== "string") {
    throw new Error(`version resolution: ${repo}/package.json lacks a name or version`);
  }
  return manifest;
}

const register = [ENGINE, ...STACK];

/** id -> workspace manifest version, resolved from `entry.repo`. */
export const VERSIONS = Object.freeze(
  Object.fromEntries(
    register.map((entry) => {
      const manifest = readManifest(entry.repo);
      if (manifest.name !== entry.package) {
        throw new Error(
          `version resolution: ${entry.id} expects package ${entry.package} but ${entry.repo}/package.json is ${manifest.name}`
        );
      }
      return [entry.id, manifest.version];
    })
  )
);

export function version(id) {
  const value = VERSIONS[id];
  if (!value) {
    throw new Error(`version resolution: unknown register id "${id}"`);
  }
  return value;
}

/** The register entry for a package name, used to label drift rows. */
const entryByPackage = new Map(register.map((entry) => [entry.package, entry]));

/**
 * Compare `docs/status.json` with every workspace manifest. One row per
 * package whose generated matrix version differs from the manifest.
 */
export function computeDrift() {
  let status;
  try {
    status = JSON.parse(readFileSync(STATUS_FILE, "utf8"));
  } catch (error) {
    throw new Error(`version resolution: cannot read docs/status.json (${error.message})`);
  }

  const rows = [];
  for (const pkg of status.packages ?? []) {
    if (typeof pkg.workspace !== "string") continue;
    const manifest = readManifest(pkg.workspace);
    if (pkg.version === manifest.version) continue;
    const entry = entryByPackage.get(manifest.name) ?? entryByPackage.get(pkg.name);
    rows.push({
      id: entry?.id ?? pkg.workspace,
      name: entry?.name ?? manifest.name,
      path: entry?.path ?? null,
      repo: entry?.repo ?? pkg.workspace,
      statusVersion: String(pkg.version),
      manifestVersion: manifest.version
    });
  }

  return {
    rows,
    updatedAt: typeof status.updatedAt === "string" ? status.updatedAt : "unknown"
  };
}

/** The row markup consumed by `<!-- drift-rows -->` on `/status/`. */
export function renderDriftRows() {
  const { rows } = computeDrift();
  return rows
    .map((row) => {
      const label = row.path
        ? `<a href="${escapeHtml(row.path)}">${escapeHtml(row.name)}</a>`
        : `<a href="https://github.com/citrusworx/WebEngine/tree/master/${escapeHtml(row.repo)}">${escapeHtml(row.name)}</a>`;
      return `                  <tr>
                    <th scope="row">${label}</th>
                    <td><code>${escapeHtml(row.statusVersion)}</code></td>
                    <td><code>${escapeHtml(row.manifestVersion)}</code></td>
                  </tr>`;
    })
    .join("\n");
}

/** A neutral sentence derived from the computed drift set. */
export function renderDriftSummary() {
  const { rows } = computeDrift();
  if (rows.length === 0) {
    return "Every package in the generated matrix matches its workspace manifest.";
  }
  const noun = rows.length === 1 ? "package" : "packages";
  const verb = rows.length === 1 ? "disagrees" : "disagree";
  return `${rows.length} ${noun} below ${verb} with the generated matrix; the table is recomputed from <code>docs/status.json</code> and each workspace <code>package.json</code> at build time.`;
}

/**
 * Expand the small token vocabulary the hand-written pages use. Keeping this in
 * one place means a version has one source: the manifest.
 *
 *   {{version:juice}}       -> the resolved workspace version
 *   {{status:updated-at}}   -> docs/status.json's own updatedAt value
 */
export function resolveContentTokens(html) {
  let out = html.replace(/\{\{version:([a-z0-9-]+)\}\}/gi, (_match, id) => version(id));
  out = out.replace(/\{\{status:updated-at\}\}/gi, () => computeDrift().updatedAt);
  return out;
}

/** Fail the build if a token survives expansion. */
export function findUnresolvedTokens(html) {
  return [...html.matchAll(/\{\{[a-z0-9-]+:[a-z0-9-]+\}\}/gi)].map((match) => match[0]);
}
