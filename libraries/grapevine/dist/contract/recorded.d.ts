/**
 * One request/response pair for a fixture-replayed contract test.
 *
 * `path` is the DigitalOcean v2 path (`/apps`, `/databases`), not a full URL.
 * The recorder is strict: a provider call with no recorded exchange throws, so
 * an unexpected request cannot silently pass CI.
 */
export interface RecordedExchange {
    method: string;
    path: string;
    response: unknown;
}
export interface RecordedRequest {
    method: string;
    url: string;
    data?: unknown;
    params?: unknown;
}
interface RequestConfigLike {
    method?: string;
    url?: string;
    data?: unknown;
    params?: unknown;
}
export declare function readFixture<T = unknown>(name: string): T;
export declare function createReplay(exchanges: RecordedExchange[]): {
    request: (config: RequestConfigLike) => Promise<unknown>;
    requests: RecordedRequest[];
};
export {};
