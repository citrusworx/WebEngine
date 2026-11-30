import { type SpaceCallOptions } from "./spaces.js";
export interface SpaceSyncOptions extends SpaceCallOptions {
    prefix?: string;
    /** Delete remote keys under the prefix that are not present locally. */
    delete?: boolean;
    cache_control?: string;
}
export interface SpaceSyncResult {
    uploaded: number;
    deleted: number;
}
export declare function contentTypeForPath(file: string): string;
/**
 * Upload every file under `dir` to a Space. Keys are the relative path with
 * forward slashes, prefixed by `options.prefix`. With `delete: true`, remote
 * keys under the prefix that are absent locally are removed.
 */
export declare function syncSpaceDirectory(bucket: string, region: string, dir: string, options?: SpaceSyncOptions): Promise<SpaceSyncResult>;
