/*
  Regenerates both CitrusWorx themes into a temp directory and compares them
  with the checked-in CSS and YAML. `design/theme.mjs` writes the real files;
  this check fails when they drift, so the committed theme cannot quietly
  diverge from its YAML source.

  Run from apps/citrusworx/front (the app's `theme:check` script does this) so
  the generator's `Source config:` comment matches the committed output.

  Usage: node ../design/check-theme.mjs
*/

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const repoRoot = path.resolve(appRoot, "..", "..");
const frontDir = path.join(appRoot, "front");
const cli = path.join(repoRoot, "libraries", "juice", "src", "tools", "theme-generator", "cli.ts");

const THEMES = [
  { config: "citrusworx.theme.yaml", css: "citrusworx-theme.css", yaml: "citrusworx-theme.yaml" },
  {
    config: "citrusworx-dark.theme.yaml",
    css: "citrusworx-dark-theme.css",
    yaml: "citrusworx-dark-theme.yaml"
  }
];

const tempDir = mkdtempSync(path.join(tmpdir(), "citrusworx-theme-"));

const normalize = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

function compare(committedRelative, generatedName, label) {
  const expectedPath = path.join(frontDir, committedRelative);
  const actualPath = path.join(tempDir, generatedName);

  let expected;
  let actual;
  try {
    expected = normalize(expectedPath);
    actual = normalize(actualPath);
  } catch {
    console.error(`Theme drift: ${label} is missing (${committedRelative} or its generated copy).`);
    console.error("Run `yarn theme` from apps/citrusworx/front to generate it.");
    process.exitCode = 1;
    return;
  }

  if (expected === actual) {
    return;
  }

  const expectedLines = expected.split("\n");
  const actualLines = actual.split("\n");
  const firstDiff = expectedLines.findIndex((line, index) => line !== actualLines[index]);
  console.error(`Theme drift: ${label} (${committedRelative}) does not match its source YAML.`);
  console.error(`First difference at line ${firstDiff + 1}`);
  console.error(`  committed: ${expectedLines[firstDiff] ?? "(end of file)"}`);
  console.error(`  generated: ${actualLines[firstDiff] ?? "(end of file)"}`);
  console.error("Run `yarn theme` from apps/citrusworx/front to refresh the theme.");
  process.exitCode = 1;
}

try {
  for (const theme of THEMES) {
    execFileSync(
      process.execPath,
      [
        cli,
        "--config",
        path.posix.join("..", "design", theme.config),
        "--css-out",
        path.join(tempDir, theme.css),
        "--yaml-out",
        path.join(tempDir, theme.yaml)
      ],
      { cwd: frontDir, stdio: "inherit" }
    );
    compare(path.join("src", "generated", theme.css), theme.css, `${theme.config} → CSS`);
    compare(path.join("src", "generated", theme.yaml), theme.yaml, `${theme.config} → YAML`);
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

if (process.exitCode !== 1) {
  console.log("CitrusWorx themes match their YAML source.");
}
