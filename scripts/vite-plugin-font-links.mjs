import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const catalog = JSON.parse(readFileSync(new URL("./font-catalog.json", import.meta.url), "utf8"));

const TEXT = /\.(tsx?|jsx?|mts|cts|html?|md)$/;
const SKIP = new Set(["node_modules", "dist", ".yarn", ".turbo", "test-results", "coverage"]);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (TEXT.test(entry.name)) out.push(full);
  }
  return out;
}

function usedValues(appRoot) {
  const values = new Set();
  for (const file of walk(appRoot)) {
    let text;
    try {
      text = readFileSync(file, "utf-8");
    } catch {
      continue;
    }
    for (const match of text.matchAll(/\bfont="([^"]+)"/g)) {
      values.add(match[1].trim().toLowerCase());
    }
  }
  return values;
}

function existingFamilies(html) {
  const families = new Set();
  for (const match of html.matchAll(/href="([^"]*fonts\.googleapis\.com[^"]*)"/g)) {
    for (const familyMatch of match[1].matchAll(/[?&]family=([^&:]+)/g)) {
      families.add(decodeURIComponent(familyMatch[1].replace(/\+/g, " ")).toLowerCase());
    }
  }
  return families;
}

/**
 * Injects the `<link>` tags for `[font="…"]` values used by the app's source,
 * so first paint does not wait for the runtime autolinker. The runtime still
 * runs for dynamic markup and finds these links already present.
 */
export function fontLinks({ appRoot }) {
  return {
    name: "juice-font-links",
    transformIndexHtml(html) {
      const loaded = existingFamilies(html);
      const urls = new Set();
      let adobe = false;
      let google = false;

      for (const value of usedValues(appRoot)) {
        const entry = catalog.fonts[value];
        if (!entry) continue;
        if (entry.source === "adobe") {
          adobe = true;
          continue;
        }
        const family = entry.family.toLowerCase();
        if (loaded.has(family)) continue;
        loaded.add(family);
        urls.add(entry.url);
        google = true;
      }

      const tags = [];
      if (google) {
        if (!html.includes('rel="preconnect" href="https://fonts.googleapis.com"')) {
          tags.push('<link rel="preconnect" href="https://fonts.googleapis.com" />');
        }
        if (!html.includes('rel="preconnect" href="https://fonts.gstatic.com"')) {
          tags.push('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />');
        }
      }
      if (adobe && !html.includes("use.typekit.net")) {
        tags.push(`<link rel="stylesheet" href="${catalog.typekit}" />`);
      }
      for (const url of [...urls].sort()) {
        tags.push(`<link rel="stylesheet" href="${url}" />`);
      }

      if (tags.length === 0) {
        return html;
      }
      return html.replace("</head>", `  ${tags.join("\n  ")}\n</head>`);
    }
  };
}
