import { parseYAML } from "../../../infrastructure/util/utilities.js";
import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";

export interface ImageBlueprint {
    name: string;
    url?: string;
    region?: string;
    distribution?: string;
    description?: string;
    tags?: string[];
}

export interface ImageBlueprintDocument {
    name?: string;
    distribution?: string;
    blueprint: {
        name: string;
        image: ImageBlueprint;
    };
}

export interface ImageResource {
    id: number;
    name: string;
    type?: string;
    distribution?: string;
    slug?: string | null;
    public?: boolean;
    regions?: string[];
    created_at?: string;
    min_disk_size?: number;
    size_gigabytes?: number;
    description?: string;
    tags?: string[];
    status?: string;
    error_message?: string;
}

/** Public distribution images for the offerings catalog. Follows pagination. */
export async function listPublicImages(): Promise<ImageResource[]> {
    return doList<ImageResource>("/images", "images", {
        type: "distribution",
        private: false
    });
}

/** Private images on the account, including custom imports and snapshots. */
export async function listPrivateImages(): Promise<ImageResource[]> {
    return doList<ImageResource>("/images", "images", { private: true });
}

export async function listAllImages(
    query: { type?: string; private?: boolean; tag_name?: string; per_page?: number; page?: number } = {}
): Promise<ImageResource[]> {
    const response = await doRequest<{ images: ImageResource[] }>({
        method: "GET",
        url: "/images",
        params: cleanPayload(query)
    });
    return response.images;
}

export async function createCustomImage(schematic: string | ImageBlueprint): Promise<ImageResource> {
    const payload =
        typeof schematic === "string"
            ? cleanPayload(parseYAML<ImageBlueprintDocument>(schematic).blueprint.image)
            : cleanPayload(schematic);
    const response = await doRequest<{ image: ImageResource }>({
        method: "POST",
        url: "/images",
        data: payload
    });
    return response.image;
}

export async function listExistingImage(imageId: string | number): Promise<ImageResource> {
    const response = await doRequest<{ image: ImageResource }>({
        method: "GET",
        url: `/images/${imageId}`
    });
    return response.image;
}

export async function updateImage(
    imageId: string | number,
    blueprint: Partial<ImageBlueprint>
): Promise<ImageResource> {
    const response = await doRequest<{ image: ImageResource }>({
        method: "PUT",
        url: `/images/${imageId}`,
        data: cleanPayload(blueprint)
    });
    return response.image;
}

export async function deleteImage(imageId: string | number): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/images/${imageId}`
    });
}

export interface WaitForImageOptions {
    timeoutMs?: number;
    pollMs?: number;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Poll a custom image import until `status` is `available`.
 * An `error_message`, `deleted`, or `retired` image throws immediately.
 */
export async function waitForImage(
    imageId: string | number,
    options: WaitForImageOptions = {}
): Promise<ImageResource> {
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
            throw new Error(
                `Timed out waiting for image ${imageId} to become available (last status: ${current.status ?? "unknown"})`
            );
        }
        await sleep(pollMs);
        current = await listExistingImage(imageId);
    }
}
