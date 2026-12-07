import { defineConfig, loadEnv } from "vite";
import { siteVersion } from "../../../scripts/site-version.mjs";

const DEFAULT_API = "http://localhost:3011";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.SIGJS_API_URL?.trim() || DEFAULT_API;

  return {
    plugins: [siteVersion("@citrusworx/sigjs")],
    server: {
      host: "0.0.0.0",
      port: 5177,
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
