import { buildCatalog } from "./catalog.mjs";

const VIRTUAL_ID = "virtual:docs";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Vite plugin that exposes a Markdown docs catalog as `virtual:docs`.
 *
 * @param {{
 *   docsRoot: string,
 *   docsPrefix: string,
 *   defaultPageId?: string
 * }} options
 */
export function docsPlugin(options) {
  const catalog = buildCatalog(options);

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
      server.watcher.add(options.docsRoot);
    }
  };
}
