/*
  The single renderer for the eight library pages.

  The pages are structurally identical: one h1, a definition-list metadata
  block, prose sections for what the package does and does not do, dependency
  notes, an optional verified snippet, and outbound links. The copy lives in
  the `detail` block of `src/content/stack.mjs`; the route metadata lives in
  `src/site.config.mjs`. This file only assembles strings, so there are no
  components, props, hydration or new dependencies.

  Versions come from `scripts/versions.mjs`, which reads the workspace
  `package.json` at build time. The register has no version field, so generated
  pages cannot disagree with the manifest.

  Every interpolation is escaped, including attribute values and the HTML
  comment that carries a snippet's partial name. The register is edited by
  people, not only by this renderer, so a value is treated as data.

  Each generated page is written beside the hand-written pages as
  `front/<route>/index.html`, because Vite preserves an HTML input's path
  relative to its root. The files are generated output, not source; the
  application ignores them in `.gitignore`.

  A snippet is emitted only when the register names a partial and a source
  document. The partial must already exist under `partials/` and carry its own
  source credit. This renderer never invents a usage example.
*/

import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GITHUB, STACK } from "../src/content/stack.mjs";
import { SITES } from "../src/site.config.mjs";
import { version } from "./versions.mjs";

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * Comments cannot carry the same escaping as text: `--` and `>` would end the
 * comment early. The include-code marker only needs filename characters, so
 * anything else is stripped rather than trusted.
 */
const commentToken = (value) =>
  String(value)
    .replaceAll("--", "- -")
    .replaceAll("<", "")
    .replaceAll(">", "");

