import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const HISTORICAL = [
  /\/reconciliation\//,
  /miamakes-gap-audit\.md$/,
  /b2-diagnostics-and-provenance\.md$/,
  /\/release-0\.[0-9.]+\.md$/
];

const PATTERNS = [
  { label: "Package version today", re: /Package version today: \*\*(\d+\.\d+\.\d+)\*\*/g },
  { label: "npm `latest` is", re: /npm `latest` is \*\*(\d+\.\d+\.\d+)\*\*/g },
  { label: "npm latest is", re: /npm latest is \*\*(\d+\.\d+\.\d+)\*\*/g },
  { label: "Documented version", re: /Documented version: `(\d+\.\d+\.\d+)`/g },
  { label: "Published baseline", re: /Published baseline: `@citrusworx\/[a-z]+` \*\*(\d+\.\d+\.\d+)\*\*/g },
  { label: "Published version", re: /\*\*Published version:\*\* \*\*(\d+\.\d+\.\d+)\*\*/g },
  { label: "Published package", re: /\*\*Published:\*\* `@citrusworx\/[a-z]+`@(\d+\.\d+\.\d+)/g },
  { label: "Published version (bare)", re: /\*\*Published:\*\* (\d+\.\d+\.\d+)/g }
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (name.endsWith(".md")) out.push(path);
  }
  return out;
}

export function checkDocsVersions(status, repoRoot) {
  const failures = [];
  for (const entry of status.packages) {
    const expected = entry.version;
    const files = [];
    const docsDir = join(repoRoot, entry.docs);
    if (entry.workspace !== "engines/webengine") {
      try { files.push(...walk(docsDir)); } catch { /* docs dir may be absent */ }
    }
    const readme = join(repoRoot, entry.workspace, "README.md");
    try { files.push(readme); } catch { /* ignore */ }

    for (const file of files) {
      const rel = relative(repoRoot, file).replaceAll("\\", "/");
      if (HISTORICAL.some((re) => re.test(rel))) continue;
      let text;
      try { text = readFileSync(file, "utf8"); } catch { continue; }
      for (const { label, re } of PATTERNS) {
        re.lastIndex = 0;
        for (const match of text.matchAll(re)) {
          if (match[1] !== expected) {
            const line = text.slice(0, match.index).split("\n").length;
            failures.push(`${rel}:${line}: ${label} says ${match[1]}, expected ${expected} from docs/status.json`);
          }
        }
      }
    }
  }
  return failures;
}