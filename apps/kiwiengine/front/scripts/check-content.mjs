/*
  Host-aware content, version and link check for the three KiwiEngine roots.

  Runs after all three builds and verifies, across every page in every root:

    1. each root has an `index.html`, and every built HTML file in a root belongs
       to that root's route table (no stray pages, no route in two roots)
    2. metadata: title and description match the route table, one h1 per page, no
       duplicate ids
    3. canonical and `og:url` use the root's own absolute origin
    4. every root's `sitemap.xml` lists only that root's routes, and its
       `robots.txt` points at its own sitemap
    5. every internal link and fragment resolves inside the page's own root
    6. a link to another KiwiEngine host is an absolute https URL and resolves to
       a real route in that host's root — a relative link can never cross roots
    7. the web root contains no documentation route, link or nav item: no path
       under `/docs`, no `web.kiwiengine.org/docs`, nothing
    8. the manifest guard: every register entry resolves to a readable workspace
       `package.json` with a matching `name`; versions are read from those
       manifests by `scripts/versions.mjs`
    9. the maturity vocabulary is the fixed editorial set, and the web homepage
       carries every core, supporting and linked-out entry with its name, role,
       version, maturity, package id, source and route
   10. the rendered navigation and footer match each root's route-table exports
   11. no placeholder copy, forbidden unverified names, forbidden claims, or
       pre-kernel engine claims, and "Early scaffold" carries its agreed
       definition wherever it appears
   12. native. and sys. stay inside a `data-publication="planned"` region and
       carry visible Proposed / Future words; the umbrella states the live family
   13. the `/status/` drift table is generated from `docs/status.json` and each
       workspace manifest
   14. every built web route is a register entry or a documented static
       exception, and every register entry with a built route has a page
   15. every library page carries its own package, version and maturity label;
       the stack catalog carries every package's role, version, maturity,
       repository, documentation and site
   16. the documentation index carries every row in the docs register, linked to
       its canonical repository location
   17. no built page links to a host in the explicit unresolvable blocklist
   18. no build-time content token or unexpanded docs row survives into a page
   19. the umbrella carries no library version and no engine-lifecycle copy
   20. brand follows the host: every `web` page title ends `— WebEngine` (the
       homepage is its configured `WebEngine — five libraries, one engine.`),
       its nav brand reads WebEngine, and it never names KiwiEngine in
       `<title>`, `og:site_name` or the nav brand; on the web root no
       `[eyebrow]` label and no catalogue caption names KiwiEngine either,
       though prose such as the footer's parent mention may; the umbrella
       keeps KiwiEngine titles and brand

  Usage: node scripts/check-content.mjs
*/

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ENGINE, GITHUB, STACK } from "../src/content/stack.mjs";
import { DOC_SECTIONS } from "../src/content/docs.mjs";
import { HOST_TO_ROOT, ROOTS, SITES } from "../src/site.config.mjs";
import { docHref } from "./docs-index.mjs";
import {
  computeDrift,
  findUnresolvedTokens,
  readManifest,
  VERSIONS,
  version
} from "./versions.mjs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(appRoot, "dist");

const problems = [];
const fail = (message) => problems.push(message);

/**
 * The editorial maturity set. A new label must be added here deliberately;
 * the register cannot quietly introduce vocabulary the site has not agreed on.
 */
const MATURITY = new Set([
  "Stable",
  "Stable core",
  "Emerging",
  "Alpha",
  "Active development",
  "Early scaffold",
  "Early implementation"
]);

/**
 * Built routes that are not library register entries, per root. Each is
 * hand-authored; the eight web library routes are generated from
 * `STACK[].detail`. Adding a new hand-written route without naming it here
 * fails the check.
 */
const STATIC_EXCEPTIONS = {
  umbrella: new Map([["/", "umbrella landing page"]]),
  docs: new Map([["/", "documentation index"]]),
  web: new Map([
    ["/", "homepage"],
    ["/stack/", "stack catalog"],
    ["/architecture/", "architecture"],
    ["/status/", "status"],
    ["/getting-started/", "getting started"]
  ])
};

/** Names that may appear only inside a planned publication region. */
const PROPOSED_ONLY = ["native.kiwiengine.org", "sys.kiwiengine.org"];

/**
 * Hosts the public zone does not resolve. Linking to one is a dead link.
 * `web.`, `docs.`, `www.` and the apex are live and are deliberately not here.
 * These names may still appear as text with a "planned" qualifier.
 */
const UNRESOLVABLE_HOSTS = new Set([
  "kiwipress.citrusworx.com",
  "juice.kiwiengine.org",
  "sigjs.kiwiengine.org",
  "seltzer.kiwiengine.org",
  "nectarine.kiwiengine.org",
  "grapevine.kiwiengine.org",
  "native.kiwiengine.org",
  "sys.kiwiengine.org"
]);

/** The detail fields every generated library page depends on. */
const DETAIL_FIELDS = [
  "title",
  "description",
  "summary",
  "does",
  "doesNot",
  "dependencies",
  "maturityNote",
  "docs"
];