/** Attributes are escaped, and only web or root-relative destinations pass. */
const href = (value) => {
  const raw = String(value);
  if (!/^(https?:|\/|#)/i.test(raw)) {
    throw new Error(`render-library-pages: refusing unsafe href "${raw}"`);
  }
  return escape(raw);
};

const definition = (term, value) =>
  `              <div><dt>${escape(term)}</dt><dd>${value}</dd></div>`;

const snippet = (item) => `            <div stack gap="snug">
              <span eyebrow>Verified snippet / ${escape(item.label)}</span>
              <p><small>
                Copied from
                <a href="${href(GITHUB.file(item.source))}"><code>${escape(item.source)}</code></a>.
              </small></p>
              <pre code-block tabindex="0" aria-label="${escape(item.label)}"><code><!-- include-code: ${commentToken(item.partial)} --></code></pre>
            </div>`;

/** The canonical-site cell: a real destination, plus a planned name as text. */
const canonicalSite = (entry) => {
  const detail = entry.detail;
  if (detail.site) {
    return `<a href="${href(detail.site)}">${escape(detail.site)}</a>`;
  }
  if (detail.plannedSite) {
    return `<a href="${href(GITHUB.tree(entry.repo))}"><code>${escape(entry.repo)}</code></a> and <a href="${href(
      GITHUB.npm(entry.npm)
    )}">npm</a>; declared site <span>${escape(detail.plannedSite)}</span> (planned)`;
  }
  return "None separate from this route";
};

export function renderLibraryPage(entry, page) {
  const detail = entry.detail;
  const entryVersion = version(entry.id);
  const snippets = detail.snippets ?? [];
  const snippetsSection = snippets.length
    ? `        <section id="library-snippets" paddingY="roomy" surfaceTone="muted">
          <div container stack gap="comfortable">
            <header section-header align="left">
              <span eyebrow>Verified usage / ${escape(entry.name)}</span>
              <h2>Only code that already exists in the repository.</h2>
              <p lede>
                These snippets are copied from the repository documents named below. No example
                is invented for this page.
              </p>
            </header>
${snippets.map(snippet).join("\n")}
          </div>
        </section>
`
    : "";

  return `<!doctype html>
<html lang="en" theme="kiwiengine">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escape(page.title)}</title>
    <meta name="description" content="${escape(page.description)}" />
    <!-- include: head-common.html -->
    <link rel="stylesheet" href="/src/site.css" />
  </head>
  <body>
    <a href="#content" skip-link>Skip to content</a>

    <div stack>
      <!-- include: nav-web.html -->

      <main id="content" tabindex="-1">
        <!-- generated-page: library ${commentToken(entry.path)} -->
        <section padding-top="roomy" padding-bottom="cozy">
          <div container>
            <header page-header>
              <span eyebrow>Libraries / ${escape(entry.role)}</span>
              <h1>${escape(entry.name)}</h1>
              <p lede>${escape(detail.summary)}</p>
            </header>
          </div>
        </section>

        <section paddingY="roomy">
          <div container stack gap="expansive">
            <div panel="compact" id="library-meta">
              <dl>
${definition("Package", `<code>${escape(entry.package)}</code>`)}
${definition("Version", `<code>${escape(entryVersion)}</code>`)}
${definition("Maturity", escape(entry.maturity))}
${definition("Role", escape(entry.role))}
${definition("Repository", `<a href="${href(GITHUB.tree(entry.repo))}"><code>${escape(entry.repo)}</code></a>`)}
${definition("Documentation", `<a href="${href(GITHUB.file(detail.docs))}"><code>${escape(detail.docs)}</code></a>`)}
${definition("Canonical site", canonicalSite(entry))}
              </dl>
            </div>

            <div grid="2x1" gap="comfortable">
              <article panel="compact" stack gap="cozy" id="library-does">
                <span eyebrow>What it does</span>
                <h2>Capability.</h2>
                <p>${escape(detail.does)}</p>
              </article>
              <article panel="compact" stack gap="cozy" id="library-does-not">
                <span eyebrow>What it does not do</span>
                <h2>Boundary.</h2>
                <p>${escape(detail.doesNot)}</p>
              </article>
            </div>

            <div stack gap="cozy" id="library-dependencies">
              <span eyebrow>Dependency notes</span>
              <h2>What it needs, and what it does not.</h2>
              <p>${escape(detail.dependencies)}</p>
            </div>

            <div stack gap="cozy" id="library-maturity">
              <span eyebrow>Maturity / ${escape(entry.maturity)}</span>
              <h2>Read the label as editorial.</h2>
              <p>${escape(detail.maturityNote)}</p>
            </div>

            <div row wrap gap="cozy" id="library-links">
              <a href="${href(GITHUB.file(detail.docs))}">Documentation</a>
              <a href="${href(GITHUB.tree(entry.repo))}">Source at ${escape(entry.repo)}</a>
              <a href="${href(GITHUB.npm(entry.npm))}">npm</a>
              ${detail.site ? `<a href="${href(detail.site)}">Canonical site</a>` : ""}
              <a href="/stack/">Back to the stack</a>
              <a href="/getting-started/">Start building</a>
            </div>
          </div>
        </section>
${snippetsSection}      </main>

      <!-- include: footer-web.html -->
    </div>

    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;
}

/**
 * Write atomically: a concurrent reader never sees a half-written page, and a
 * failed build cannot leave a truncated route behind.
 */
function writeAtomic(file, contents) {
  const temporary = `${file}.${process.pid}.tmp`;
  writeFileSync(temporary, contents, "utf8");
  renameSync(temporary, file);
}

export function writeLibraryPages(frontDir) {
  const written = [];
  for (const entry of STACK) {
    if (!entry.path || !entry.detail) continue;
    const page = SITES.web.pages.find((candidate) => candidate.path === entry.path);
    if (!page?.built) continue;
    const routeDir = entry.path.replace(/^\/|\/$/g, "");
    const outDir = path.join(frontDir, routeDir);
    mkdirSync(outDir, { recursive: true });
    const file = path.join(outDir, "index.html");
    writeAtomic(file, renderLibraryPage(entry, page));
    written.push(file);
  }
  return written;
}
