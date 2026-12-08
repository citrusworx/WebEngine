import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { buildCatalog } from "../../../scripts/docs-site/catalog.mjs";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { seoPlugin } from "../../../scripts/site-seo/plugin.mjs";
import { fontLinks } from "../../../scripts/vite-plugin-font-links.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const docsRoot = fileURLToPath(new URL("../../../docs/seltzer", import.meta.url));

const catalog = buildCatalog({ docsRoot, docsPrefix: "docs/seltzer" });

// Static SPA: no Seltzer backend required to view the site.
// The local demo API is a separate Seltzer process (../demo/server.mjs).
export default defineConfig({
  plugins: [
    siteVersion("@citrusworx/seltzer"),
    fontLinks({ appRoot }),
    docsPlugin(catalog, docsRoot),
    seoPlugin({
      package: "@citrusworx/seltzer",
      name: "Seltzer",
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
    port: 5179,
    fs: { allow: [appRoot, repoRoot] }
  },
  preview: {
    host: "0.0.0.0",
    port: 5179
  }
});
