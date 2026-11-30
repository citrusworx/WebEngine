import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../client.js";
import {
    attachVolume,
    detachVolume,
    getVolumeAction,
    listVolumeActions,
    resizeVolume,
    waitForVolumeAction
} from "./volumes.js";

vi.mock("../client.js", () => ({
    doList: vi.fn(),
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

function action(overrides: Record<string, unknown> = {}) {
    return {
        id: 1,
        status: "in-progress",
        type: "attach_volume",
        resource_id: 42,
        resource_type: "volume",
        started_at: "2026-01-01T00:00:00Z",
        ...overrides
    };
}

describe("digitalocean volume day-two", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("attaches a volume to a droplet", async () => {
        mockedRequest.mockResolvedValueOnce({ action: action() });

        await expect(
            attachVolume("vol-1", 42, { region: "nyc3", tags: ["web"] })
        ).resolves.toEqual(action());
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "POST",
            url: "/volumes/vol-1/actions",
            data: { type: "attach", droplet_id: 42, region: "nyc3", tags: ["web"] }
        });
    });

    it("detaches a volume with or without a droplet id", async () => {
        mockedRequest.mockResolvedValueOnce({ action: action({ type: "detach_volume" }) });
        await detachVolume("vol-1", 42, { region: "nyc3" });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/volumes/vol-1/actions",
            data: { type: "detach", droplet_id: 42, region: "nyc3" }
        });

        mockedRequest.mockResolvedValueOnce({ action: action({ type: "detach_volume" }) });
        await detachVolume("vol-1", undefined, { region: "nyc3" });
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "POST",
            url: "/volumes/vol-1/actions",
            data: { type: "detach", region: "nyc3" }
        });
    });

    it("resizes a volume", async () => {
        mockedRequest.mockResolvedValueOnce({ action: action({ type: "resize_volume" }) });

        await resizeVolume("vol-1", 100, { region: "nyc3" });

        expect(mockedRequest).toHaveBeenCalledWith({
            method: "POST",
            url: "/volumes/vol-1/actions",
            data: { type: "resize", size_gigabytes: 100, region: "nyc3" }
        });
    });

    it("gets and lists volume actions", async () => {
        const one = action({ id: 7, status: "completed" });
        mockedRequest.mockResolvedValueOnce({ action: one });
        await expect(getVolumeAction("vol-1", 7)).resolves.toEqual(one);
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/volumes/vol-1/actions/7"
        });

        mockedRequest.mockResolvedValueOnce({ actions: [one] });
        await expect(listVolumeActions("vol-1")).resolves.toEqual([one]);
        expect(mockedRequest).toHaveBeenLastCalledWith({
            method: "GET",
            url: "/volumes/vol-1/actions"
        });

        mockedRequest.mockResolvedValueOnce({});
        await expect(listVolumeActions("vol-1")).resolves.toEqual([]);
    });

    it("waits for an action to complete and throws on errored", async () => {
        mockedRequest
            .mockResolvedValueOnce({ action: action({ id: 8, status: "in-progress" }) })
            .mockResolvedValueOnce({ action: action({ id: 8, status: "completed" }) });
        await expect(waitForVolumeAction("vol-1", 8, { pollMs: 0 })).resolves.toMatchObject({
            status: "completed"
        });

        mockedRequest.mockResolvedValueOnce({ action: action({ id: 9, status: "errored" }) });
        await expect(waitForVolumeAction("vol-1", 9, { pollMs: 0 })).rejects.toThrow(
            /Volume action 9 errored/
        );
    });
});
