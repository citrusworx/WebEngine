/** DigitalOcean allows only these CDN edge TTLs. */
export declare const CDN_TTL_VALUES: readonly [60, 600, 3600, 86400, 604800];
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
/**
 * Poll an edge hostname until it answers with a non-5xx HTTP status. This is a
 * network check against the CDN, not a DigitalOcean API call.
 */
export declare function waitForCdnEdge(endpoint: string, options?: WaitForCdnEdgeOptions): Promise<void>;
export interface CdnOriginInput {
    origin?: string;
    space?: string;
    region?: string;
    spaceRegion?: string;
    fallbackRegion?: string;
}
export declare function resolveCdnOrigin(input: CdnOriginInput): string;
export declare function listCdnEndpoints(): Promise<CdnEndpoint[]>;
export declare function getCdnEndpoint(id: string): Promise<CdnEndpoint>;
export declare function createCdnEndpoint(blueprint: CdnBlueprint): Promise<CdnEndpoint>;
export declare function deleteCdnEndpoint(id: string): Promise<void>;
/** PUT only the mutable fields; omitted fields keep their live values. */
export declare function updateCdnEndpoint(id: string, update: CdnUpdate): Promise<CdnEndpoint>;
/**
 * DELETE `/cache`. Passing no files purges the whole endpoint; passing files
 * purges only those paths.
 */
export declare function purgeCdnCache(id: string, files?: string[]): Promise<void>;
