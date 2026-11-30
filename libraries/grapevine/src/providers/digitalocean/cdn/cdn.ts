import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
import { spaceOriginHostname } from "../spaces/spaces.js";
import axios from "axios";

/** DigitalOcean allows only these CDN edge TTLs. */
export const CDN_TTL_VALUES = [60, 600, 3600, 86400, 604800] as const;
export type CdnTtl = (typeof CDN_TTL_VALUES)[number];

export interface CdnEndpoint {
    id: string;
    origin: string;
    endpoint: string;
    ttl?: number;
    certificate_id?: string;
    custom_domain?: string;
    created_at?: string;
}

export interface CdnBlueprint {
    origin: string;
    ttl?: CdnTtl | number;
    certificate_id?: string;
    custom_domain?: string;
}

/** Fields DigitalOcean accepts on `PUT /cdn/endpoints/{id}`. Origin is immutable. */
export interface CdnUpdate {
    ttl?: CdnTtl | number;
    certificate_id?: string;
    custom_domain?: string;
}

export interface WaitForCdnEdgeOptions {
    timeoutMs?: number;
    pollMs?: number;
    /** Path to request on the edge hostname. Defaults `/`. */
    path?: string;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Poll an edge hostname until it answers with a non-5xx HTTP status. This is a
 * network check against the CDN, not a DigitalOcean API call.
 */
export async function waitForCdnEdge(
    endpoint: string,
    options: WaitForCdnEdgeOptions = {}
): Promise<void> {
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
        } catch {
            // DNS/TLS/connection failures are expected while the edge propagates.
        }
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for CDN edge ${host}${path}`);
        }
        await sleep(pollMs);
    }
}

export interface CdnOriginInput {
    origin?: string;
    space?: string;
    region?: string;
    spaceRegion?: string;
    fallbackRegion?: string;
}

export function resolveCdnOrigin(input: CdnOriginInput): string {
    if (input.origin?.trim()) {
        return input.origin.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    }
    const region = input.region ?? input.spaceRegion ?? input.fallbackRegion;
    if (!input.space || !region) {
        throw new Error("CDN endpoint requires origin, or a space name plus a region");
    }
    return spaceOriginHostname(input.space, region);
}

export async function listCdnEndpoints(): Promise<CdnEndpoint[]> {
    return doList<CdnEndpoint>("/cdn/endpoints", "endpoints");
}

export async function getCdnEndpoint(id: string): Promise<CdnEndpoint> {
    const response = await doRequest<{ endpoint: CdnEndpoint }>({
        method: "GET",
        url: `/cdn/endpoints/${encodeURIComponent(id)}`
    });
    return response.endpoint;
}

export async function createCdnEndpoint(blueprint: CdnBlueprint): Promise<CdnEndpoint> {
    const response = await doRequest<{ endpoint: CdnEndpoint }>({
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

export async function deleteCdnEndpoint(id: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/cdn/endpoints/${encodeURIComponent(id)}`
    });
}

/** PUT only the mutable fields; omitted fields keep their live values. */
export async function updateCdnEndpoint(id: string, update: CdnUpdate): Promise<CdnEndpoint> {
    const response = await doRequest<{ endpoint: CdnEndpoint }>({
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
export async function purgeCdnCache(id: string, files?: string[]): Promise<void> {
    const data = files && files.length > 0 ? { files } : undefined;
    await doRequest<void>({
        method: "DELETE",
        url: `/cdn/endpoints/${encodeURIComponent(id)}/cache`,
        ...(data ? { data } : {})
    });
}
