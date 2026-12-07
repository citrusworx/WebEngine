import { defineConfig } from "vite";
import { siteVersion } from "../../../scripts/site-version.mjs";

export default defineConfig({
  plugins: [siteVersion("@citrusworx/nectarine")],
  server: { host: "0.0.0.0", port: 5180 },
  preview: { host: "0.0.0.0", port: 5180 }
});
