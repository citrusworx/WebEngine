import { defineConfig } from "vite";
import { siteVersion } from "../../../scripts/site-version.mjs";

// Static SPA: no Seltzer backend. Every plan and validate panel is
// precomputed from the real `grape` CLI (dry-run, no DigitalOcean calls).
export default defineConfig({
  plugins: [siteVersion("@citrusworx/grapevine")],
  server: {
    host: "0.0.0.0",
    port: 5178
  },
  preview: {
    host: "0.0.0.0",
    port: 5178
  }
});
