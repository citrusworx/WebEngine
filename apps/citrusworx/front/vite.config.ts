import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { citrusworxSite } from "./vite-plugin-citrusworx-site.mjs";
import { BUILT_PAGES, SITE } from "./src/site.config.mjs";
import { listEntryFiles } from "./scripts/journal.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));
const page = (path) => fileURLToPath(new URL(`.${path}index.html`, import.meta.url));

// Journal entry pages are generated from content/journal/*.md before Vite runs.
const journalDir = fileURLToPath(new URL("../content/journal/", import.meta.url));
const journalEntries = listEntryFiles(journalDir).map((file) => file.replace(/\.md$/, ""));

export default defineConfig({
  root,
  appType: "mpa",
  plugins: [
    citrusworxSite({
      roots: { root },
      site: SITE,
      routes: BUILT_PAGES.map((entry) => entry.path)
    })
  ],
  server: {
    host: "0.0.0.0",
    port: 5173,
    fs: {
      allow: [root, repoRoot]
    }
  },
  preview: {
    host: "0.0.0.0",
    port: 5173
  },
  build: {
    // Juice's stylesheet references ~2,000 icon SVGs. Inlining them as base64
    // inflates the CSS several times over, so keep them as files.
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        home: page("/"),
        ecosystem: page("/ecosystem/"),
        products: page("/products/"),
        webengine: page("/webengine/"),
        research: page("/research/"),
        journal: page("/journal/"),
        about: page("/about/"),
        developers: page("/developers/"),
        contact: page("/contact/"),
        design: page("/design/"),
        ...Object.fromEntries(
          journalEntries.map((slug) => [`journal-${slug}`, page(`/journal/${slug}/`)])
        ),
        notFound: fileURLToPath(new URL("./404.html", import.meta.url))
      }
    }
  }
});
