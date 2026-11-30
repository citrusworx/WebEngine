import { doList, doRequest } from "../client.js";
import { cleanPayload } from "../utilities.js";
export function volumeRegionSlug(volume) {
    if (!volume.region) {
        return "";
    }
    if (typeof volume.region === "string") {
        return volume.region;
    }
    return volume.region.slug ?? "";
}
export async function listVolumes() {
    return doList("/volumes", "volumes");
}
export async function getVolume(id) {
    const response = await doRequest({
        method: "GET",
        url: `/volumes/${id}`
    });
    return response.volume;
}
export async function createVolume(blueprint) {
    const response = await doRequest({
        method: "POST",
        url: "/volumes",
        data: cleanPayload(blueprint)
    });
    return response.volume;
}
export async function deleteVolume(id) {
    await doRequest({
        method: "DELETE",
        url: `/volumes/${id}`
    });
}
/** POST `attach`. A volume can be attached to one droplet at a time. */
export async function attachVolume(volumeId, dropletId, options = {}) {
    const response = await doRequest({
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
export async function detachVolume(volumeId, dropletId, options = {}) {
    const response = await doRequest({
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
export async function resizeVolume(volumeId, sizeGigabytes, options = {}) {
    const response = await doRequest({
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
export async function getVolumeAction(volumeId, actionId) {
    const response = await doRequest({
        method: "GET",
        url: `/volumes/${volumeId}/actions/${actionId}`
    });
    return response.action;
}
export async function listVolumeActions(volumeId) {
    const response = await doRequest({
        method: "GET",
        url: `/volumes/${volumeId}/actions`
    });
    return response.actions ?? [];
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/** Poll a volume action until `completed`; `errored` throws. */
export async function waitForVolumeAction(volumeId, actionId, options = {}) {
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
            throw new Error(`Timed out waiting for volume action ${actionId} (last status: ${current.status ?? "unknown"})`);
        }
        await sleep(pollMs);
        current = await getVolumeAction(volumeId, actionId);
    }
}
export async function listVolumeSnapshots(volumeId) {
    return doList(`/volumes/${volumeId}/snapshots`, "snapshots");
}
export async function createVolumeSnapshot(volumeId, name, tags) {
    const response = await doRequest({
        method: "POST",
        url: `/volumes/${volumeId}/snapshots`,
        data: cleanPayload({ name, tags })
    });
    return response.snapshot;
}
export async function getVolumeSnapshot(snapshotId) {
    const response = await doRequest({
        method: "GET",
        url: `/snapshots/${snapshotId}`
    });
    return response.snapshot;
}
export async function deleteVolumeSnapshot(snapshotId) {
    await doRequest({
        method: "DELETE",
        url: `/snapshots/${snapshotId}`
    });
}
//# sourceMappingURL=volumes.js.map