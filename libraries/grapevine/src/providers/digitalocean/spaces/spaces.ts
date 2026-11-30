import {
    getSpacesCredentials,
    DEFAULT_SPACES_LIST_REGION,
    spacesRequest,
    xmlTag,
    type SpacesCredentialEnv,
    type SpacesCredentials
} from "./client.js";
import { presignSpacesUrl } from "./sigv4.js";
import { createHash } from "node:crypto";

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

function spaceCall(options: SpaceCallOptions): {
    credentials?: SpacesCredentials;
    accessKeyEnv?: string;
    secretKeyEnv?: string;
} {
    return {
        credentials: options.credentials,
        accessKeyEnv: options.accessKeyEnv,
        secretKeyEnv: options.secretKeyEnv
    };
}

function objectPath(key: string): string {
    const normalized = key.replace(/^\/+/, "");
    if (!normalized) {
        throw new Error("Space object key is required");
    }
    return `/${normalized}`;
}

function decodeXmlText(value: string): string {
    return value
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

function encodeXmlText(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/** `{name}.{region}.digitaloceanspaces.com` — the CDN `origin` hostname. */
export function spaceOriginHostname(name: string, region: string): string {
    return `${name}.${region}.digitaloceanspaces.com`;
}

export function parseListBuckets(xml: string): SpaceBucket[] {    const blocks = xml.match(/<Bucket>[\s\S]*?<\/Bucket>/g) ?? [];
    const buckets: SpaceBucket[] = [];
    for (const block of blocks) {
        const name = xmlTag(block, "Name");
        if (!name) {
            continue;
        }
        buckets.push({ name, creation_date: xmlTag(block, "CreationDate") });
    }
    return buckets;
}

export function parseListObjects(xml: string): SpaceObjectList {
    const blocks = xml.match(/<Contents>[\s\S]*?<\/Contents>/g) ?? [];
    const objects: SpaceObject[] = [];
    for (const block of blocks) {
        const key = xmlTag(block, "Key");
        if (!key) {
            continue;
        }
        const size = xmlTag(block, "Size");
        const lastModified = xmlTag(block, "LastModified");
        const etag = xmlTag(block, "ETag");
        objects.push({
            key: decodeXmlText(key),
            ...(size ? { size: Number(size) } : {}),
            ...(lastModified ? { last_modified: lastModified } : {}),
            ...(etag ? { etag: decodeXmlText(etag).replace(/^"|"$/g, "") } : {})
        });
    }
    const next = xmlTag(xml, "NextContinuationToken");
    return {
        objects,
        truncated: xmlTag(xml, "IsTruncated") === "true",
        ...(next ? { next_token: decodeXmlText(next) } : {})
    };
}

/**
 * Read a bucket ACL XML document. `public-read` means the AllUsers group has
 * READ; anything else is treated as private.
 */
export function parseSpaceAcl(xml: string): SpaceAcl {
    const grants = xml.match(/<Grant>[\s\S]*?<\/Grant>/g) ?? [];
    for (const grant of grants) {
        const uri = xmlTag(grant, "URI");
        const permission = xmlTag(grant, "Permission");
        if (uri?.endsWith("/global/AllUsers") && permission === "READ") {
            return "public-read";
        }
    }
    return "private";
}

/**
 * GET / on `{region}.digitaloceanspaces.com`.
 * DigitalOcean documents this as listing every bucket in the account.
 * Requires a Spaces key with All (Buckets and Objects) permissions.
 */
export async function listSpaces(
    region = process.env.DO_SPACES_REGION?.trim() || DEFAULT_SPACES_LIST_REGION,
    options: SpaceCallOptions = {}
): Promise<SpaceBucket[]> {
    const response = await spacesRequest({
        method: "GET",
        region,
        credentials: options.credentials,
        accessKeyEnv: options.accessKeyEnv,
        secretKeyEnv: options.secretKeyEnv
    });
    return parseListBuckets(response.body);
}

/** PUT / on `{bucket}.{region}.digitaloceanspaces.com` with optional `x-amz-acl`. */
export async function createSpace(blueprint: SpaceBlueprint, options: SpaceCallOptions = {}): Promise<SpaceResource> {
    const acl = blueprint.acl ?? "private";
    await spacesRequest({
        method: "PUT",
        region: blueprint.region,
        bucket: blueprint.name,
        headers: { "x-amz-acl": acl },
        credentials: options.credentials,
        accessKeyEnv: options.accessKeyEnv,
        secretKeyEnv: options.secretKeyEnv
    });
    return {
        name: blueprint.name,
        region: blueprint.region,
        origin: spaceOriginHostname(blueprint.name, blueprint.region),
        acl
    };
}

/**
 * PUT `/{key}` on the bucket host. `body` may be text or binary; the caller
 * supplies `content_type` (default `application/octet-stream`). An explicit
 * object `acl` is sent as `x-amz-acl`; omitted means the bucket default.
 */
export async function putSpaceObject(
    bucket: string,
    region: string,
    key: string,
    body: string | Buffer,
    options: PutSpaceObjectOptions = {}
): Promise<SpaceObjectWrite> {
    const headers: Record<string, string> = {
        "content-type": options.content_type ?? "application/octet-stream"
    };
    if (options.acl) {
        headers["x-amz-acl"] = options.acl;
    }
    if (options.cache_control) {
        headers["cache-control"] = options.cache_control;
    }
    const response = await spacesRequest({
        method: "PUT",
        region,
        bucket,
        path: objectPath(key),
        headers,
        body,
        ...spaceCall(options)
    });
    const etag = response.headers.etag;
    return {
        bucket,
        key: key.replace(/^\/+/, ""),
        bytes: Buffer.byteLength(body),
        ...(options.acl ? { acl: options.acl } : {}),
        ...(etag ? { etag: etag.replace(/^"|"$/g, "") } : {})
    };
}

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
export async function deleteSpaceObjects(
    bucket: string,
    region: string,
    keys: string[],
    options: SpaceCallOptions = {}
): Promise<SpaceDeleteResult> {
    if (keys.length === 0) {
        return { deleted: [], errors: [] };
    }
    const body = `<Delete>${keys
        .map((key) => `<Object><Key>${encodeXmlText(key)}</Key></Object>`)
        .join("")}</Delete>`;
    const md5 = createHash("md5").update(body).digest("base64");
    const response = await spacesRequest({
        method: "POST",
        region,
        bucket,
        query: { delete: "" },
        headers: {
            "content-md5": md5,
            "content-type": "application/xml"
        },
        body,
        ...spaceCall(options)
    });

    const deleted: string[] = [];
    for (const block of response.body.match(/<Deleted>[\s\S]*?<\/Deleted>/g) ?? []) {
        const key = xmlTag(block, "Key");
        if (key) {
            deleted.push(decodeXmlText(key));
        }
    }
    const errors: SpaceDeleteError[] = [];
    for (const block of response.body.match(/<Error>[\s\S]*?<\/Error>/g) ?? []) {
        const key = xmlTag(block, "Key");
        if (!key) {
            continue;
        }
        errors.push({
            key: decodeXmlText(key),
            ...(xmlTag(block, "Code") ? { code: xmlTag(block, "Code") } : {}),
            ...(xmlTag(block, "Message") ? { message: xmlTag(block, "Message") } : {})
        });
    }
    return { deleted, errors };
}

function copySource(bucket: string, key: string): string {
    const encoded = key
        .replace(/^\/+/, "")
        .split("/")
        .map((segment) => encodeURIComponent(segment))
        .join("/");
    return `/${bucket}/${encoded}`;
}

/** PUT `/{destKey}` with `x-amz-copy-source` to copy within/between buckets. */
export async function copySpaceObject(
    bucket: string,
    region: string,
    sourceKey: string,
    destinationKey: string,
    options: CopySpaceObjectOptions = {}
): Promise<SpaceObjectCopy> {
    const headers: Record<string, string> = {
        "x-amz-copy-source": copySource(bucket, sourceKey)
    };
    if (options.acl) {
        headers["x-amz-acl"] = options.acl;
    }
    if (options.content_type) {
        headers["content-type"] = options.content_type;
    }
    if (options.cache_control) {
        headers["cache-control"] = options.cache_control;
    }
    if (options.metadata_directive) {
        headers["x-amz-metadata-directive"] = options.metadata_directive;
    }
    const response = await spacesRequest({
        method: "PUT",
        region,
        bucket,
        path: objectPath(destinationKey),
        headers,
        ...spaceCall(options)
    });
    const etag = xmlTag(response.body, "ETag");
    return {
        bucket,
        key: destinationKey.replace(/^\/+/, ""),
        ...(etag ? { etag: decodeXmlText(etag).replace(/^"|"$/g, "") } : {})
    };
}

/** Build a presigned GET (default) or PUT URL for an object. */
export function createSpacePresignedUrl(
    bucket: string,
    region: string,
    key: string,
    options: PresignSpaceObjectOptions = {}
): string {
    const credentials =
        options.credentials ??
        getSpacesCredentials({
            accessKeyEnv: options.accessKeyEnv,
            secretKeyEnv: options.secretKeyEnv
        });
    return presignSpacesUrl({
        method: options.method ?? "GET",
        host: spaceOriginHostname(bucket, region),
        path: objectPath(key),
        expiresSeconds: options.expires_seconds,
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
        region
    });
}

export async function listSpaceObjects(
    bucket: string,
    region: string,
    options: ListSpaceObjectsOptions = {}
): Promise<SpaceObjectList> {
    const response = await spacesRequest({
        method: "GET",
        region,
        bucket,
        query: {
            "list-type": "2",
            prefix: options.prefix,
            "max-keys": options.max_keys === undefined ? undefined : String(options.max_keys),
            "continuation-token": options.continuation_token
        },
        ...spaceCall(options)
    });
    return parseListObjects(response.body);
}

/** DELETE `/{key}` on the bucket host. */
export async function deleteSpaceObject(
    bucket: string,
    region: string,
    key: string,
    options: SpaceCallOptions = {}
): Promise<void> {
    await spacesRequest({
        method: "DELETE",
        region,
        bucket,
        path: objectPath(key),
        ...spaceCall(options)
    });
}

/** GET `/?acl` and parse the bucket's canned ACL. */
export async function getSpaceAcl(
    bucket: string,
    region: string,
    options: SpaceCallOptions = {}
): Promise<SpaceAcl> {
    const response = await spacesRequest({
        method: "GET",
        region,
        bucket,
        query: { acl: "" },
        ...spaceCall(options)
    });
    return parseSpaceAcl(response.body);
}

/** PUT `/?acl` with `x-amz-acl`. */
export async function putSpaceAcl(
    bucket: string,
    region: string,
    acl: SpaceAcl,
    options: SpaceCallOptions = {}
): Promise<void> {
    await spacesRequest({
        method: "PUT",
        region,
        bucket,
        query: { acl: "" },
        headers: { "x-amz-acl": acl },
        ...spaceCall(options)
    });
}

/**
 * DELETE / on the bucket host. The bucket must already be empty.
 * Grapevine does not empty it; delete objects explicitly first.
 */
export async function deleteSpace(name: string, region: string, options: SpaceCallOptions = {}): Promise<void> {
    await spacesRequest({
        method: "DELETE",
        region,
        bucket: name,
        credentials: options.credentials,
        accessKeyEnv: options.accessKeyEnv,
        secretKeyEnv: options.secretKeyEnv
    });
}
