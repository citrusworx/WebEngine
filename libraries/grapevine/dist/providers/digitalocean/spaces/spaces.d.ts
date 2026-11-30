import { type SpacesCredentialEnv, type SpacesCredentials } from "./client.js";
export { getSpacesCredentials, spacesCredentialsAreSet } from "./client.js";
export type SpaceAcl = "private" | "public-read";
export interface SpaceBucket {
    name: string;
    creation_date?: string;
}
export interface SpaceResource extends SpaceBucket {
    region: string;
    origin: string;
    acl?: SpaceAcl;
}
export interface SpaceBlueprint {
    name: string;
    region: string;
    acl?: SpaceAcl;
}
export interface SpaceCallOptions extends SpacesCredentialEnv {
    credentials?: SpacesCredentials;
}
export interface SpaceObject {
    key: string;
    size?: number;
    last_modified?: string;
    etag?: string;
}
export interface SpaceObjectList {
    objects: SpaceObject[];
    truncated: boolean;
    next_token?: string;
}
export interface ListSpaceObjectsOptions extends SpaceCallOptions {
    prefix?: string;
    max_keys?: number;
    continuation_token?: string;
}
export interface PutSpaceObjectOptions extends SpaceCallOptions {
    content_type?: string;
    acl?: SpaceAcl;
    cache_control?: string;
}
export interface SpaceObjectWrite {
    bucket: string;
    key: string;
    bytes: number;
    acl?: SpaceAcl;
    etag?: string;
}
/** `{name}.{region}.digitaloceanspaces.com` — the CDN `origin` hostname. */
export declare function spaceOriginHostname(name: string, region: string): string;
export declare function parseListBuckets(xml: string): SpaceBucket[];
export declare function parseListObjects(xml: string): SpaceObjectList;
/**
 * Read a bucket ACL XML document. `public-read` means the AllUsers group has
 * READ; anything else is treated as private.
 */
export declare function parseSpaceAcl(xml: string): SpaceAcl;
/**
 * GET / on `{region}.digitaloceanspaces.com`.
 * DigitalOcean documents this as listing every bucket in the account.
 * Requires a Spaces key with All (Buckets and Objects) permissions.
 */
export declare function listSpaces(region?: string, options?: SpaceCallOptions): Promise<SpaceBucket[]>;
/** PUT / on `{bucket}.{region}.digitaloceanspaces.com` with optional `x-amz-acl`. */
export declare function createSpace(blueprint: SpaceBlueprint, options?: SpaceCallOptions): Promise<SpaceResource>;
/**
 * PUT `/{key}` on the bucket host. `body` may be text or binary; the caller
 * supplies `content_type` (default `application/octet-stream`). An explicit
 * object `acl` is sent as `x-amz-acl`; omitted means the bucket default.
 */
export declare function putSpaceObject(bucket: string, region: string, key: string, body: string | Buffer, options?: PutSpaceObjectOptions): Promise<SpaceObjectWrite>;
/** GET `/?list-type=2` on the bucket host. */
export interface SpaceDeleteError {
    key: string;
    code?: string;
    message?: string;
}
export interface SpaceDeleteResult {
    deleted: string[];
    errors: SpaceDeleteError[];
}
export interface CopySpaceObjectOptions extends SpaceCallOptions {
    acl?: SpaceAcl;
    content_type?: string;
    cache_control?: string;
    metadata_directive?: "COPY" | "REPLACE";
}
export interface SpaceObjectCopy {
    bucket: string;
    key: string;
    etag?: string;
}
export interface PresignSpaceObjectOptions extends SpaceCallOptions {
    method?: "GET" | "PUT";
    expires_seconds?: number;
}
/**
 * DELETE multiple keys with the S3 multi-object Delete API. Content-MD5 is
 * required; the XML body is built here and signed.
 */
export declare function deleteSpaceObjects(bucket: string, region: string, keys: string[], options?: SpaceCallOptions): Promise<SpaceDeleteResult>;
/** PUT `/{destKey}` with `x-amz-copy-source` to copy within/between buckets. */
export declare function copySpaceObject(bucket: string, region: string, sourceKey: string, destinationKey: string, options?: CopySpaceObjectOptions): Promise<SpaceObjectCopy>;
/** Build a presigned GET (default) or PUT URL for an object. */
export declare function createSpacePresignedUrl(bucket: string, region: string, key: string, options?: PresignSpaceObjectOptions): string;
export declare function listSpaceObjects(bucket: string, region: string, options?: ListSpaceObjectsOptions): Promise<SpaceObjectList>;
/** DELETE `/{key}` on the bucket host. */
export declare function deleteSpaceObject(bucket: string, region: string, key: string, options?: SpaceCallOptions): Promise<void>;
/** GET `/?acl` and parse the bucket's canned ACL. */
export declare function getSpaceAcl(bucket: string, region: string, options?: SpaceCallOptions): Promise<SpaceAcl>;
/** PUT `/?acl` with `x-amz-acl`. */
export declare function putSpaceAcl(bucket: string, region: string, acl: SpaceAcl, options?: SpaceCallOptions): Promise<void>;
/**
 * DELETE / on the bucket host. The bucket must already be empty.
 * Grapevine does not empty it; delete objects explicitly first.
 */
export declare function deleteSpace(name: string, region: string, options?: SpaceCallOptions): Promise<void>;
