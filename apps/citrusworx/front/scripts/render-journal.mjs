/*
  Writes the journal: one static page per markdown entry, plus the manifest the
  API reads. Runs before Vite, because the pages are inputs to the build.

  Usage: node scripts/render-journal.mjs
*/

import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEntries, renderEntryPage } from "./journal.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const contentDir = fileURLToPath(new URL("../../content/journal/", import.meta.url));
const outputDir = join(root, "journal");
const manifestPath = join(root, "public", "journal.json");
const origin = "https://citrusworx.com";

const entries = loadEntries(contentDir);

// Generated pages are build artefacts: clear the previous set, keep the index.
for (const name of readdirSync(outputDir, { withFileTypes: true })) {
    if (name.isDirectory()) {
        rmSync(join(outputDir, name.name), { recursive: true, force: true });
    }
}

for (const entry of entries) {
    const dir = join(outputDir, entry.slug);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), await renderEntryPage(entry), "utf8");
}

writeFileSync(
    manifestPath,
    `${JSON.stringify(
        {
            entries: entries.map(({ slug, title, publishedAt, category, summary }) => ({
                slug,
                title,
                publishedAt,
                category,
                summary,
                url: `/journal/${slug}/`
            }))
        },
        null,
        2
    )}\n`,
    "utf8"
);

console.log(`journal: ${entries.length} entr${entries.length === 1 ? "y" : "ies"} rendered -> ${origin}/journal/`);