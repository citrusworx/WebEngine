import { defineConfig } from "vite";
import { siteVersion } from "../../../scripts/site-version.mjs";

// Static SPA: no Seltzer backend required to view the site.
// The local demo API is a separate Seltzer process (../demo/server.mjs).
export default defineConfig({
  plugins: [siteVersion("@citrusworx/seltzer")],
  server: {
    host: "0.0.0.0",
    port: 5179
  },
  preview: {
    host: "0.0.0.0",
    port: 5179
  }
});
