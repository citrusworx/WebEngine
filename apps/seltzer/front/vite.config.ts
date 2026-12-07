import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));

// Static SPA: no Seltzer backend required to view the site.
// The local demo API is a separate Seltzer process (../demo/server.mjs).
export default defineConfig({
  plugins: [
    siteVersion("@citrusworx/seltzer"),
    docsPlugin({
      docsRoot: fileURLToPath(new URL("../../../docs/seltzer", import.meta.url)),
      docsPrefix: "docs/seltzer"
    })
  ],
  server: {
    host: "0.0.0.0",
    port: 5179,
    fs: { allow: [appRoot, repoRoot] }
  },
  preview: {
    host: "0.0.0.0",
    port: 5179
  }
});
