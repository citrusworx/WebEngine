import { readFileSync } from "node:fs";
import path from "node:path";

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

export function readFixture<T = unknown>(name: string): T {
    const file = path.resolve(import.meta.dirname, "fixtures", name);
    return JSON.parse(readFileSync(file, "utf8")) as T;
}

export function createReplay(exchanges: RecordedExchange[]): {
    request: (config: RequestConfigLike) => Promise<unknown>;
    requests: RecordedRequest[];
} {
    const byKey = new Map(
        exchanges.map((exchange) => [
            `${exchange.method.toUpperCase()} ${exchange.path}`,
            exchange.response
        ])
    );
    const requests: RecordedRequest[] = [];

    async function request(config: RequestConfigLike): Promise<unknown> {
        const method = (config.method ?? "GET").toUpperCase();
        const url = config.url ?? "";
        const key = `${method} ${url}`;
        requests.push({ method, url, data: config.data, params: config.params });
        if (!byKey.has(key)) {
            throw new Error(`No recorded contract exchange for ${key}`);
        }
        return byKey.get(key);
    }

    return { request, requests };
}
