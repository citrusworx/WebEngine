import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));

// Static SPA: no Seltzer backend. Every plan and validate panel is
// precomputed from the real `grape` CLI (dry-run, no DigitalOcean calls).
export default defineConfig({
  plugins: [
    siteVersion("@citrusworx/grapevine"),
    docsPlugin({
      docsRoot: fileURLToPath(new URL("../../../docs/grapevine", import.meta.url)),
      docsPrefix: "docs/grapevine"
    })
  ],
  server: {
    host: "0.0.0.0",
    port: 5178,
    fs: { allow: [appRoot, repoRoot] }
  },
  preview: {
    host: "0.0.0.0",
    port: 5178
  }
});
