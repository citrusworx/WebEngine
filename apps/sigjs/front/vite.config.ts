import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";
import { docsPlugin } from "../../../scripts/docs-site/plugin.mjs";
import { siteVersion } from "../../../scripts/site-version.mjs";

const DEFAULT_API = "http://localhost:3011";
const appRoot = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.SIGJS_API_URL?.trim() || DEFAULT_API;

  return {
    plugins: [
      siteVersion("@citrusworx/sigjs"),
      docsPlugin({
        docsRoot: fileURLToPath(new URL("../../../docs/sigjs", import.meta.url)),
        docsPrefix: "docs/sigjs"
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
