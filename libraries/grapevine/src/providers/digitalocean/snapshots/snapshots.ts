import { doList, doRequest } from "../client.js";
import type { VolumeSnapshot } from "../volumes/volumes.js";

export type AccountSnapshot = VolumeSnapshot;

export async function listAccountSnapshots(
    resourceType?: "droplet" | "volume"
): Promise<AccountSnapshot[]> {
    return doList<AccountSnapshot>("/snapshots", "snapshots", resourceType ? { resource_type: resourceType } : undefined);
}

export async function getAccountSnapshot(snapshotId: string): Promise<AccountSnapshot> {
    const response = await doRequest<{ snapshot: AccountSnapshot }>({
        method: "GET",
        url: `/snapshots/${snapshotId}`
    });
    return response.snapshot;
}

export async function deleteAccountSnapshot(snapshotId: string): Promise<void> {
    await doRequest<void>({
        method: "DELETE",
        url: `/snapshots/${snapshotId}`
    });
}

export interface DropletSnapshotAction {
    id: number;
    status?: "in-progress" | "completed" | "errored" | string;
    type?: string;
    started_at?: string;
    completed_at?: string | null;
    resource_id?: number | null;
    resource_type?: string;
    region?: { slug?: string } | string;
}

export interface WaitForDropletActionOptions {
    timeoutMs?: number;
    pollMs?: number;
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/** POST a `snapshot` action for a droplet. */
export async function createDropletSnapshot(
    dropletId: number,
    name: string
): Promise<DropletSnapshotAction> {
    const response = await doRequest<{ action: DropletSnapshotAction }>({
        method: "POST",
        url: `/droplets/${dropletId}/actions`,
        data: { type: "snapshot", name }
    });
    return response.action;
}

export async function getDropletAction(
    dropletId: number,
    actionId: number
): Promise<DropletSnapshotAction> {
    const response = await doRequest<{ action: DropletSnapshotAction }>({
        method: "GET",
        url: `/droplets/${dropletId}/actions/${actionId}`
    });
    return response.action;
}

/** Poll an action until `completed`; `errored` throws. */
export async function waitForDropletAction(
    dropletId: number,
    actionId: number,
    options: WaitForDropletActionOptions = {}
): Promise<DropletSnapshotAction> {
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
            throw new Error(
                `Timed out waiting for droplet action ${actionId} (last status: ${current.status ?? "unknown"})`
            );
        }
        await sleep(pollMs);
        current = await getDropletAction(dropletId, actionId);
    }
}

/** Create a droplet snapshot and wait for the action to complete. */
export async function createDropletSnapshotAndWait(
    dropletId: number,
    name: string,
    options: WaitForDropletActionOptions = {}
): Promise<DropletSnapshotAction> {
    const action = await createDropletSnapshot(dropletId, name);
    return waitForDropletAction(dropletId, action.id, options);
}