/** Absolute origin per root, resolved once. */
const ORIGIN = Object.fromEntries(ROOTS.map((root) => [root, SITES[root].origin]));

/** `dist/<root>` for each root, derived from the route table's own outDir. */
const rootDir = Object.fromEntries(
  ROOTS.map((root) => [root, path.join(distDir, path.basename(SITES[root].outDir))])
);

const fileFor = (root, routePath) =>
  routePath === "/"
    ? path.join(rootDir[root], "index.html")
    : /\.[a-z0-9]+$/i.test(routePath)
      ? path.join(rootDir[root], routePath.replace(/^\/+/, ""))
      : path.join(rootDir[root], routePath.replace(/^\/|\/$/g, ""), "index.html");

const readPage = (root, routePath) => {
  const file = fileFor(root, routePath);
  if (!existsSync(file)) {
    return null;
  }
  return readFileSync(file, "utf8");
};

const textOf = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

/** Every `data-publication` region in a page, as source spans. */
const regionSpans = (html, name) => {
  const marker = `data-publication="${name}"`;
  const out = [];
  let from = 0;
  for (;;) {
    const open = html.indexOf(marker, from);
    if (open === -1) return out;
    const start = html.lastIndexOf("<section", open);
    const end = html.indexOf("</section>", open);
    if (end === -1) return out;
    out.push({ start, end });
    from = end;
  }
};

/** Every `data-publication` region in a page, as HTML. */
const regionsOf = (html, name) =>
  regionSpans(html, name).map(({ start, end }) => html.slice(start, end));

/** A text window around a name, for row-level classification checks. */
const textAround = (html, name, radius = 600) => {
  const at = html.indexOf(name);
  if (at === -1) return "";
  return textOf(html.slice(Math.max(0, at - radius), at + name.length + radius));
};

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Route paths that are declared for a root, built or not. */
const declared = (root) => SITES[root].pages.map((page) => page.path);
const builtRoutes = (root) =>
  SITES[root].pages.filter((page) => page.built).map((page) => page.path);

// ---------------------------------------------------------------------------
// 3. Manifest guard. This runs before the page checks so its output is always
// printed, even when the rest of the check fails.
//
// `manifest.version === entry.version` would be a comparison of the manifest
// with a value derived from the same manifest, so it would prove nothing. What
// still matters is that every entry points at a readable manifest with the
// expected package name.
// ---------------------------------------------------------------------------
const guardRows = [];

function checkManifest(entry, label) {
  let manifest;
  try {
    manifest = readManifest(entry.repo);
  } catch (error) {
    fail(`version guard: ${label} ${entry.id}: ${error.message}`);
    guardRows.push({ label, entry, manifest: null });
    return;
  }

  if (manifest.name !== entry.package) {
    fail(
      `version guard: ${entry.id} package ${entry.package} != ${entry.repo}/package.json name ${manifest.name}`
    );
  }

  if (!MATURITY.has(entry.maturity)) {
    fail(
      `maturity: ${entry.id} uses "${entry.maturity}", outside the fixed vocabulary`
    );
  }

  guardRows.push({ label, entry, manifest });
}

checkManifest(ENGINE, "engine");
for (const entry of STACK) {
  checkManifest(entry, entry.tier ?? "library");
}

const guardFailed = problems.some((problem) => problem.startsWith("version guard:"));
console.log(
  `Manifest guard: ${guardRows.length} manifests checked against the register` +
    (guardFailed ? " (FAILED)" : " (passed)")
);
for (const { label, entry, manifest } of guardRows) {
  const status = manifest && manifest.name === entry.package ? "ok  " : "FAIL";
  const resolvedVersion = VERSIONS[entry.id] ?? manifest?.version ?? "?";
  console.log(
    `  ${status} ${label.padEnd(10)} ${entry.package.padEnd(28)} ${resolvedVersion.padEnd(8)} ${entry.repo}/package.json`
  );
}

