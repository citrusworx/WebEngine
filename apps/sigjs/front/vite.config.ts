import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";
import { buildCatalog } from "../../../scripts/docs-site/catalog.mjs";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { seoPlugin } from "../../../scripts/site-seo/plugin.mjs";
import { fontLinks } from "../../../scripts/vite-plugin-font-links.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const DEFAULT_API = "http://localhost:3011";
const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const docsRoot = fileURLToPath(new URL("../../../docs/sigjs", import.meta.url));

const catalog = buildCatalog({ docsRoot, docsPrefix: "docs/sigjs" });

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.SIGJS_API_URL?.trim() || DEFAULT_API;

  return {
    plugins: [
      siteVersion("@citrusworx/sigjs"),
      fontLinks({ appRoot }),
      docsPlugin(catalog, docsRoot),
      seoPlugin({
        package: "@citrusworx/sigjs",
        name: "Sig.js",
        routes: [
          "/",
          "/learn",
          "/learn/signals",
          "/learn/templating",
          "/learn/effects",
          "/learn/router",
          "/docs",
          "/examples",
          "/reference",
          ...Object.values(catalog.pages).map((page) => page.href)
        ]
      })
    ],
    server: {
      host: "0.0.0.0",
      port: 5177,
      fs: { allow: [appRoot, repoRoot] },
      proxy: {
        "/api": {
          target,
          changeOrigin: true
        }
      }
    },
    preview: {
      host: "0.0.0.0",
      port: 5177
    }
  };
});
