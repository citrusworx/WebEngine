/*
  Build all three document roots from one command.

  Vite has a single `root` per build, so three self-contained sites cannot come
  from one Vite invocation without sharing an asset directory — and a shared
  asset directory is not self-contained: the server mounts each root on its own.
  This driver runs `vite build` once per root with `KIWI_SITE` set, in the order
  the route table declares, and stops at the first failure.

  It does not run the content check; `yarn build` runs this and then
  `scripts/check-content.mjs`, so the checks always see all three roots.

  Usage: node scripts/build-sites.mjs
*/

import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ROOTS } from "../src/site.config.mjs";

const frontDir = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(path.join(frontDir, "package.json"));
const viteBin = path.join(path.dirname(require.resolve("vite/package.json")), "bin", "vite.js");

// `dist` is generated output. Removing it before the first root is built is what
// keeps a stale single-root site from sitting beside the three roots.
rmSync(path.join(frontDir, "dist"), { recursive: true, force: true });

for (const root of ROOTS) {
  console.log(`\n── building ${root} ─────────────────────────────────────────`);
  const result = spawnSync(process.execPath, [viteBin, "build"], {
    cwd: frontDir,
    env: { ...process.env, KIWI_SITE: root },
    stdio: "inherit"
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log(`\nBuilt roots: ${ROOTS.join(", ")}`);
