import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { buildCatalog } from "../../../scripts/docs-site/catalog.mjs";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { seoPlugin } from "../../../scripts/site-seo/plugin.mjs";
import { fontLinks } from "../../../scripts/vite-plugin-font-links.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const docsRoot = fileURLToPath(new URL("../../../docs/grapevine", import.meta.url));

const catalog = buildCatalog({ docsRoot, docsPrefix: "docs/grapevine" });

// Static SPA: no Seltzer backend. Every plan and validate panel is
// precomputed from the real `grape` CLI (dry-run, no DigitalOcean calls).
export default defineConfig({
  plugins: [
    siteVersion("@citrusworx/grapevine"),
    fontLinks({ appRoot }),
    docsPlugin(catalog, docsRoot),
    seoPlugin({
      package: "@citrusworx/grapevine",
      name: "Grapevine",
      routes: [
        "/",
        "/docs",
        "/examples",
        ...Object.values(catalog.pages).map((page) => page.href)
      ]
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
