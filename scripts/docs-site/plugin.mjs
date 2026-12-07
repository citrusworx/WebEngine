import { buildCatalog } from "./catalog.mjs";

const VIRTUAL_ID = "virtual:docs";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Vite plugin that exposes a prebuilt Markdown docs catalog as `virtual:docs`.
 *
 * Build the catalog once in the Vite config so the SEO plugin can use the
 * same page list for its sitemap.
 *
 * @param {ReturnType<typeof buildCatalog>} catalog
 * @param {string} [docsRoot] watched in dev so Markdown edits trigger a reload
 */
export function docsPlugin(catalog, docsRoot) {
  return {
    name: "docs-catalog",
    resolveId(id) {
      if (id === VIRTUAL_ID) {
        return RESOLVED_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) {
        return null;
      }
      return `export const catalog = ${JSON.stringify(catalog)};`;
    },
    configureServer(server) {
      if (docsRoot) {
        server.watcher.add(docsRoot);
      }
    }
  };
}
