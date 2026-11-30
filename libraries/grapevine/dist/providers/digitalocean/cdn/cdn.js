import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
import { spaceOriginHostname } from "../spaces/spaces.js";
import axios from "axios";
/** DigitalOcean allows only these CDN edge TTLs. */
export const CDN_TTL_VALUES = [60, 600, 3600, 86400, 604800];
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * Poll an edge hostname until it answers with a non-5xx HTTP status. This is a
 * network check against the CDN, not a DigitalOcean API call.
 */
export async function waitForCdnEdge(endpoint, options = {}) {
    const host = endpoint.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    const suffix = options.path ?? "/";
    const path = suffix.startsWith("/") ? suffix : `/${suffix}`;
    const url = `https://${host}${path}`;
    const timeoutMs = options.timeoutMs ?? 10 * 60 * 1000;
    const pollMs = options.pollMs ?? 5_000;
    const deadline = Date.now() + timeoutMs;
    for (;;) {
        try {
            const response = await axios.request({
                method: "GET",
                url,
                timeout: 10_000,
                validateStatus: () => true
            });
            if (response.status < 500) {
                return;
            }
        }
        catch {
            // DNS/TLS/connection failures are expected while the edge propagates.
        }
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for CDN edge ${host}${path}`);
        }
        await sleep(pollMs);
    }
}
export function resolveCdnOrigin(input) {
    if (input.origin?.trim()) {
        return input.origin.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    }
    const region = input.region ?? input.spaceRegion ?? input.fallbackRegion;
    if (!input.space || !region) {
        throw new Error("CDN endpoint requires origin, or a space name plus a region");
    }
    return spaceOriginHostname(input.space, region);
}
export async function listCdnEndpoints() {
    return doList("/cdn/endpoints", "endpoints");
}
export async function getCdnEndpoint(id) {
    const response = await doRequest({
        method: "GET",
        url: `/cdn/endpoints/${encodeURIComponent(id)}`
    });
    return response.endpoint;
}
export async function createCdnEndpoint(blueprint) {
    const response = await doRequest({
        method: "POST",
        url: "/cdn/endpoints",
        data: cleanPayload({
            origin: blueprint.origin,
            ttl: blueprint.ttl,
            certificate_id: blueprint.certificate_id,
            custom_domain: blueprint.custom_domain
        })
    });
    return response.endpoint;
}
export async function deleteCdnEndpoint(id) {
    await doRequest({
        method: "DELETE",
        url: `/cdn/endpoints/${encodeURIComponent(id)}`
    });
}
/** PUT only the mutable fields; omitted fields keep their live values. */
export async function updateCdnEndpoint(id, update) {
    const response = await doRequest({
        method: "PUT",
        url: `/cdn/endpoints/${encodeURIComponent(id)}`,
        data: cleanPayload({
            ttl: update.ttl,
            certificate_id: update.certificate_id,
            custom_domain: update.custom_domain
        })
    });
    return response.endpoint;
}
/**
 * DELETE `/cache`. Passing no files purges the whole endpoint; passing files
 * purges only those paths.
 */
export async function purgeCdnCache(id, files) {
    const data = files && files.length > 0 ? { files } : undefined;
    await doRequest({
        method: "DELETE",
        url: `/cdn/endpoints/${encodeURIComponent(id)}/cache`,
        ...(data ? { data } : {})
    });
}
//# sourceMappingURL=cdn.js.map