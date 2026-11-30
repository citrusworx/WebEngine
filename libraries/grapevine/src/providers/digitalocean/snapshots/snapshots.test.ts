import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../client.js";
import {
    createDropletSnapshot,
    createDropletSnapshotAndWait,
    waitForDropletAction
} from "./snapshots.js";

vi.mock("../client.js", () => ({
    doList: vi.fn(),
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

describe("digitalocean droplet snapshots", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("creates a snapshot action", async () => {
        mockedRequest.mockResolvedValueOnce({
            action: { id: 9, status: "in-progress", type: "snapshot" }
        });

        await expect(createDropletSnapshot(42, "before-upgrade")).resolves.toMatchObject({
            id: 9,
            type: "snapshot"
        });
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "POST",
            url: "/droplets/42/actions",
            data: { type: "snapshot", name: "before-upgrade" }
        });
    });

    it("polls an action until completion and throws on errored", async () => {
        mockedRequest
            .mockResolvedValueOnce({ action: { id: 9, status: "in-progress" } })
            .mockResolvedValueOnce({ action: { id: 9, status: "completed" } });
        await expect(waitForDropletAction(42, 9, { pollMs: 0 })).resolves.toMatchObject({
            status: "completed"
        });

        mockedRequest.mockResolvedValueOnce({ action: { id: 10, status: "errored" } });
        await expect(waitForDropletAction(42, 10, { pollMs: 0 })).rejects.toThrow(
            /Droplet action 10 errored/
        );
    });

    it("creates a snapshot and waits for its action", async () => {
        mockedRequest
            .mockResolvedValueOnce({ action: { id: 11, status: "in-progress" } })
            .mockResolvedValueOnce({ action: { id: 11, status: "completed" } });

        await expect(
            createDropletSnapshotAndWait(42, "nightly", { pollMs: 0 })
        ).resolves.toMatchObject({ id: 11, status: "completed" });
    });
});
