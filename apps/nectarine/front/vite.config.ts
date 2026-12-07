import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));

export default defineConfig({
  plugins: [
    siteVersion("@citrusworx/nectarine"),
    docsPlugin({
      docsRoot: fileURLToPath(new URL("../../../docs/nectarine", import.meta.url)),
      docsPrefix: "docs/nectarine"
    })
  ],
  server: { host: "0.0.0.0", port: 5180, fs: { allow: [appRoot, repoRoot] } },
  preview: { host: "0.0.0.0", port: 5180 }
});