// 14a. Every register entry with a route carries the copy the renderer needs.
for (const entry of STACK) {
  if (!entry.path) continue;
  for (const field of DETAIL_FIELDS) {
    if (!entry.detail?.[field]) {
      fail(`register: ${entry.id} is missing detail.${field}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Load every declared page for every root.
// ---------------------------------------------------------------------------
/** key: `${root}${routePath}` -> html */
const pages = new Map();
const pageRoot = (key) => ROOTS.find((root) => key.startsWith(`${root}:`));
const pageRoutes = (root) =>
  [...pages.keys()]
    .filter((key) => key.startsWith(`${root}:`))
    .map((key) => key.slice(root.length + 1));

for (const root of ROOTS) {
  if (!existsSync(rootDir[root])) {
    fail(`root ${root}: ${rootDir[root]} does not exist (build it first)`);
    continue;
  }
  if (!existsSync(path.join(rootDir[root], "index.html"))) {
    fail(`root ${root}: no index.html in ${rootDir[root]}`);
  }
  for (const page of SITES[root].pages) {
    const key = `${root}:${page.path}`;
    const html = readPage(root, page.path);
    if (html) {
      pages.set(key, html);
    } else if (page.built) {
      fail(`root ${root}: missing built page ${page.path}`);
    }
  }
}

// 1. Every built HTML file belongs to a route in its own root, and no route is
// declared twice inside a root.
for (const root of ROOTS) {
  const seen = new Set();
  for (const routePath of declared(root)) {
    if (seen.has(routePath)) {
      fail(`root ${root}: route ${routePath} is declared twice`);
    }
    seen.add(routePath);
  }

  const walk = (dir, out = []) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, out);
      } else if (entry.name.endsWith(".html")) {
        out.push(full);
      }
    }
    return out;
  };

  if (!existsSync(rootDir[root])) continue;
  for (const file of walk(rootDir[root])) {
    const relative = path.relative(rootDir[root], file).split(path.sep).join("/");
    const route =
      relative === "index.html" ? "/" : `/${relative.replace(/\/index\.html$/, "/")}`;
    if (!declared(root).includes(route)) {
      fail(`root ${root}: built file ${relative} has no route-table entry`);
    }
  }

}

// 2. Metadata, one h1 and no duplicate ids, per root.
for (const [key, html] of pages) {
  const root = pageRoot(key);
  const routePath = key.slice(root.length + 1);
  const config = SITES[root].pages.find((page) => page.path === routePath);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
  const description = html.match(/name="description"\s+content="([^"]*)"/)?.[1]?.trim();
  const noindex = /name="robots"[^>]*noindex/i.test(html);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const ogUrl = html.match(/<meta property="og:url" content="([^"]*)"/)?.[1];
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const where = `${root}:${routePath}`;

  if (!title) fail(`${where}: no title`);
  if (config && title !== config.title) fail(`${where}: title drifts from site.config.mjs`);
  if (!description) fail(`${where}: no meta description`);
  if (description && config && description !== config.description) {
    fail(`${where}: meta description drifts from site.config.mjs`);
  }
  if (h1 !== 1) fail(`${where}: ${h1} h1 elements`);

  const expectedUrl = `${ORIGIN[root]}${routePath}`;
  if (!noindex) {
    if (!canonical) {
      fail(`${where}: no canonical link`);
    } else if (canonical !== expectedUrl) {
      fail(`${where}: canonical ${canonical} is not ${expectedUrl}`);
    }
    if (!ogUrl) {
      fail(`${where}: no og:url`);
    } else if (ogUrl !== expectedUrl) {
      fail(`${where}: og:url ${ogUrl} is not ${expectedUrl}`);
    }
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length > 0) {
    fail(`${where}: duplicate ids ${[...new Set(duplicates)].join(", ")}`);
  }
}

// ---------------------------------------------------------------------------
// 20. Brand guard. The three hosts split by brand: `web.` is the WebEngine
// site and the apex `kiwiengine.org` is the KiwiEngine umbrella. A copied nav
// partial or a retitled page used to flip the web root back to the umbrella
// brand while every other check still passed, so brand is asserted here.
// ---------------------------------------------------------------------------
const BRAND = {
  web: { name: "WebEngine", titleSuffix: "— WebEngine" },
  umbrella: { name: "KiwiEngine" }
};

/**
 * The homepage is the one web title that does not end in `— WebEngine`: it is
 * `WebEngine — five libraries, one engine.` by editorial decision. The guard
 * accepts exactly that string, not any title that starts with the brand.
 */
const WEB_HOME_TITLE = SITES.web.pages.find((page) => page.path === "/")?.title;

/** Every `nav-brand` anchor's visible text, in document order. */
const navBrands = (html) =>
  [...html.matchAll(/<a\b[^>]*\bnav-brand\b[^>]*>([\s\S]*?)<\/a>/gi)].map((match) =>
    textOf(match[1]).trim()
  );

/**
 * Every `[eyebrow]` label and every `<caption>`, as `{ kind, text }`.
 *
 * How this distinguishes a label from a legitimate mention: an eyebrow or a
 * table caption is the site labelling its own page or its own catalogue
 * ("Site / descriptor"), so on the web root the label may not carry the
 * umbrella's name at all — the homepage hero eyebrow and the stack catalog
 * caption are the two positions that regressed before. Prose is deliberately
 * not scanned, because a sentence may name KiwiEngine as the parent and still
 * be correct: the footer line "WebEngine is the web family of KiwiEngine, and
 * KiwiEngine is the umbrella …" is a relationship statement, not a label.
 * The rule is positional, so it catches a retitled hero or caption anywhere on
 * the web root without failing the footer sentence.
 */
const LABEL_ATTRIBUTE = /<([a-z][a-z0-9]*)\b[^>]*?(?<![\w-])eyebrow(?![\w-])[^>]*>([\s\S]*?)<\/\1\s*>/gi;
const LABEL_CAPTION = /<caption\b[^>]*>([\s\S]*?)<\/caption\s*>/gi;

const siteLabels = (html) => {
  const labels = [];
  for (const match of html.matchAll(LABEL_ATTRIBUTE)) {
    labels.push({ kind: "eyebrow", text: textOf(match[2]).trim() });
  }
  for (const match of html.matchAll(LABEL_CAPTION)) {
    labels.push({ kind: "catalogue caption", text: textOf(match[1]).trim() });
  }
  return labels;
};

for (const [key, html] of pages) {
  const root = pageRoot(key);
  if (root !== "web" && root !== "umbrella") continue;
  const routePath = key.slice(root.length + 1);
  const where = `${root}:${routePath}`;
  const file = path.relative(appRoot, fileFor(root, routePath));
  const brand = BRAND[root];
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim() ?? "";

  if (root === "web") {
    // The web root must never present itself as the umbrella.
    if (/\bKiwiEngine\b/.test(title)) {
      fail(`brand (${where}): <title> names the umbrella instead of the site: "${title}" (${file})`);
    }
    if (!title.endsWith(BRAND.web.titleSuffix) && !(routePath === "/" && title === WEB_HOME_TITLE)) {
      fail(
        `brand (${where}): <title> "${title}" does not end with "${BRAND.web.titleSuffix}" (${file})`
      );
    }

    const ogSiteName = html
      .match(/<meta property="og:site_name" content="([^"]*)"/)?.[1]
      ?.trim();
    if (ogSiteName !== undefined && ogSiteName !== BRAND.web.name) {
      fail(
        `brand (${where}): og:site_name "${ogSiteName}" is not "${BRAND.web.name}" (${file})`
      );
    }

    // Labels name the site they belong to: no eyebrow and no catalogue caption
    // may present KiwiEngine as this site (see `siteLabels` for the rule).
    for (const { kind, text } of siteLabels(html)) {
      if (/\bKiwiEngine\b/.test(text)) {
        fail(
          `brand (${where}): ${kind} "${text}" names the umbrella instead of the site (${file})`
        );
      }
    }
  } else {
    // The umbrella keeps its own brand; it must not drift to the web family.
    if (!/\bKiwiEngine\b/.test(title)) {
      fail(`brand (${where}): <title> "${title}" no longer names KiwiEngine (${file})`);
    }
    if (/\bWebEngine\b/.test(title)) {
      fail(`brand (${where}): <title> "${title}" claims the web family's name (${file})`);
    }
  }

  const brands = navBrands(html);
  if (brands.length === 0) {
    fail(`brand (${where}): no nav-brand anchor found (${file})`);
  }
  for (const text of brands) {
    if (text !== brand.name) {
      fail(
        `brand (${where}): nav brand text "${text}" is not "${brand.name}" (${file})`
      );
    }
  }
}

// 14b. Every built route is a register entry or a documented static exception,
// and every static exception is actually built.
const libraryEntries = STACK.filter((entry) => entry.path && entry.detail);
for (const root of ROOTS) {
  for (const page of SITES[root].pages.filter((entry) => entry.built)) {
    if (STATIC_EXCEPTIONS[root].has(page.path)) continue;
    if (root === "web" && libraryEntries.some((entry) => entry.path === page.path)) {
      continue;
    }
    fail(`root ${root}: built route ${page.path} has no register entry or static exception`);
  }
  for (const [routePath, label] of STATIC_EXCEPTIONS[root]) {
    const page = SITES[root].pages.find((candidate) => candidate.path === routePath);
    if (!page?.built) {
      fail(`root ${root}: static exception ${routePath} (${label}) is not a built route`);
    }
  }
}

// 14c. Every library route is built on the web root.
for (const entry of libraryEntries) {
  const page = SITES.web.pages.find((candidate) => candidate.path === entry.path);
  if (!page) {
    fail(`route: ${entry.id} has path ${entry.path} but no web route-table entry`);
  } else if (!page.built) {
    fail(`route: ${entry.id} path ${entry.path} is not built`);
  }
}

// 14d. Every library page carries its generated marker.
for (const entry of libraryEntries) {
  const html = pages.get(`web:${entry.path}`);
  if (!html) continue;
  const marker = `<!-- generated-page: library ${entry.path} -->`;
  if (!html.includes(marker)) {
    fail(`${entry.path}: missing generated-page marker`);
  }
}

// 15. Every library page carries its own package, version and maturity label.
for (const entry of libraryEntries) {
  const html = pages.get(`web:${entry.path}`);
  if (!html) continue;
  if (!html.includes(entry.package)) {
    fail(`${entry.path}: package ${entry.package} is missing`);
  }
  const entryVersion = version(entry.id);
  if (!html.includes(entryVersion)) {
    fail(`${entry.path}: version ${entryVersion} is missing`);
  }
  if (!html.includes(entry.maturity)) {
    fail(`${entry.path}: maturity "${entry.maturity}" is missing`);
  }
  if (!html.includes(entry.detail.docs)) {
    fail(`${entry.path}: documentation path ${entry.detail.docs} is missing`);
  }
}

// 9. The web homepage carries every register entry, and the engine itself.
const homeHtml = pages.get("web:/") ?? "";
if (!homeHtml) {
  fail("web: home page missing");
} else {
  for (const entry of STACK) {
    if (!homeHtml.includes(entry.name)) fail(`stack: ${entry.id} name is missing`);
    const entryVersion = version(entry.id);
    if (!homeHtml.includes(entryVersion)) {
      fail(`stack: ${entry.id} version ${entryVersion} is missing`);
    }
    if (!homeHtml.includes(entry.package)) fail(`stack: ${entry.id} package ${entry.package} is missing`);
    if (!homeHtml.includes(entry.role)) fail(`stack: ${entry.id} role is missing`);
    if (!homeHtml.includes(entry.maturity)) {
      fail(`stack: ${entry.id} maturity "${entry.maturity}" is missing`);
    }
    if (entry.linkedOut) {
      if (!entry.external) fail(`stack: ${entry.id} is linked out without an external location`);
      if (entry.external && !homeHtml.includes(entry.external)) {
        fail(`stack: ${entry.id} external location is not rendered`);
      }
    } else {
      if (entry.path && !homeHtml.includes(entry.path)) {
        fail(`stack: ${entry.id} route ${entry.path} is missing`);
      }
      if (entry.repo && !homeHtml.includes(GITHUB.tree(entry.repo))) {
        fail(`stack: ${entry.id} source link ${GITHUB.tree(entry.repo)} is missing`);
      }
    }
  }

  if (!homeHtml.includes(version(ENGINE.id))) {
    fail(`engine: version ${version(ENGINE.id)} is missing`);
  }
  if (!homeHtml.includes(ENGINE.maturity)) {
    fail(`engine: maturity "${ENGINE.maturity}" is missing`);
  }
  if (!homeHtml.includes(GITHUB.file(ENGINE.docs))) {
    fail(`engine: docs link ${GITHUB.file(ENGINE.docs)} is missing`);
  }
}

// 15b. The stack catalog carries every package's facts.
const stackHtml = pages.get("web:/stack/") ?? "";
if (!stackHtml) {
  fail("stack page missing");
} else {
  for (const entry of [ENGINE, ...STACK]) {
    if (!stackHtml.includes(entry.name)) fail(`stack page: ${entry.id} name is missing`);
    const entryVersion = version(entry.id);
    if (!stackHtml.includes(entryVersion)) {
      fail(`stack page: ${entry.id} version ${entryVersion} is missing`);
    }
    if (!stackHtml.includes(entry.maturity)) {
      fail(`stack page: ${entry.id} maturity "${entry.maturity}" is missing`);
    }
    if (!stackHtml.includes(entry.role)) fail(`stack page: ${entry.id} role is missing`);
    if (!stackHtml.includes(entry.repo)) fail(`stack page: ${entry.id} repo ${entry.repo} is missing`);
    const docs = entry.detail?.docs ?? entry.docs;
    if (docs && !stackHtml.includes(docs)) {
      fail(`stack page: ${entry.id} docs ${docs} is missing`);
    }
    if (entry.package && !stackHtml.includes(entry.package)) {
      fail(`stack page: ${entry.id} package ${entry.package} is missing`);
    }
  }
}

// 13. The status drift table is generated from docs/status.json and the
// manifests. This is a structural assertion on the built output: the row set
// and both version cells must match the computed drift exactly.
const statusHtml = pages.get("web:/status/") ?? "";
if (!statusHtml) {
  fail("status page missing");
} else {
  let drift;
  try {
    drift = computeDrift();
  } catch (error) {
    fail(`drift table: ${error.message}`);
  }

  if (drift) {
    const expected = new Map(
      drift.rows.map((row) => [
        row.name,
        { status: row.statusVersion, manifest: row.manifestVersion }
      ])
    );

    const table = statusHtml.match(/<table[^>]*id="drift-table"[\s\S]*?<\/table>/i)?.[0];
    if (!table) {
      fail('drift table: id="drift-table" is missing');
    } else {
      if (table.includes("drift-rows")) {
        fail("drift table: the build left the <!-- drift-rows --> marker unexpanded");
      }
      const actual = new Map();
      const rows = table.matchAll(
        /<tr>\s*<th scope="row">([\s\S]*?)<\/th>\s*<td><code>([^<]*)<\/code><\/td>\s*<td><code>([^<]*)<\/code><\/td>\s*<\/tr>/gi
      );
      for (const row of rows) {
        actual.set(textOf(row[1]).trim(), {
          status: row[2].trim(),
          manifest: row[3].trim()
        });
      }

      for (const [name, want] of expected) {
        const got = actual.get(name);
        if (!got) {
          fail(
            `drift table: ${name} is missing (docs/status.json ${want.status} vs manifest ${want.manifest})`
          );
          continue;
        }
        if (got.status !== want.status || got.manifest !== want.manifest) {
          fail(
            `drift table: ${name} shows ${got.status} / ${got.manifest}, but the sources are ${want.status} / ${want.manifest}`
          );
        }
      }
      for (const [name, got] of actual) {
        if (!expected.has(name)) {
          fail(`drift table: ${name} is extra (page shows ${got.status} / ${got.manifest})`);
        }
      }
    }
  }
}

// 10. The navigation and footer contract matches each root's exports. Every page
// except the error document must name its current nav item; library pages mark
// Stack; each root's index marks its brand link.
for (const [key, html] of pages) {
  const root = pageRoot(key);
  const routePath = key.slice(root.length + 1);
  if (routePath === "/404.html") continue;
  if (!/aria-current="page"/.test(html)) {
    fail(`${root}:${routePath}: no aria-current="page" nav item`);
  }
}

for (const root of ROOTS) {
  const indexHtml = pages.get(`${root}:/`) ?? "";
  if (!indexHtml) continue;
  for (const item of SITES[root].nav) {
    if (!indexHtml.includes(`href="${item.href}"`)) {
      fail(`nav (${root}): "${item.label}" (${item.href}) is not rendered`);
    }
  }
  for (const group of SITES[root].footer) {
    for (const link of group.links) {
      if (!indexHtml.includes(`href="${link.href}"`)) {
        fail(`footer (${root}): "${link.label}" (${link.href}) is not rendered`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 5 + 6. Internal links resolve inside the page's own root; a cross-root link
// is only legal as an absolute https URL that resolves to a real route on that
// host.
// ---------------------------------------------------------------------------
const linkCount = new Set();

const targetFile = (root, from, href) => {
  if (href.startsWith("#")) {
    return { file: fileFor(root, from), fragment: href.slice(1) };
  }
  const [rawPath, fragment = ""] = href.split("#");
  if (rawPath === "") {
    return { file: fileFor(root, from), fragment };
  }
  const clean = rawPath.replace(/\/+$/, "");
  const file =
    clean === ""
      ? path.join(rootDir[root], "index.html")
      : /\.[a-z0-9]+$/i.test(clean)
        ? path.join(rootDir[root], clean)
        : path.join(rootDir[root], clean, "index.html");
  return { file, fragment };
};

for (const [key, html] of pages) {
  const root = pageRoot(key);
  const routePath = key.slice(root.length + 1);

  for (const match of html.matchAll(/href="([^"]*)"/g)) {
    const href = match[1];
    // 7. The web root must never carry a documentation path.
    if (root === "web" && /^\/docs(?:[/?#]|$)/.test(href)) {
      fail(`${root}:${routePath}: documentation path ${href} must live on docs.`);
      continue;
    }

    if (/^(https?:|mailto:|tel:|data:)/i.test(href)) {
      if (!/^https?:/i.test(href)) continue;
      let url;
      try {
        url = new URL(href);
      } catch {
        fail(`${root}:${routePath}: malformed absolute URL ${href}`);
        continue;
      }
      const host = url.hostname;
      if (UNRESOLVABLE_HOSTS.has(host)) {
        fail(`${root}:${routePath}: links to unresolvable host ${host} (${href})`);
        continue;
      }
      const targetRoot = HOST_TO_ROOT[host];
      if (!targetRoot) continue; // a third-party host; not this site's business
      linkCount.add(href);
      if (url.protocol !== "https:") {
        fail(`${root}:${routePath}: ${href} must use https`);
        continue;
      }
      const targetPath = url.pathname === "/index.html" ? "/" : url.pathname;
      if (!declared(targetRoot).includes(targetPath)) {
        fail(
          `${root}:${routePath}: ${href} does not resolve to a route on ${targetRoot} (${targetPath})`
        );
        continue;
      }
      const targetFile = fileFor(targetRoot, targetPath);
      if (!existsSync(targetFile)) {
        fail(`${root}:${routePath}: ${href} points at an unbuilt route on ${targetRoot}`);
        continue;
      }
      if (url.hash) {
        const fragment = url.hash.slice(1);
        const target = readFileSync(targetFile, "utf8");
        if (!new RegExp(`\\sid="${escape(fragment)}"`).test(target)) {
          fail(
            `${root}:${routePath}: ${href} has no id "${fragment}" on ${targetRoot}${targetPath}`
          );
        }
      }
      continue;
    }

    linkCount.add(href);
    const { file, fragment } = targetFile(root, routePath, href);
    if (!existsSync(file)) {
      fail(`broken internal link: ${href} (from ${root}:${routePath})`);
      continue;
    }
    if (fragment && file.endsWith(".html")) {
      const target = readFileSync(file, "utf8");
      if (!new RegExp(`\\sid="${escape(fragment)}"`).test(target)) {
        fail(`broken fragment: ${href} (from ${root}:${routePath}, no id "${fragment}")`);
      }
    }
  }
}

// 7b. The web root must not build a documentation directory at all.
if (existsSync(path.join(rootDir.web, "docs"))) {
  fail("web: dist/web/docs exists; documentation belongs to the docs root");
}
// 7c. No stale single-root build may sit at the top of dist.
if (existsSync(path.join(distDir, "index.html"))) {
  fail("dist/index.html exists: the build still writes a single-root site");
}

// 16. The documentation index carries every register row, linked to its
// canonical repository location.
const docsHtml = pages.get("docs:/") ?? "";
if (!docsHtml) {
  fail("docs: documentation index missing");
} else {
  for (const section of DOC_SECTIONS) {
    if (!docsHtml.includes(`id="${section.id}"`)) {
      fail(`docs: section #${section.id} is missing`);
    }
    for (const entry of section.entries) {
      const href = docHref(entry);
      if (!docsHtml.includes(`href="${href}"`)) {
        fail(`docs: ${entry.name} row is missing its canonical link ${href}`);
      }
      if (!docsHtml.includes(entry.name)) {
        fail(`docs: ${entry.name} row is missing`);
      }
    }
  }
  if (!docsHtml.includes("public")) {
    fail('docs: the index does not say it is public');
  }
}

// 19. The umbrella carries no library version and no engine-lifecycle copy.
const umbrellaHtml = pages.get("umbrella:/") ?? "";
if (!umbrellaHtml) {
  fail("umbrella: landing page missing");
} else {
  const umbrellaText = textOf(umbrellaHtml);
  for (const entry of STACK) {
    const entryVersion = version(entry.id);
    if (umbrellaText.includes(entryVersion)) {
      fail(`umbrella: carries library version ${entryVersion} (${entry.id}); versions belong at web.`);
    }
  }
  if (umbrellaText.includes("Early scaffold")) {
    fail("umbrella: carries the engine maturity label; lifecycle copy belongs at web.");
  }
  for (const match of umbrellaHtml.matchAll(/href="([^"]*)"/g)) {
    const href = match[1];
    // The build's own asset URLs are root-relative by design; a root-relative
    // *route* would claim a page the umbrella does not own.
    if (/^\/(?:assets\/|favicon\.svg|og\.png|sitemap\.xml|robots\.txt)/.test(href)) continue;
    if (href.startsWith("/") && href !== "/" && !href.startsWith("/#")) {
      fail(`umbrella: root-relative link ${href} implies a route the umbrella does not own`);
    }
  }
}

// 12. native. and sys. are labels inside a planned region, with words.
for (const [key, html] of pages) {
  const root = pageRoot(key);
  const routePath = key.slice(root.length + 1);
  const spans = regionSpans(html, "planned");
  for (const name of PROPOSED_ONLY) {
    let from = 0;
    for (;;) {
      const at = html.indexOf(name, from);
      if (at === -1) break;
      if (!spans.some(({ start, end }) => at >= start && at < end)) {
        fail(`${root}:${routePath}: ${name} appears outside data-publication="planned"`);
      }
      from = at + name.length;
    }
  }
}

// 12b. The umbrella's planned region carries both names and both words, and its
// live family links to the WebEngine host with a visible word.
const umbrellaPlanned = textOf(regionsOf(umbrellaHtml, "planned").join(" "));
for (const name of PROPOSED_ONLY) {
  if (!umbrellaPlanned.includes(name)) {
    fail(`umbrella: ${name} is not inside a data-publication="planned" region`);
  }
}
if (!umbrellaPlanned.includes("Proposed")) {
  fail('umbrella: native is not labelled "Proposed" in words');
}
if (!umbrellaPlanned.includes("Future")) {
  fail('umbrella: sys is not labelled "Future" in words');
}
if (!umbrellaHtml.includes('href="https://web.kiwiengine.org/"')) {
  fail("umbrella: the live web family does not link to https://web.kiwiengine.org/");
}
// The live family row, not the hero action, is what has to carry the word.
const familyRowStart = umbrellaHtml.indexOf('id="family-web"');
const familyRowEnd =
  familyRowStart === -1 ? -1 : umbrellaHtml.indexOf("</article>", familyRowStart);
const familyRow =
  familyRowStart === -1 || familyRowEnd === -1
    ? ""
    : umbrellaHtml.slice(familyRowStart, familyRowEnd);
if (!familyRow.includes('href="https://web.kiwiengine.org/"')) {
  fail("umbrella: the web family row does not link to https://web.kiwiengine.org/");
}
if (!textOf(familyRow).includes("Live")) {
  fail('umbrella: the web family row is not labelled "Live"');
}
if (!umbrellaHtml.includes('href="https://docs.kiwiengine.org/"')) {
  fail("umbrella: no link to https://docs.kiwiengine.org/");
}
if (!umbrellaHtml.includes(GITHUB.repository)) {
  fail("umbrella: no link to the repository");
}

// 4. Each root's sitemap lists only that root's routes, and its robots.txt
// points at its own sitemap.
for (const root of ROOTS) {
  const sitemapPath = path.join(rootDir[root], "sitemap.xml");
  if (!existsSync(sitemapPath)) {
    fail(`root ${root}: sitemap.xml missing`);
  } else {
    const sitemap = readFileSync(sitemapPath, "utf8");
    for (const routePath of builtRoutes(root)) {
      if (!sitemap.includes(`${ORIGIN[root]}${routePath}`)) {
        fail(`root ${root}: sitemap is missing built route ${routePath}`);
      }
    }
    for (const other of ROOTS.filter((candidate) => candidate !== root)) {
      if (sitemap.includes(`https://${SITES[other].hosts[0]}`)) {
        fail(`root ${root}: sitemap lists a ${other} host`);
      }
    }
    if (sitemap.includes("/404.html")) {
      fail(`root ${root}: the error document must not be indexed`);
    }
  }

  const robotsPath = path.join(rootDir[root], "robots.txt");
  if (!existsSync(robotsPath)) {
    fail(`root ${root}: robots.txt missing`);
  } else {
    const robots = readFileSync(robotsPath, "utf8");
    if (!robots.includes(`Sitemap: ${ORIGIN[root]}/sitemap.xml`)) {
      fail(`root ${root}: robots.txt does not point at its own sitemap`);
    }
    for (const other of ROOTS.filter((candidate) => candidate !== root)) {
      if (robots.includes(`https://${SITES[other].hosts[0]}`)) {
        fail(`root ${root}: robots.txt points at a ${other} host`);
      }
    }
  }

  // 18b. No docs register row survives unexpanded.
  for (const routePath of pageRoutes(root)) {
    const html = pages.get(`${root}:${routePath}`);
    if (!html) continue;
    for (const token of findUnresolvedTokens(html)) {
      fail(`${root}:${routePath}: unresolved content token ${token}`);
    }
    if (/<!--\s*docs-rows:/.test(html)) {
      fail(`${root}:${routePath}: unexpanded docs register row`);
    }
  }

  // 18c. Every root ships its own social image and favicon.
  for (const asset of ["og.png", "favicon.svg"]) {
    const file = path.join(rootDir[root], asset);
    if (!existsSync(file)) {
      fail(`root ${root}: ${asset} is missing`);
    }
  }
  const favicon = path.join(rootDir[root], "favicon.svg");
  if (existsSync(favicon) && /placeholder/i.test(readFileSync(favicon, "utf8"))) {
    fail(`root ${root}: favicon.svg still says placeholder`);
  }
}

// 11. Placeholders, forbidden names, and forbidden claims.
const PLACEHOLDERS = [/example\.com/i, /changeme/i, /lorem ipsum/i, /\bTODO\b/, /placeholder@/i];
const FORBIDDEN = ["kiwipi", "kiwinano"];
const FORBIDDEN_CLAIMS = [
  /production[- ]ready/i,
  /fully orchestrated/i,
  /\bframework\b/i,
  /just works/i
];
/**
 * Claims that described the pre-kernel package. The local kernel is real at
 * 0.3.3, so these must not return to any built page.
 */
const FORBIDDEN_ENGINE_CLAIMS = [
  /no module registry/i,
  /not a working kernel/i,
  /JSON-only/i,
  /only file under src/i
];
/**
 * The agreed meaning of the engine's maturity label. Any page using the label
 * must also carry this definition, so the label cannot detach from its state.
 */
const EARLY_SCAFFOLD_DEFINITION =
  "Early scaffold: the local kernel runs and is tested; no infrastructure is provisioned, deployed or secured.";

for (const [key, html] of pages) {
  const root = pageRoot(key);
  const routePath = key.slice(root.length + 1);
  const text = textOf(html);
  for (const pattern of PLACEHOLDERS) {
    if (pattern.test(text)) fail(`${root}:${routePath}: placeholder content (${pattern})`);
  }
  for (const name of FORBIDDEN) {
    if (text.includes(name)) fail(`${root}:${routePath}: forbidden unverified name "${name}"`);
  }
  for (const pattern of FORBIDDEN_CLAIMS) {
    if (pattern.test(text)) fail(`${root}:${routePath}: forbidden claim (${pattern})`);
  }
  for (const pattern of FORBIDDEN_ENGINE_CLAIMS) {
    if (pattern.test(text)) fail(`${root}:${routePath}: forbidden pre-kernel claim (${pattern})`);
  }
  if (text.includes("Early scaffold") && !text.includes(EARLY_SCAFFOLD_DEFINITION)) {
    fail(`${root}:${routePath}: "Early scaffold" appears without its agreed definition`);
  }
}

// ---------------------------------------------------------------------------
// Report.
// ---------------------------------------------------------------------------
if (problems.length > 0) {
  console.error("Content check failed:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exitCode = 1;
} else {
  console.log("");
  for (const root of ROOTS) {
    console.log(
      `${root.padEnd(9)} ${ORIGIN[root].padEnd(29)} ${SITES[root].hosts.join(", ")}`
    );
    for (const routePath of pageRoutes(root).sort((a, b) => a.localeCompare(b))) {
      const entry = libraryEntries.find(
        (candidate) => root === "web" && candidate.path === routePath
      );
      const kind = entry ? "generated" : "static   ";
      const facts = entry ? `${version(entry.id).padEnd(8)} ${entry.maturity}` : "";
      console.log(`  ${routePath.padEnd(22)} ${kind} ${facts}`.trimEnd());
    }
  }
  console.log("");
  console.log(
    `Content check passed: ${pages.size} pages across ${ROOTS.length} roots, ${STACK.length} stack entries, ` +
      `${DOC_SECTIONS.reduce((count, section) => count + section.entries.length, 0)} docs rows, ` +
      `${guardRows.length} manifests, ${linkCount.size} absolute links, ${PROPOSED_ONLY.length} proposed-only names confined.`
  );
}
