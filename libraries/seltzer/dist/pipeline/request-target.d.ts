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
export declare function parseRequestTarget(raw: string | undefined): RequestTarget | undefined;
