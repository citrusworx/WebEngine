import { parseYAML } from "../../../infrastructure/util/utilities.js";
import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
/** Public distribution images for the offerings catalog. Follows pagination. */
export async function listPublicImages() {
    return doList("/images", "images", {
        type: "distribution",
        private: false
    });
}
/** Private images on the account, including custom imports and snapshots. */
export async function listPrivateImages() {
    return doList("/images", "images", { private: true });
}
export async function listAllImages(query = {}) {
    const response = await doRequest({
        method: "GET",
        url: "/images",
        params: cleanPayload(query)
    });
    return response.images;
}
export async function createCustomImage(schematic) {
    const payload = typeof schematic === "string"
        ? cleanPayload(parseYAML(schematic).blueprint.image)
        : cleanPayload(schematic);
    const response = await doRequest({
        method: "POST",
        url: "/images",
        data: payload
    });
    return response.image;
}
export async function listExistingImage(imageId) {
    const response = await doRequest({
        method: "GET",
        url: `/images/${imageId}`
    });
    return response.image;
}
export async function updateImage(imageId, blueprint) {
    const response = await doRequest({
        method: "PUT",
        url: `/images/${imageId}`,
        data: cleanPayload(blueprint)
    });
    return response.image;
}
export async function deleteImage(imageId) {
    await doRequest({
        method: "DELETE",
        url: `/images/${imageId}`
    });
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * Poll a custom image import until `status` is `available`.
 * An `error_message`, `deleted`, or `retired` image throws immediately.
 */
export async function waitForImage(imageId, options = {}) {
    const timeoutMs = options.timeoutMs ?? 10 * 60 * 1000;
    const pollMs = options.pollMs ?? 5_000;
    const deadline = Date.now() + timeoutMs;
    let current = await listExistingImage(imageId);
    for (;;) {
        const status = current.status?.toLowerCase();
        if (status === "available") {
            return current;
        }
        if (current.error_message?.trim()) {
            throw new Error(`Image ${imageId} import failed: ${current.error_message.trim()}`);
        }
        if (status === "deleted" || status === "retired") {
            throw new Error(`Image ${imageId} is ${current.status}, not available`);
        }
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for image ${imageId} to become available (last status: ${current.status ?? "unknown"})`);
        }
        await sleep(pollMs);
        current = await listExistingImage(imageId);
    }
}
//# sourceMappingURL=images.js.map