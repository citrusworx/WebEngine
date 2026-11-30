import { DEFAULT_SPACES_LIST_REGION, spacesRequest, xmlTag } from "./client.js";
export { getSpacesCredentials, spacesCredentialsAreSet } from "./client.js";
function spaceCall(options) {
    return {
        credentials: options.credentials,
        accessKeyEnv: options.accessKeyEnv,
        secretKeyEnv: options.secretKeyEnv
    };
}
function objectPath(key) {
    const normalized = key.replace(/^\/+/, "");
    if (!normalized) {
        throw new Error("Space object key is required");
    }
    return `/${normalized}`;
}
function decodeXmlText(value) {
    return value
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}
/** `{name}.{region}.digitaloceanspaces.com` — the CDN `origin` hostname. */
export function spaceOriginHostname(name, region) {
    return `${name}.${region}.digitaloceanspaces.com`;
}
export function parseListBuckets(xml) {
    const blocks = xml.match(/<Bucket>[\s\S]*?<\/Bucket>/g) ?? [];
    const buckets = [];
    for (const block of blocks) {
        const name = xmlTag(block, "Name");
        if (!name) {
            continue;
        }
        buckets.push({ name, creation_date: xmlTag(block, "CreationDate") });
    }
    return buckets;
}
export function parseListObjects(xml) {
    const blocks = xml.match(/<Contents>[\s\S]*?<\/Contents>/g) ?? [];
    const objects = [];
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
export function parseSpaceAcl(xml) {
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
export async function listSpaces(region = process.env.DO_SPACES_REGION?.trim() || DEFAULT_SPACES_LIST_REGION, options = {}) {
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
export async function createSpace(blueprint, options = {}) {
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
export async function putSpaceObject(bucket, region, key, body, options = {}) {
    const headers = {
        "content-type": options.content_type ?? "application/octet-stream"
    };
    if (options.acl) {
        headers["x-amz-acl"] = options.acl;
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
export async function listSpaceObjects(bucket, region, options = {}) {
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
export async function deleteSpaceObject(bucket, region, key, options = {}) {
    await spacesRequest({
        method: "DELETE",
        region,
        bucket,
        path: objectPath(key),
        ...spaceCall(options)
    });
}
/** GET `/?acl` and parse the bucket's canned ACL. */
export async function getSpaceAcl(bucket, region, options = {}) {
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
export async function putSpaceAcl(bucket, region, acl, options = {}) {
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
export async function deleteSpace(name, region, options = {}) {
    await spacesRequest({
        method: "DELETE",
        region,
        bucket: name,
        credentials: options.credentials,
        accessKeyEnv: options.accessKeyEnv,
        secretKeyEnv: options.secretKeyEnv
    });
}
//# sourceMappingURL=spaces.js.map