import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { kiwiengineSite } from "./vite-plugin-kiwiengine-site.mjs";
import { writeLibraryPages } from "./scripts/render-library-pages.mjs";
import { ROOTS, SITES } from "./src/site.config.mjs";

const frontDir = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = fileURLToPath(new URL("../../..", import.meta.url));

/**
 * One config, three roots. `KIWI_SITE` selects which root this invocation
 * builds; `scripts/build-sites.mjs` runs all three. Vite has one `root` per
 * build, so a root is built as its own site rather than as a subdirectory of a
 * shared one. That is what makes each root self-contained: its own assets, its
 * own sitemap and robots, its own canonical origin.
 */
export default defineConfig(({ command }) => {
  const siteId = (process.env.KIWI_SITE ?? "web").trim();
  const site = SITES[siteId];
  if (!site) {
    throw new Error(
      `KIWI_SITE must be one of ${ROOTS.join(", ")} (received "${siteId}")`
    );
  }

  const siteRoot = path.join(frontDir, site.source);
  const outDir = path.join(frontDir, site.outDir);

  // Generated output, not source: the register is `src/content/stack.mjs`.
  //
  // Only `vite build` generates the library pages, and only for the root that
  // owns them. `vite dev` and `vite preview` used to write into the source tree
  // at config-load time, which made two concurrent builds race and let a
  // preview overwrite a checkout. The renderer writes atomically, so a build
  // that does write cannot expose a half-written route.
  if (command === "build" && siteId === "web") {
    writeLibraryPages(frontDir);
  }

  const routeFile = (routePath: string) =>
    routePath === "/"
      ? path.join(siteRoot, "index.html")
      : /\.[a-z0-9]+$/i.test(routePath)
        ? path.join(siteRoot, routePath.replace(/^\/+/, ""))
        : path.join(siteRoot, routePath.replace(/^\/|\/$/g, ""), "index.html");

  const inputName = (routePath: string) =>
    routePath === "/" ? "home" : routePath.replace(/^\/|\/$/g, "").replaceAll("/", "-");

  const inputs: Record<string, string> = Object.fromEntries(
    site.pages
      .filter((entry) => entry.built)
      .map((entry) => [inputName(entry.path), routeFile(entry.path)])
  );
  // Every root has its own error document. It is built explicitly and never
  // listed in a sitemap.
  inputs.notFound = routeFile("/404.html");

  // `front/specimen.html` is deliberately not an input: it carried stale
  // versions and was publicly served without a route guard. The file remains in
  // the tree as historical source, not as a built page.

  return {
    root: siteRoot,
    appType: "mpa",
    // Shared identity, favicon and OG image, copied into every root so each one
    // is complete on its own.
    publicDir: path.join(frontDir, "public"),
    plugins: [
      kiwiengineSite({
        partials: path.join(frontDir, "partials"),
        site: { name: site.name, origin: site.origin },
        routes: site.pages.filter((entry) => entry.built).map((entry) => entry.path),
        sections: site.sections
      })
    ],
    server: {
      host: "0.0.0.0",
      port: 5173,
      fs: {
        allow: [siteRoot, frontDir, repoRoot]
      }
    },
    preview: {
      host: "0.0.0.0",
      port: 5173
    },
    build: {
      outDir,
      // Explicit: two of the roots build outside their own source directory, so
      // Vite would otherwise leave a stale build in place.
      emptyOutDir: true,
      // Juice's stylesheet references ~2,000 icon SVGs. Inlining them as base64
      // inflates the CSS several times over, so keep them as files.
      assetsInlineLimit: 0,
      rollupOptions: {
        input: inputs
      }
    }
  };
});
