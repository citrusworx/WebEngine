/*
  Site plumbing for the CitrusWorx multi-page site.

  Three jobs, all of them things Vite does not do for an MPA:

    1. expand `<!-- include: partials/x.html -->` markers so the nav and footer
       exist once. Recursive to a bounded depth; a missing partial fails the
       build rather than shipping an empty region.
    2. add per-page canonical / Open Graph / Twitter tags. The page owns its
       <title> and description; this derives the absolute URLs.
    3. emit sitemap.xml and robots.txt from the route table.

  This is not a page framework: no components, no props, no client hydration.
  It reuses the shared SEO helpers in scripts/site-seo instead of duplicating
  them, and it does not read docs/status.json (which is stale).
*/

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEntries, renderIndex } from "./scripts/journal.mjs";
import {
  normalizePath,
  robotsTxt,
  seoHeadTags,
  sitemapXml
} from "../../../scripts/site-seo/plugin.mjs";

const INCLUDE = /<!--\s*include:\s*([\w./-]+)\s*-->/g;
const INCLUDE_CODE = /<!--\s*include-code:\s*([\w./-]+)\s*-->/g;
const MAX_DEPTH = 4;

const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

function readPartial(partialsDir, name) {
  const file = join(partialsDir, name);
  try {
    return readFileSync(file, "utf8");
  } catch {
    throw new Error(`citrusworx-site: missing partial ${name} (${file})`);
  }
}

function expand(html, partialsDir, depth = 0) {
  if (depth > MAX_DEPTH) {
    throw new Error("citrusworx-site: partial include depth exceeded");
  }

  // Source listings first: the escaped text must not be re-scanned for includes.
  const withCode = html.replace(INCLUDE_CODE, (_match, name) =>
    escapeHtml(readPartial(partialsDir, name).trim())
  );

  return withCode.replace(INCLUDE, (_match, name) =>
    expand(readPartial(partialsDir, name), partialsDir, depth + 1)
  );
}

function pageMeta(html, fallbackTitle) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? fallbackTitle;
  const description = html
    .match(/name="description"\s+content="([^"]*)"/)?.[1]
    ?.trim();
  const noindex = /name="robots"[^>]*content="[^"]*noindex/i.test(html);
  return { title, description, noindex };
}

export function citrusworxSite({ roots, site, routes }) {
  const origin = (process.env.SITE_URL?.trim() || site.origin).replace(/\/+$/, "");
  const partialsDir = join(roots.root, "partials");

  return {
    name: "citrusworx-site",

    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        let out = expand(html, partialsDir);

        // The journal index lists entries from content/journal/*.md. The markers
        // exist only in journal/index.html; with no entries the honest empty
        // state stays, and with entries it is replaced by the list.
        if (out.includes("<!-- journal-list -->")) {
          const entries = loadEntries(join(roots.root, "..", "content", "journal"));
          out = entries.length
            ? out
                .replace(/<!-- journal-empty -->[\s\S]*?<!-- \/journal-empty -->\s*/, "")
                .replace("<!-- journal-list -->", renderIndex(entries))
            : out.replace("<!-- journal-list -->", "");
        }
        const { title, description, noindex } = pageMeta(out, site.name);

        // Pages opt out of indexing with a robots noindex meta tag.
        if (noindex) {
          return out;
        }

        const tags = seoHeadTags({
          origin,
          path: normalizePath(ctx.path ?? "/"),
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
