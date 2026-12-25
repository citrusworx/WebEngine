/**
 * Parse an HTTP request target into route path and query values.
 *
 * Origin-form targets are parsed against a fixed, unreachable base so the
 * request `Host` header cannot change the URL origin and a doubled leading
 * slash stays a path instead of becoming a protocol-relative URL.
 * Absolute-form targets are parsed as given. Returns `undefined` for a target
 * Node's URL parser cannot read; the pipeline maps that to a controlled 400.
 */
export type RequestTarget = {
    path: string;
    query: Record<string, string>;
    queryEntries: [string, string][];
};

const FIXED_ORIGIN = "http://seltzer.invalid";
const DEFAULT_TARGET = "/";

export function parseRequestTarget(raw: string | undefined): RequestTarget | undefined {
    const target = raw === undefined || raw === "" ? DEFAULT_TARGET : raw;
    let url: URL;
    try {
        if (target.startsWith("/")) {
            url = new URL(`${FIXED_ORIGIN}${target}`);
        } else if (/^https?:\/\//i.test(target)) {
            url = new URL(target);
        } else if (target === "*") {
            // Asterisk-form: keep the previous `/*` path for unmatched routing.
            url = new URL(`${FIXED_ORIGIN}/*`);
        } else {
            return undefined;
        }
    } catch {
        return undefined;
    }

    return {
        path: url.pathname,
        query: Object.fromEntries(url.searchParams),
        queryEntries: [...url.searchParams.entries()],
    };
}
