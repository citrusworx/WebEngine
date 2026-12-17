/*
  Journal content: markdown in, attribute-only HTML out.

  The Juice app is the reference for how these pages read: title from the
  document, a heading table of contents, code fences shown as titled windows,
  and links resolved between pages. The difference is delivery. Juice renders
  its docs in the browser from a virtual module; this site must render without
  JavaScript, so the markdown is turned into complete pages at build time.

  Generated markup uses attributes, never classes, so the declarative audit
  keeps passing.
*/

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";

export const REQUIRED_FIELDS = ["title", "publishedAt", "category", "summary"];
export const CATEGORIES = ["Architecture notes", "Release notes", "Investigations", "Field reports"];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const escapeHtml = (value) =>
    value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export const slugify = (value) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-") || "section";

export function parseFrontmatter(source) {
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match) {
        throw new Error("missing frontmatter block");
    }

    const data = {};
    for (const line of match[1].split(/\r?\n/)) {
        if (!line.trim() || line.trim().startsWith("#")) {
            continue;
        }
        const index = line.indexOf(":");
        if (index < 1) {
            throw new Error(`invalid frontmatter line: ${line}`);
        }
        const key = line.slice(0, index).trim();
        let value = line.slice(index + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        data[key] = value;
    }

    return { data, body: source.slice(match[0].length) };
}

export function formatDate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) {
        throw new Error(`publishedAt must be YYYY-MM-DD, received "${iso}"`);
    }
    const [, year, month, day] = match;
    const name = MONTHS[Number(month) - 1];
    if (!name) {
        throw new Error(`publishedAt month is invalid: "${iso}"`);
    }
    return `${Number(day)} ${name} ${year}`;
}

const codeWindowTitle = (lang) => {
    const first = (lang ?? "").trim().split(/\s+/)[0] ?? "";
    if (!first) return "code";
    if (first.includes(".") || first.includes("/")) return first;
    switch (first) {
        case "bash": case "sh": case "shell": return "command.sh";
        case "html": return "example.html";
        case "ts": case "typescript": return "example.ts";
        case "js": case "javascript": return "example.js";
        case "json": return "data.json";
        case "css": return "styles.css";
        case "yaml": case "yml": return "config.yaml";
        default: return `example.${first}`;
    }
};

function createMarked() {
    const used = new Set();
    return new Marked({
        renderer: {
            heading(token) {
                if (token.depth === 1) {
                    throw new Error("entry body must not repeat the H1; the title comes from frontmatter");
                }
                const base = slugify(token.text);
                let id = base;
                let n = 2;
                while (used.has(id)) {
                    id = `${base}-${n}`;
                    n += 1;
                }
                used.add(id);
                const inner = this.parser.parseInline(token.tokens);
                return `<h${token.depth} id="${id}">${inner}</h${token.depth}>\n`;
            },
            code(token) {
                const lang = token.lang ?? "";
                return [
                    `<div code-window>`,
                    `  <div code-window-chrome><span code-window-title>${escapeHtml(codeWindowTitle(lang))}</span></div>`,
                    `  <pre><code${lang ? ` data-lang="${escapeHtml(lang)}"` : ""}>${escapeHtml(token.text)}</code></pre>`,
                    `</div>`,
                    ""
                ].join("\n");
            },
            table(token) {
                // marked's table token carries header/rows cells, not a token
                // list. Alignment is dropped: the theme decides, and inline
                // styles are not allowed on this site.
                const head = token.header
                    .map((cell) => `<th scope="col">${this.parser.parseInline(cell.tokens)}</th>`)
                    .join("");
                const rows = token.rows
                    .map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join("")}</tr>`)
                    .join("");
                return `<div table-scroll><table table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
            },
            image(token) {
                if (!token.text || token.text.trim() === "") {
                    throw new Error(`image needs alt text: ${token.href}`);
                }
                return `<img src="${escapeHtml(token.href)}" alt="${escapeHtml(token.text)}" />`;
            }
        }
    });
}

export async function renderBody(markdown) {
    const marked = createMarked();
    return marked.parse(markdown);
}

export function listEntryFiles(dir) {
    return readdirSync(dir)
        .filter((name) => name.endsWith(".md") && !name.startsWith("."))
        .sort();
}

export function loadEntries(dir) {
    const entries = [];
    for (const file of listEntryFiles(dir)) {
        const source = readFileSync(join(dir, file), "utf8");
        const { data, body } = parseFrontmatter(source);
        for (const field of REQUIRED_FIELDS) {
            if (!data[field]) {
                throw new Error(`${file}: missing "${field}"`);
            }
        }
        if (!CATEGORIES.includes(data.category)) {
            throw new Error(`${file}: category "${data.category}" is not one of ${CATEGORIES.join(", ")}`);
        }
        formatDate(data.publishedAt);
        const slug = file.replace(/\.md$/, "");
        entries.push({ slug, file, ...data, body });
    }
    return entries.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}

export function renderIndex(entries) {
    return entries
        .map(
            (entry) => `            <div stack gap="snug" paddingY="snug" journal-list-item>
              <span eyebrow>${escapeHtml(entry.category)}</span>
              <h3><a href="/journal/${entry.slug}/">${escapeHtml(entry.title)}</a></h3>
              <p>${escapeHtml(entry.summary)}</p>
              <p><time datetime="${entry.publishedAt}">${formatDate(entry.publishedAt)}</time></p>
            </div>`
        )
        .join("\n");
}

export async function renderEntryPage(entry) {
    const html = await renderBody(entry.body);
    const readTime = Math.max(1, Math.round(entry.body.split(/\s+/).filter(Boolean).length / 220));

    return `<!doctype html>
<html lang="en" theme="citrusworx">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(entry.title)} - CitrusWorx</title>
    <meta name="description" content="${escapeHtml(entry.summary)}" />
    <!-- include: head-common.html -->
  </head>
  <body>
    <a href="#content" skip-link>Skip to content</a>

    <div app-shell stack>
      <!-- include: graphics-sprite.html -->
      <!-- include: nav.html -->

      <main id="content" stack>
        <section paddingY="roomy">
          <div container stack gap="comfortable">
            <header section-header align="left">
              <span eyebrow>Journal / ${escapeHtml(entry.category)}</span>
              <h1>${escapeHtml(entry.title)}</h1>
              <p lede>${escapeHtml(entry.summary)}</p>
              <p>
                <time datetime="${entry.publishedAt}">${formatDate(entry.publishedAt)}</time>
                <span aria-hidden="true">&middot;</span> ${readTime} min read
              </p>
            </header>

            <article journal-entry stack gap="cozy">
${html}
            </article>

            <div row wrap gap="cozy" paddingY="cozy">
              <a href="/journal/" btn="outline">All journal entries</a>
              <a href="/products/" btn="outline">Technology index</a>
            </div>
          </div>
        </section>
      </main>

      <!-- include: footer.html -->
    </div>

    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;
}