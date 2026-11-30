import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { waitForCdnEdge } from "./cdn.js";

vi.mock("axios", () => ({
    default: { request: vi.fn() }
}));

const mockedAxios = vi.mocked(axios);

describe("cdn edge wait", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns when the edge answers with a non-5xx status", async () => {
        mockedAxios.request.mockResolvedValueOnce({ status: 200 });

        await expect(waitForCdnEdge("assets.example.com", { pollMs: 0 })).resolves.toBeUndefined();
        expect(mockedAxios.request).toHaveBeenCalledWith(
            expect.objectContaining({
                method: "GET",
                url: "https://assets.example.com/",
                validateStatus: expect.any(Function)
            })
        );
    });

    it("keeps polling through 5xx responses", async () => {
        mockedAxios.request
            .mockResolvedValueOnce({ status: 503 })
            .mockResolvedValueOnce({ status: 404 });

        await expect(
            waitForCdnEdge("https://assets.example.com", { path: "/index.html", pollMs: 0 })
        ).resolves.toBeUndefined();
        expect(mockedAxios.request).toHaveBeenCalledTimes(2);
        expect(mockedAxios.request).toHaveBeenLastCalledWith(
            expect.objectContaining({ url: "https://assets.example.com/index.html" })
        );
    });

    it("times out while the edge stays unavailable", async () => {
        mockedAxios.request.mockResolvedValue({ status: 503 });

        await expect(
            waitForCdnEdge("assets.example.com", { pollMs: 0, timeoutMs: 0 })
        ).rejects.toThrow(/Timed out waiting for CDN edge assets.example.com/);
    });
});
