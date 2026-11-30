import { readFileSync } from "node:fs";
import path from "node:path";
export function readFixture(name) {
    const file = path.resolve(import.meta.dirname, "fixtures", name);
    return JSON.parse(readFileSync(file, "utf8"));
}
export function createReplay(exchanges) {
    const byKey = new Map(exchanges.map((exchange) => [
        `${exchange.method.toUpperCase()} ${exchange.path}`,
        exchange.response
    ]));
    const requests = [];
    async function request(config) {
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
//# sourceMappingURL=recorded.js.map