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
export declare function listPublicImages(): Promise<ImageResource[]>;
/** Private images on the account, including custom imports and snapshots. */
export declare function listPrivateImages(): Promise<ImageResource[]>;
export declare function listAllImages(query?: {
    type?: string;
    private?: boolean;
    tag_name?: string;
    per_page?: number;
    page?: number;
}): Promise<ImageResource[]>;
export declare function createCustomImage(schematic: string | ImageBlueprint): Promise<ImageResource>;
export declare function listExistingImage(imageId: string | number): Promise<ImageResource>;
export declare function updateImage(imageId: string | number, blueprint: Partial<ImageBlueprint>): Promise<ImageResource>;
export declare function deleteImage(imageId: string | number): Promise<void>;
export interface WaitForImageOptions {
    timeoutMs?: number;
    pollMs?: number;
}
/**
 * Poll a custom image import until `status` is `available`.
 * An `error_message`, `deleted`, or `retired` image throws immediately.
 */
export declare function waitForImage(imageId: string | number, options?: WaitForImageOptions): Promise<ImageResource>;
