import { findPackage, loadStatus } from "./status.mjs";

const VIRTUAL_ID = "virtual:site-version";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Vite plugin that exposes the published version and maturity label from
 * docs/status.json as `virtual:site-version`.
 *
 * Usage: plugins: [siteVersion("@citrusworx/seltzer")]
 */
export function siteVersion(packageName) {
  const entry = findPackage(loadStatus(), packageName);

  return {
    name: `site-version:${packageName}`,
    resolveId(id) {
      if (id === VIRTUAL_ID) {
        return RESOLVED_ID;
      }
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) {
        return null;
      }
      return [
        `export const version = ${JSON.stringify(entry.version)};`,
        `export const maturity = ${JSON.stringify(entry.maturity)};`,
        ""
      ].join("\n");
    }
  };
}
