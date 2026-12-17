/*
  Response headers for every response.

  The Content-Security-Policy is computed at startup from the page that actually
  ships: the inline pre-paint theme script is hashed from `dist/index.html`, so
  the policy cannot drift from the script. nginx used to do this with a build
  step and `sed`; the server now owns it.
*/

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ResponseData } from "@citrusworx/seltzer";

export const SECURITY_HEADERS: Record<string, string> = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin"
};

export type CspOptions = {
    /** Extra style origins. Typekit hosts its kit and its telemetry stylesheet separately. */
    styleOrigins?: string[];
    fontOrigins?: string[];
};

export function inlineScriptCsp(siteRoot: string, options: CspOptions = {}): string {
    const indexPath = join(siteRoot, "index.html");
    const html = readFileSync(indexPath, "utf8");
    const match = html.match(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/);
    const script = match?.[1];
    if (script === undefined) {
        throw new Error(`No inline script in ${indexPath}; the CSP hash cannot be computed.`);
    }

    const hash = createHash("sha256").update(script, "utf8").digest("base64");
    const styles = ["'self'", "https://fonts.googleapis.com", "https://use.typekit.net", "https://p.typekit.net", ...(options.styleOrigins ?? [])];
    const fonts = ["'self'", "data:", "https://fonts.gstatic.com", "https://use.typekit.net", ...(options.fontOrigins ?? [])];

    return [
        "default-src 'self'",
        `script-src 'self' 'sha256-${hash}'`,
        `style-src ${styles.join(" ")}`,
        `font-src ${fonts.join(" ")}`,
        "img-src 'self' data:",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
        "object-src 'none'"
    ].join("; ");
}

/**
 * Runs immediately before `send`, so it covers API responses, static files and
 * errors alike. A route that sets its own header wins.
 */
/**
 * Applied at the response boundary rather than as a pipeline stage: Seltzer's
 * `skipToSend` runs only the builtin send, so a `before("send")` hook is skipped
 * as soon as any stage returns a response. Wrapping the response is the only
 * place that covers static files, handlers and errors alike.
 */
export function applySecurityHeaders(csp: string, response: ResponseData): ResponseData {
    return {
        ...response,
        headers: {
            ...SECURITY_HEADERS,
            "Content-Security-Policy": csp,
            ...(response.headers ?? {})
        }
    };
}