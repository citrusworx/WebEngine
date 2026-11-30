import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";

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

export function volumeRegionSlug(volume: { region?: VolumeRegion | string }): string {
    if (!volume.region) {
        return "";
    }
    if (typeof volume.region === "string") {
        return volume.region;
    }
    return volume.region.slug ?? "";
}

export async function listVolumes(): Promise<Volume[]> {
    return doList<Volume>("/volumes", "volumes");
}

export async function getVolume(id: string): Promise<Volume> {
    const response = await doRequest<{ volume: Volume }>({
        method: "GET",
        url: `/volumes/${id}`
    });
    return response.volume;
}

export async function createVolume(blueprint: VolumeBlueprint): Promise<Volume> {
    const response = await doRequest<{ volume: Volume }>({
        method: "POST",
        url: "/volumes",
        data: cleanPayload(blueprint)
    });
    return response.volume;
}

export async function deleteVolume(id: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/volumes/${id}`
    });
}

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
export async function attachVolume(
    volumeId: string,
    dropletId: number,
    options: VolumeAttachOptions = {}
): Promise<VolumeAction> {
    const response = await doRequest<{ action: VolumeAction }>({
        method: "POST",
        url: `/volumes/${volumeId}/actions`,
        data: cleanPayload({
            type: "attach",
            droplet_id: dropletId,
            region: options.region,
            tags: options.tags
        })
    });
    return response.action;
}

/** POST `detach`. `dropletId` is optional for the by-id endpoint. */
export async function detachVolume(
    volumeId: string,
    dropletId?: number,
    options: VolumeDetachOptions = {}
): Promise<VolumeAction> {
    const response = await doRequest<{ action: VolumeAction }>({
        method: "POST",
        url: `/volumes/${volumeId}/actions`,
        data: cleanPayload({
            type: "detach",
            droplet_id: dropletId,
            region: options.region
        })
    });
    return response.action;
}

/** POST `resize`. DigitalOcean only allows growing a volume. */
export async function resizeVolume(
    volumeId: string,
    sizeGigabytes: number,
    options: VolumeResizeOptions = {}
): Promise<VolumeAction> {
    const response = await doRequest<{ action: VolumeAction }>({
        method: "POST",
        url: `/volumes/${volumeId}/actions`,
        data: cleanPayload({
            type: "resize",
            size_gigabytes: sizeGigabytes,
            region: options.region
        })
    });
    return response.action;
}

export async function getVolumeAction(
    volumeId: string,
    actionId: number
): Promise<VolumeAction> {
    const response = await doRequest<{ action: VolumeAction }>({
        method: "GET",
        url: `/volumes/${volumeId}/actions/${actionId}`
    });
    return response.action;
}

export async function listVolumeActions(volumeId: string): Promise<VolumeAction[]> {
    const response = await doRequest<{ actions?: VolumeAction[] }>({
        method: "GET",
        url: `/volumes/${volumeId}/actions`
    });
    return response.actions ?? [];
}

export interface WaitForVolumeActionOptions {
    timeoutMs?: number;
    pollMs?: number;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Poll a volume action until `completed`; `errored` throws. */
export async function waitForVolumeAction(
    volumeId: string,
    actionId: number,
    options: WaitForVolumeActionOptions = {}
): Promise<VolumeAction> {
    const timeoutMs = options.timeoutMs ?? 10 * 60 * 1000;
    const pollMs = options.pollMs ?? 5_000;
    const deadline = Date.now() + timeoutMs;
    let current = await getVolumeAction(volumeId, actionId);

    for (;;) {
        if (current.status === "completed") {
            return current;
        }
        if (current.status === "errored") {
            throw new Error(`Volume action ${actionId} errored`);
        }
        if (Date.now() > deadline) {
            throw new Error(
                `Timed out waiting for volume action ${actionId} (last status: ${current.status ?? "unknown"})`
            );
        }
        await sleep(pollMs);
        current = await getVolumeAction(volumeId, actionId);
    }
}

export async function listVolumeSnapshots(volumeId: string): Promise<VolumeSnapshot[]> {
    return doList<VolumeSnapshot>(`/volumes/${volumeId}/snapshots`, "snapshots");
}

export async function createVolumeSnapshot(volumeId: string, name: string, tags?: string[]): Promise<VolumeSnapshot> {
    const response = await doRequest<{ snapshot: VolumeSnapshot }>({
        method: "POST",
        url: `/volumes/${volumeId}/snapshots`,
        data: cleanPayload({ name, tags })
    });
    return response.snapshot;
}

export async function getVolumeSnapshot(snapshotId: string): Promise<VolumeSnapshot> {
    const response = await doRequest<{ snapshot: VolumeSnapshot }>({
        method: "GET",
        url: `/snapshots/${snapshotId}`
    });
    return response.snapshot;
}

export async function deleteVolumeSnapshot(snapshotId: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/snapshots/${snapshotId}`
    });
}
