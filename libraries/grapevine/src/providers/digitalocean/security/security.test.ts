import { beforeEach, describe, expect, it, vi } from "vitest";
import { doRequest } from "../client.js";
import { runSecurityScanAndWait, waitForSecurityScan } from "./security.js";

vi.mock("../client.js", () => ({
    doRequest: vi.fn()
}));

const mockedRequest = vi.mocked(doRequest);

describe("digitalocean security scan wait", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("polls until the scan completes", async () => {
        mockedRequest
            .mockResolvedValueOnce({ scan: { id: "scan-1", status: "IN_PROGRESS" } })
            .mockResolvedValueOnce({ scan: { id: "scan-1", status: "COMPLETED" } });

        await expect(waitForSecurityScan("scan-1", { pollMs: 0 })).resolves.toMatchObject({
            status: "COMPLETED"
        });
    });

    it("throws on a terminal failure status", async () => {
        mockedRequest.mockResolvedValueOnce({ scan: { id: "scan-1", status: "FAILED" } });

        await expect(waitForSecurityScan("scan-1", { pollMs: 0 })).rejects.toThrow(
            /Security scan scan-1 ended with FAILED/
        );
    });

    it("starts a scan and waits for it", async () => {
        mockedRequest
            .mockResolvedValueOnce({ scan: { id: "scan-2", status: "IN_PROGRESS" } })
            .mockResolvedValueOnce({ scan: { id: "scan-2", status: "COMPLETED" } });

        await expect(runSecurityScanAndWait({ pollMs: 0 })).resolves.toMatchObject({
            id: "scan-2",
            status: "COMPLETED"
        });
        expect(mockedRequest).toHaveBeenNthCalledWith(1, {
            method: "POST",
            url: "/security/scans"
        });
    });
});
