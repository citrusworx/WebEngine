/*
  Writes the committed CitrusWorx theme artifacts from the YAML source.
  Run from apps/citrusworx/front (the app's `theme` script does this).

  Both themes are generated in one pass so light and dark cannot be regenerated
  from different source states. The relative `--config` path is part of the
  generated header comment, which `check-theme.mjs` compares byte for byte.
*/

import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const designDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(designDir, "..");
const repoRoot = path.resolve(appRoot, "..", "..");
const frontDir = path.join(appRoot, "front");
const cli = path.join(repoRoot, "libraries", "juice", "src", "tools", "theme-generator", "cli.ts");

const THEMES = ["citrusworx", "citrusworx-dark"];

for (const id of THEMES) {
  execFileSync(
    process.execPath,
    [
      cli,
      "--config",
      `../design/${id}.theme.yaml`,
      "--css-out",
      `src/generated/${id}-theme.css`,
      "--yaml-out",
      `src/generated/${id}-theme.yaml`,
      "--md-out",
      `../design/${id}.theme.md`
    ],
    { cwd: frontDir, stdio: "inherit" }
  );
}
