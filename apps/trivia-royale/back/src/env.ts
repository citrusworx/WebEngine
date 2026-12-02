import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Fill missing process env keys from .env. Shell values win. */
export function loadBackEnv(file = path.join(packageRoot, ".env")): void {
  if (!existsSync(file)) {
    return;
  }

  for (const rawLine of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const equals = line.indexOf("=");
    if (equals <= 0) {
      continue;
    }

    const key = line.slice(0, equals).trim();
    if (!key || /\s/.test(key)) {
      continue;
    }

    const rawValue = line.slice(equals + 1).trim();
    const quoted =
      rawValue.length >= 2 &&
      ((rawValue.startsWith("\"") && rawValue.endsWith("\"")) ||
        (rawValue.startsWith("'") && rawValue.endsWith("'")));
    const value = quoted ? rawValue.slice(1, -1) : rawValue;

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}
