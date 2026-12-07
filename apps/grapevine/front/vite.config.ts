import { defineConfig } from "vite";

// Static SPA: no Seltzer backend. Every plan and validate panel is
// precomputed from the real `grape` CLI (dry-run, no DigitalOcean calls).
export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5178
  },
  preview: {
    host: "0.0.0.0",
    port: 5178
  }
});
