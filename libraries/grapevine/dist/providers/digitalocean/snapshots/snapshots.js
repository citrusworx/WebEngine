import { doList, doRequest } from "../client.js";
export async function listAccountSnapshots(resourceType) {
    return doList("/snapshots", "snapshots", resourceType ? { resource_type: resourceType } : undefined);
}
export async function getAccountSnapshot(snapshotId) {
    const response = await doRequest({
        method: "GET",
        url: `/snapshots/${snapshotId}`
    });
    return response.snapshot;
}
export async function deleteAccountSnapshot(snapshotId) {
    await doRequest({
        method: "DELETE",
        url: `/snapshots/${snapshotId}`
    });
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/** POST a `snapshot` action for a droplet. */
export async function createDropletSnapshot(dropletId, name) {
    const response = await doRequest({
        method: "POST",
        url: `/droplets/${dropletId}/actions`,
        data: { type: "snapshot", name }
    });
    return response.action;
}
export async function getDropletAction(dropletId, actionId) {
    const response = await doRequest({
        method: "GET",
        url: `/droplets/${dropletId}/actions/${actionId}`
    });
    return response.action;
}
/** Poll an action until `completed`; `errored` throws. */
export async function waitForDropletAction(dropletId, actionId, options = {}) {
    const timeoutMs = options.timeoutMs ?? 10 * 60 * 1000;
    const pollMs = options.pollMs ?? 5_000;
    const deadline = Date.now() + timeoutMs;
    let current = await getDropletAction(dropletId, actionId);
    for (;;) {
        const status = current.status?.toLowerCase();
        if (status === "completed") {
            return current;
        }
        if (status === "errored") {
            throw new Error(`Droplet action ${actionId} errored`);
        }
        if (Date.now() > deadline) {
            throw new Error(`Timed out waiting for droplet action ${actionId} (last status: ${current.status ?? "unknown"})`);
        }
        await sleep(pollMs);
        current = await getDropletAction(dropletId, actionId);
    }
}
/** Create a droplet snapshot and wait for the action to complete. */
export async function createDropletSnapshotAndWait(dropletId, name, options = {}) {
    const action = await createDropletSnapshot(dropletId, name);
    return waitForDropletAction(dropletId, action.id, options);
}
//# sourceMappingURL=snapshots.js.map