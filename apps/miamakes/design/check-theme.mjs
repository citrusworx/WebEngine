/*
  Regenerates the MiaMakes theme into a temp directory and compares it with the
  checked-in CSS and YAML. `yarn theme` writes the real files; this check fails
  when they drift, so the design cannot quietly diverge from the source theme.

  Run from apps/miamakes/front (the `theme:check` script does this) so the
  generator's `Source config:` comment matches the committed output.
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

const tempDir = mkdtempSync(path.join(tmpdir(), "miamakes-theme-"));

function readNormalized(file) {
  return readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}

function compare(committed, generated) {
  const expected = readNormalized(path.join(frontDir, committed));
  const actual = readNormalized(path.join(tempDir, generated));

  if (expected === actual) {
    return;
  }

  const expectedLines = expected.split("\n");
  const actualLines = actual.split("\n");
  const firstDiff = expectedLines.findIndex((line, index) => line !== actualLines[index]);

  console.error(`Theme drift: ${committed} does not match ${generated}`);
  console.error(`First difference at line ${firstDiff + 1}`);
  console.error(`  committed: ${expectedLines[firstDiff] ?? "(end of file)"}`);
  console.error(`  generated: ${actualLines[firstDiff] ?? "(end of file)"}`);
  console.error("Run `yarn theme` from apps/miamakes/front to refresh the theme.");
  process.exitCode = 1;
}

try {
  execFileSync(
    process.execPath,
    [
      cli,
      "--config",
      "../design/miamakes.theme.yaml",
      "--css-out",
      path.join(tempDir, "miamakes-theme.css"),
      "--yaml-out",
      path.join(tempDir, "miamakes-theme.yaml"),
    ],
    { cwd: frontDir, stdio: "inherit" },
  );

  compare("src/generated/miamakes-theme.css", "miamakes-theme.css");
  compare("src/generated/miamakes-theme.yaml", "miamakes-theme.yaml");

  if (!process.exitCode) {
    console.log("MiaMakes theme is up to date.");
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
