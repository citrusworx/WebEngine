/*
  Host routing for the KiwiEngine site process.

  Three hostnames serve three document roots, and nothing else serves a site:

    kiwiengine.org, www.kiwiengine.org  -> dist/umbrella/
    web.kiwiengine.org                  -> dist/web/
    docs.kiwiengine.org                 -> dist/docs/

  Unknown hosts get a 404 and never the content of a known root. There are no
  redirects between hosts: each name is its own site, and the apex is not a
  canonical destination for the others.

  `/api/*` is not host-routed: the container health gate calls
  `http://127.0.0.1/api/health` and the API must answer on every host, including
  one this module would otherwise reject.

  This module is dependency-free on purpose. It returns a decision; the Seltzer
  app turns that decision into a ResponseData so security headers still apply.
  `apps/kiwiengine/front/src/site.config.mjs` is the route-table side of the same
  contract, and `server/test/hosts.test.mjs` asserts the two agree.
*/

export const ROOT_IDS = ["umbrella", "web", "docs"] as const;
export type RootId = (typeof ROOT_IDS)[number];

export const ORIGINS: Record<RootId, string> = {
    umbrella: "https://kiwiengine.org",
    web: "https://web.kiwiengine.org",
    docs: "https://docs.kiwiengine.org"
};

/** Host -> root. The only place a public hostname is mapped to a directory. */
export const HOST_ROOTS: Record<string, RootId> = {
    "kiwiengine.org": "umbrella",
    "www.kiwiengine.org": "umbrella",
    "web.kiwiengine.org": "web",
    "docs.kiwiengine.org": "docs"
};

/**
 * Loopback names serve the web root. They are not public hostnames: they exist
 * so a local request, a container health check or a socket-bound probe can reach
 * the site.
 */
const LOOPBACK = new Set(["localhost", "127.0.0.1", "::1", "[::1]", "0.0.0.0", "[::]"]);

/**
 * The droplet's own IP, if the operator sets it. Optional: an IP-literal Host is
 * not a public name, but only the names in HOST_ROOTS are.
 */
const LOCAL_HOSTS = new Set(
    (process.env.SITE_LOCAL_HOSTS ?? "")
        .split(",")
        .map((value) => value.trim().toLowerCase())
        .filter((value) => value.length > 0)
);

export type HostDecision =
    | { kind: "serve"; root: RootId }
    | { kind: "reject"; status: 404 };

/** `/api` and everything under it answer on every host. */
export function isApiPath(pathname: string): boolean {
    return pathname === "/api" || pathname.startsWith("/api/");
}

/**
 * Lowercase, drop the port, and keep IPv6 brackets. A malformed or empty
 * header is treated as no host.
 */
export function normalizeHost(header: string | undefined): string | null {
    if (typeof header !== "string") {
        return null;
    }
    const trimmed = header.trim().toLowerCase();
    if (trimmed.length === 0) {
        return null;
    }
    if (trimmed.startsWith("[")) {
        const end = trimmed.indexOf("]");
        return end === -1 ? null : trimmed.slice(0, end + 1);
    }
    const colon = trimmed.indexOf(":");
    return colon === -1 ? trimmed : trimmed.slice(0, colon);
}

/** `127.0.0.0/8` is loopback; the rest is an explicit set. */
function isLoopback(host: string): boolean {
    return (
        LOOPBACK.has(host) ||
        LOCAL_HOSTS.has(host) ||
        /^127(?:\.\d{1,3}){3}$/.test(host)
    );
}

/** Decide which root serves a request, based on Host. */
export function decideHost(hostHeader: string | undefined): HostDecision {
    const host = normalizeHost(hostHeader);
    if (host === null) {
        // No Host is not a public request; let the local server answer so a
        // health check over a Unix socket still works.
        return { kind: "serve", root: "web" };
    }
    const mapped = HOST_ROOTS[host];
    if (mapped !== undefined) {
        return { kind: "serve", root: mapped };
    }
    if (isLoopback(host)) {
        return { kind: "serve", root: "web" };
    }
    return { kind: "reject", status: 404 };
}
