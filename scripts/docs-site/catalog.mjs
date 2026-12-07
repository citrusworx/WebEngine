import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { Marked } from "marked";

const GITHUB_BLOB = "https://github.com/citrusworx/WebEngine/blob/master";

/** Folder names that need a nicer nav label than title-case. */
const GROUP_LABELS = {
  start: "Start",
  course: "Course",
  "http-course": "HTTP course",
  "database-course": "Database course",
  "todo-course": "ToDo course",
  exercises: "Exercises",
  rules: "Rules"
};

const toPosix = (value) => value.split(sep).join("/");

const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const escapeAttr = (value) => escapeHtml(value).replaceAll("'", "&#39;");

const stripTags = (value) => value.replace(/<[^>]+>/g, "");

const slugify = (value) => {
  const slug = stripTags(value)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return slug || "section";
};

const uniqueHeadingId = (base, used) => {
  let id = base;
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
};

const splitHref = (href) => {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) {
    return { path: href, hash: "" };
  }
  return { path: href.slice(0, hashIndex), hash: href.slice(hashIndex) };
};

const pageHref = (id, defaultPageId) => {
  if (id === defaultPageId) {
    return "/docs";
  }
  return `/docs/${id.split("/").map(encodeURIComponent).join("/")}`;
};

const collectMarkdownFiles = (root) => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(full);
      }
    }
  };
  walk(root);
  return files.sort((a, b) => a.localeCompare(b));
};

const firstHeadingTitle = (source, fallback) => {
  const match = source.match(/^#\s+(.+)$/m);
  return match?.[1]?.trim() || fallback;
};

const groupIdFor = (id) => (id.includes("/") ? id.split("/")[0] : "start");

const groupLabel = (id) =>
  GROUP_LABELS[id] ??
  id
    .split(/[-_]/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

/**
 * Builds a docs catalog from a Markdown tree.
 *
 * @param {{
 *   docsRoot: string,
 *   docsPrefix: string,
 *   defaultPageId?: string
 * }} options
 */
export function buildCatalog({ docsRoot, docsPrefix, defaultPageId = "README" }) {
  const files = collectMarkdownFiles(docsRoot);
  const pageIds = new Set(
    files.map((file) => toPosix(relative(docsRoot, file)).replace(/\.md$/i, ""))
  );

  const rewriteHref = (href, fromId) => {
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("javascript:")
    ) {
      return href;
    }

    const blobPrefix = `${GITHUB_BLOB}/${docsPrefix}/`;
    if (href.startsWith(blobPrefix)) {
      const rest = href.slice(blobPrefix.length);
      const { path, hash } = splitHref(rest);
      const id = path.replace(/\.md$/i, "");
      if (pageIds.has(id)) {
        return `${pageHref(id, defaultPageId)}${hash}`;
      }
    }

    if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
      return href;
    }

    const { path, hash } = splitHref(href);
    if (!path) {
      return href;
    }

    const fromFile = join(docsRoot, `${fromId}.md`);
    const target = resolve(dirname(fromFile), path);
    const posixTarget = toPosix(target);
    const posixDocsRoot = toPosix(docsRoot);
    const insideDocs =
      posixTarget === posixDocsRoot || posixTarget.startsWith(`${posixDocsRoot}/`);

    if (insideDocs) {
      const rel = toPosix(relative(docsRoot, target)).replace(/\.md$/i, "");
      if (pageIds.has(rel)) {
        return `${pageHref(rel, defaultPageId)}${hash}`;
      }
    }

    const repoRoot = resolve(docsRoot, "..", "..");
    const repoRel = toPosix(relative(repoRoot, target));
    if (!repoRel.startsWith("..")) {
      return `${GITHUB_BLOB}/${repoRel}${hash}`;
    }

    return href;
  };

  const renderMarkdown = (source, pageId) => {
    const toc = [];
    const usedIds = new Set();
    const marked = new Marked();

    marked.use({
      gfm: true,
      renderer: {
        heading(token) {
          const text = this.parser.parseInline(token.tokens);
          const id = uniqueHeadingId(slugify(text), usedIds);
          toc.push({ id, text: stripTags(text), level: token.depth });
          return `<h${token.depth} id="${id}">${text}</h${token.depth}>\n`;
        },
        link(token) {
          const text = this.parser.parseInline(token.tokens);
          const href = rewriteHref(token.href, pageId);
          const title = token.title ? ` title="${escapeAttr(token.title)}"` : "";
          return `<a href="${escapeAttr(href)}"${title}>${text}</a>`;
        }
      }
    });

    return { html: marked.parse(source, { async: false }), toc };
  };

  const pages = {};
  for (const file of files) {
    const id = toPosix(relative(docsRoot, file)).replace(/\.md$/i, "");
    const source = readFileSync(file, "utf8");
    const filename = id.split("/").pop() ?? `${id}.md`;
    const { html, toc } = renderMarkdown(source, id);
    pages[id] = {
      id,
      title: firstHeadingTitle(source, filename.replace(/\.md$/i, "")),
      href: pageHref(id, defaultPageId),
      source: `${docsPrefix}/${toPosix(relative(docsRoot, file))}`,
      group: groupIdFor(id),
      html,
      toc
    };
  }

  const groups = new Map();
  for (const page of Object.values(pages)) {
    if (!groups.has(page.group)) {
      groups.set(page.group, []);
    }
    groups.get(page.group).push(page);
  }

  const nav = [...groups.entries()]
    .sort(([a], [b]) => {
      if (a === "start") return -1;
      if (b === "start") return 1;
      return a.localeCompare(b);
    })
    .map(([gid, groupPages]) => ({
      id: gid,
      label: groupLabel(gid),
      items: groupPages
        .sort((a, b) => {
          if (a.id === defaultPageId) return -1;
          if (b.id === defaultPageId) return 1;
          return a.title.localeCompare(b.title);
        })
        .map((page) => ({ id: page.id, title: page.title, href: page.href }))
    }));

  return { defaultPageId, pages, nav };
}
