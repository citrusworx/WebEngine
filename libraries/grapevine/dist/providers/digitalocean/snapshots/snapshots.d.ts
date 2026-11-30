import type { VolumeSnapshot } from "../volumes/volumes.js";
export type AccountSnapshot = VolumeSnapshot;
export declare function listAccountSnapshots(resourceType?: "droplet" | "volume"): Promise<AccountSnapshot[]>;
export declare function getAccountSnapshot(snapshotId: string): Promise<AccountSnapshot>;
export declare function deleteAccountSnapshot(snapshotId: string): Promise<void>;
export interface DropletSnapshotAction {
    id: number;
    status?: "in-progress" | "completed" | "errored" | string;
    type?: string;
    started_at?: string;
    completed_at?: string | null;
    resource_id?: number | null;
    resource_type?: string;
    region?: {
        slug?: string;
    } | string;
}
export interface WaitForDropletActionOptions {
    timeoutMs?: number;
    pollMs?: number;
}
/** POST a `snapshot` action for a droplet. */
export declare function createDropletSnapshot(dropletId: number, name: string): Promise<DropletSnapshotAction>;
export declare function getDropletAction(dropletId: number, actionId: number): Promise<DropletSnapshotAction>;
/** Poll an action until `completed`; `errored` throws. */
export declare function waitForDropletAction(dropletId: number, actionId: number, options?: WaitForDropletActionOptions): Promise<DropletSnapshotAction>;
/** Create a droplet snapshot and wait for the action to complete. */
export declare function createDropletSnapshotAndWait(dropletId: number, name: string, options?: WaitForDropletActionOptions): Promise<DropletSnapshotAction>;
