/*
  Site plumbing for one KiwiEngine document root.

  Jobs, all of them things Vite does not do for an MPA:

    1. expand `<!-- include: partials/x.html -->` markers so the nav and footer
       exist once. Recursive to a bounded depth; a missing partial fails the
       build rather than shipping an empty region.
    2. mark the active primary-nav item with `aria-current="page"`.
    3. expand the build-time content tokens (`{{version:id}}`,
       `{{status:updated-at}}`), the generated `/status/` drift table and the
       documentation index rows (`<!-- docs-rows: libraries -->`).
    4. add per-page canonical / Open Graph / Twitter tags. The page owns its
       <title> and description; this derives the absolute URLs from the root's
       own origin.
    5. emit this root's `sitemap.xml` and `robots.txt` from its route table.

  One instance runs per root (`umbrella`, `docs`, `web`). The origin and route
  list are the root's own, so no sitemap spans hosts and no canonical points at a
  different root.

  This is not a page framework: no components, no props, no client hydration.
  It reuses the shared SEO helpers in scripts/site-seo instead of duplicating
  them. The CitrusWorx journal injection is deliberately omitted: this site has
  no journal, so this plugin carries no `scripts/journal.mjs` dependency.
*/

import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  normalizePath,
  robotsTxt,
  seoHeadTags,
  sitemapXml
} from "../../../scripts/site-seo/plugin.mjs";
import {
  findUnresolvedTokens,
  renderDriftRows,
  renderDriftSummary,
  resolveContentTokens
} from "./scripts/versions.mjs";
import { renderDocRows } from "./scripts/docs-index.mjs";

const INCLUDE = /<!--\s*include:\s*([\w./-]+)\s*-->/g;
const INCLUDE_CODE = /<!--\s*include-code:\s*([\w./-]+)\s*-->/g;
const DOCS_ROWS = /[ \t]*<!--\s*docs-rows:\s*([a-z0-9-]+)\s*-->/g;
const MAX_DEPTH = 4;

const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function readPartial(partialsDir, name) {
  const file = join(partialsDir, name);
  try {
    return readFileSync(file, "utf8");
  } catch {
    throw new Error(`kiwiengine-site: missing partial ${name} (${file})`);
  }
}

/** Add aria-current to every primary-nav link for the current route. */
function markCurrent(html, routePath) {
  const active = normalizePath(routePath);
  if (!active || active === "/404.html") {
    return html;
  }
  const pattern = new RegExp(`<a href="${escapeRegExp(active)}"`, "g");
  return html.replace(pattern, `<a href="${active}" aria-current="page"`);
}

function expand(html, partialsDir, routePath, depth = 0) {
  if (depth > MAX_DEPTH) {
    throw new Error("kiwiengine-site: partial include depth exceeded");
  }

  // Source listings first: the escaped text must not be re-scanned for includes.
  const withCode = html.replace(INCLUDE_CODE, (_match, name) =>
    escapeHtml(readPartial(partialsDir, name).trim())
  );

  return withCode.replace(INCLUDE, (_match, name) => {
    let partial = readPartial(partialsDir, name);
    // Every root has its own nav partial; all of them are `nav-*.html`.
    if (name.startsWith("nav")) {
      partial = markCurrent(partial, routePath);
    }
    return expand(partial, partialsDir, routePath, depth + 1);
  });
}

function pageMeta(html, fallbackTitle) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? fallbackTitle;
  const description = html
    .match(/name="description"\s+content="([^"]*)"/)?.[1]
    ?.trim();
  const noindex = /name="robots"[^>]*content="[^"]*noindex/i.test(html);
  return { title, description, noindex };
}

/**
 * One instance per root. `site` is `{ name, origin }` for that root; `routes`
 * are the root's own built paths, used only for its sitemap.
 */
export function kiwiengineSite({ partials, site, routes, sections = {} }) {
  const origin = String(site.origin).replace(/\/+$/, "");
  const partialsDir = partials;

  return {
    name: "kiwiengine-site",

    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const routePath = normalizePath(ctx.path ?? "/");
        // A library route is part of the Stack section even though it is not a
        // primary-nav item itself.
        const activePath = sections[routePath] ?? routePath;
        let out = expand(html, partialsDir, activePath);

        // Generated content, so the page and the sources cannot disagree.
        out = out
          .replace(/<!--\s*drift-rows\s*-->/g, renderDriftRows())
          .replace(/<!--\s*drift-summary\s*-->/g, renderDriftSummary());
        out = out.replace(DOCS_ROWS, (_match, id) => renderDocRows(id));
        out = resolveContentTokens(out);

        const orphan = findUnresolvedTokens(out);
        if (orphan.length > 0) {
          throw new Error(`kiwiengine-site: unresolved content token(s) ${orphan.join(", ")}`);
        }
        const orphanRows = [...out.matchAll(/<!--\s*docs-rows:\s*[\w-]+\s*-->/g)].map(
          (match) => match[0]
        );
        if (orphanRows.length > 0) {
          throw new Error(`kiwiengine-site: unexpanded docs register row(s) ${orphanRows.join(", ")}`);
        }

        const { title, description, noindex } = pageMeta(out, site.name);

        // Pages opt out of indexing with a robots noindex meta tag.
        if (noindex) {
          return out;
        }

        const tags = seoHeadTags({
          origin,
          path: routePath,
          siteName: site.name,
          title,
          description,
          ogImage: "/og.png"
        });

        // `seoHeadTags` already carries the favicon link; do not add a second one.
        return out.replace("</head>", `  ${tags}\n  </head>`);
      }
    },

    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: sitemapXml(origin, routes)
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt(origin)
      });
    }
  };
}
