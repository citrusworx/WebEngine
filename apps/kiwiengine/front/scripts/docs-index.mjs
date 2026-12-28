/*
  Renders the documentation index rows from `src/content/docs.mjs`.

  The docs root is a front door that grows: a new document is a new register
  entry, and these functions turn it into a table row at build time. Nothing here
  is a component or a runtime; it is string assembly over verified data.

  `docHref` is the only place that decides a GitHub URL shape, so the built page
  and `check-content.mjs` resolve an entry to the same link.

  Every interpolation is escaped: the register is edited by people and is treated
  as data.
*/

import { DOC_SECTIONS } from "../src/content/docs.mjs";
import { GITHUB } from "../src/content/stack.mjs";

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** The canonical repository location for one register entry. */
export function docHref(entry) {
  if (entry.kind === "tree") {
    return GITHUB.tree(entry.path);
  }
  if (entry.kind === "file") {
    return GITHUB.file(entry.path);
  }
  throw new Error(`docs-index: ${entry.name} has unknown kind "${entry.kind}"`);
}

export function findDocSection(id) {
  return DOC_SECTIONS.find((section) => section.id === id) ?? null;
}

/** The `<tr>` set consumed by `<!-- docs-rows: <id> -->` on the docs index. */
export function renderDocRows(sectionId) {
  const section = findDocSection(sectionId);
  if (!section) {
    throw new Error(
      `docs-index: no section "${sectionId}" (have ${DOC_SECTIONS.map((entry) => entry.id).join(", ")})`
    );
  }

  return section.entries
    .map(
      (entry) => `                  <tr>
                    <th scope="row">${escape(entry.name)}</th>
                    <td><a href="${escape(docHref(entry))}"><code>${escape(entry.path)}</code></a></td>
                    <td>${escape(entry.covers)}</td>
                  </tr>`
    )
    .join("\n");
}

export { DOC_SECTIONS };
