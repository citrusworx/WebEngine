import { copyFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { findPackage, loadStatus } from "../status.mjs";

const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const escapeXml = escapeHtml;

export function resolveOrigin(packageName) {
  const fromEnv = process.env.SITE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/+$/, "");
  }
  const site = findPackage(loadStatus(), packageName).site;
  if (!site) {
    throw new Error(
      `site-seo: ${packageName} has no site in docs/status.json and SITE_URL is unset`
    );
  }
  return site.replace(/\/+$/, "");
}

export function normalizePath(path) {
  if (!path || path === "/index.html") {
    return "/";
  }
  return path.replace(/\/index\.html$/, "/");
}

/**
 * Head tags shared by every site. Callers pass the already-resolved values so
 * an MPA can derive title/description per page.
 */
export function seoHeadTags({ origin, path, siteName, title, description, ogImage = "/og.png" }) {
  const url = `${origin}${normalizePath(path)}`;
  const image = `${origin}${ogImage}`;
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description ?? "");
  const tags = [
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`
  ];
  if (safeDescription) {
    tags.splice(6, 0, `<meta property="og:description" content="${safeDescription}" />`);
    tags.push(`<meta name="twitter:description" content="${safeDescription}" />`);
  }
  return tags.join("\n    ");
}

export function sitemapXml(origin, routes) {
  const seen = new Set();
  const urls = [];
  for (const route of routes) {
    const path = normalizePath(route);
    if (seen.has(path)) {
      continue;
    }
    seen.add(path);
    urls.push(`  <url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`);
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    ""
  ].join("\n");
}

export function robotsTxt(origin) {
  return ["User-agent: *", "Allow: /", "", `Sitemap: ${origin}/sitemap.xml`, ""].join("\n");
}

export function dedupeRoutes(routes) {
  const seen = new Set();
  const out = [];
  for (const route of routes) {
    const path = normalizePath(route);
    if (seen.has(path)) {
      continue;
    }
    seen.add(path);
    out.push(path);
  }
  return out;
}

/**
 * Vite plugin: absolute head tags per page, sitemap, robots, and an SPA 404
 * copy of the built index.html.
 */
export function seoPlugin({ package: packageName, name, routes, spa = true }) {
  const origin = resolveOrigin(packageName);
  const allRoutes = dedupeRoutes(routes);
  let outDir = "";

  return {
    name: "site-seo",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const path = normalizePath(ctx.path ?? "/");
        const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? name;
        const description = html
          .match(/name="description"\s+content="([^"]*)"/)?.[1]
          ?.trim();
        const tags = seoHeadTags({
          origin,
          path,
          siteName: name,
          title,
          description
        });
        return html.replace("</head>", `  ${tags}\n  </head>`);
      }
    },
    generateBundle(_options, bundle) {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: sitemapXml(origin, allRoutes)
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt(origin)
      });
    },
    closeBundle() {
      if (!spa || !outDir) {
        return;
      }
      const index = join(outDir, "index.html");
      if (existsSync(index)) {
        copyFileSync(index, join(outDir, "404.html"));
      }
    }
  };
}
