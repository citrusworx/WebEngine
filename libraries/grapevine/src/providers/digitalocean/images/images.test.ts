import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../client.js";
import { waitForImage } from "./images.js";

vi.mock("../client.js", () => ({
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

describe("digitalocean image wait", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("polls until the image is available", async () => {
        mockedRequest
            .mockResolvedValueOnce({ image: { id: 7, name: "base", status: "NEW" } })
            .mockResolvedValueOnce({ image: { id: 7, name: "base", status: "pending" } })
            .mockResolvedValueOnce({ image: { id: 7, name: "base", status: "available" } });

        await expect(waitForImage(7, { pollMs: 0 })).resolves.toMatchObject({
            id: 7,
            status: "available"
        });
        expect(mockedRequest).toHaveBeenCalledTimes(3);
    });

    it("throws immediately when the import reported an error", async () => {
        mockedRequest.mockResolvedValueOnce({
            image: { id: 7, name: "base", status: "NEW", error_message: "unsupported format" }
        });

        await expect(waitForImage(7, { pollMs: 0 })).rejects.toThrow(
            /Image 7 import failed: unsupported format/
        );
    });

    it("throws when the image is deleted or retired", async () => {
        mockedRequest.mockResolvedValueOnce({
            image: { id: 7, name: "base", status: "deleted" }
        });

        await expect(waitForImage(7, { pollMs: 0 })).rejects.toThrow(/is deleted, not available/);
    });
});
