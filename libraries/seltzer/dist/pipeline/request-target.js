const FIXED_ORIGIN = "http://seltzer.invalid";
const DEFAULT_TARGET = "/";
export function parseRequestTarget(raw) {
    const target = raw === undefined || raw === "" ? DEFAULT_TARGET : raw;
    let url;
    try {
        if (target.startsWith("/")) {
            url = new URL(`${FIXED_ORIGIN}${target}`);
        }
        else if (/^https?:\/\//i.test(target)) {
            url = new URL(target);
        }
        else if (target === "*") {
            // Asterisk-form: keep the previous `/*` path for unmatched routing.
            url = new URL(`${FIXED_ORIGIN}/*`);
        }
        else {
            return undefined;
        }
    }
    catch {
        return undefined;
    }
    return {
        path: url.pathname,
        query: Object.fromEntries(url.searchParams),
        queryEntries: [...url.searchParams.entries()],
    };
}
//# sourceMappingURL=request-target.js.map