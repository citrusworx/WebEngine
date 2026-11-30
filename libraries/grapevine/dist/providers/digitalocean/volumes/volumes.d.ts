export interface VolumeRegion {
    slug: string;
    name?: string;
    available?: boolean;
}
export interface VolumeBlueprint {
    name: string;
    region: string;
    size_gigabytes: number;
    description?: string;
    filesystem_type?: "ext4" | "xfs" | string;
    filesystem_label?: string;
    tags?: string[];
}
export interface Volume {
    id: string;
    name: string;
    region: VolumeRegion | string;
    size_gigabytes: number;
    description?: string;
    droplet_ids?: number[];
    filesystem_type?: string;
    filesystem_label?: string;
    tags?: string[];
    created_at?: string;
}
export interface VolumeSnapshot {
    id: string;
    name: string;
    regions?: string[];
    created_at?: string;
    resource_id?: string;
    resource_type?: string;
    min_disk_size?: number;
    size_gigabytes?: number;
    tags?: string[];
}
export declare function volumeRegionSlug(volume: {
    region?: VolumeRegion | string;
}): string;
export declare function listVolumes(): Promise<Volume[]>;
export declare function getVolume(id: string): Promise<Volume>;
export declare function createVolume(blueprint: VolumeBlueprint): Promise<Volume>;
export declare function deleteVolume(id: string): Promise<void>;
export interface VolumeAction {
    id: number;
    status: "in-progress" | "completed" | "errored" | string;
    type: string;
    started_at?: string;
    completed_at?: string | null;
    resource_id?: number | null;
    resource_type?: string;
    region?: VolumeRegion | string;
}
export interface VolumeAttachOptions {
    region?: string;
    tags?: string[];
}
export interface VolumeDetachOptions {
    region?: string;
}
export interface VolumeResizeOptions {
    region?: string;
}
/** POST `attach`. A volume can be attached to one droplet at a time. */
export declare function attachVolume(volumeId: string, dropletId: number, options?: VolumeAttachOptions): Promise<VolumeAction>;
/** POST `detach`. `dropletId` is optional for the by-id endpoint. */
export declare function detachVolume(volumeId: string, dropletId?: number, options?: VolumeDetachOptions): Promise<VolumeAction>;
/** POST `resize`. DigitalOcean only allows growing a volume. */
export declare function resizeVolume(volumeId: string, sizeGigabytes: number, options?: VolumeResizeOptions): Promise<VolumeAction>;
export declare function getVolumeAction(volumeId: string, actionId: number): Promise<VolumeAction>;
export declare function listVolumeActions(volumeId: string): Promise<VolumeAction[]>;
export interface WaitForVolumeActionOptions {
    timeoutMs?: number;
    pollMs?: number;
}
/** Poll a volume action until `completed`; `errored` throws. */
export declare function waitForVolumeAction(volumeId: string, actionId: number, options?: WaitForVolumeActionOptions): Promise<VolumeAction>;
export declare function listVolumeSnapshots(volumeId: string): Promise<VolumeSnapshot[]>;
export declare function createVolumeSnapshot(volumeId: string, name: string, tags?: string[]): Promise<VolumeSnapshot>;
export declare function getVolumeSnapshot(snapshotId: string): Promise<VolumeSnapshot>;
export declare function deleteVolumeSnapshot(snapshotId: string): Promise<void>;
