import { beforeEach, describe, expect, it, vi } from "vitest";
import { DigitalOceanError, doRequest, doRequestBuffer, doRequestText } from "../client.js";
import {
    getCustomerBalance,
    getInvoiceCsv,
    getInvoicePdf,
    getInvoiceSummary,
    listBillingHistory
} from "./billing.js";

vi.mock("../client.js", async (importOriginal) => {
    const actual = await importOriginal<typeof import("../client.js")>();
    return {
        ...actual,
        doRequest: vi.fn(),
        doRequestBuffer: vi.fn(),
        doRequestText: vi.fn()
    };
});

const mockedRequest = vi.mocked(doRequest);
const mockedBuffer = vi.mocked(doRequestBuffer);
const mockedText = vi.mocked(doRequestText);

describe("digitalocean billing extras", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("downloads an invoice PDF", async () => {
        const pdf = Buffer.from("%PDF-1.4");
        mockedBuffer.mockResolvedValueOnce(pdf);

        await expect(getInvoicePdf("inv-1")).resolves.toEqual(pdf);
        expect(mockedBuffer).toHaveBeenCalledWith({
            method: "GET",
            url: "/customers/my/invoices/inv-1/pdf",
            headers: { Accept: "application/pdf" }
        });
    });

    it("downloads an invoice CSV", async () => {
        mockedText.mockResolvedValueOnce("product,amount\nSpaces,1.00\n");

        await expect(getInvoiceCsv("inv-1")).resolves.toContain("Spaces");
        expect(mockedText).toHaveBeenCalledWith({
            method: "GET",
            url: "/customers/my/invoices/inv-1/csv",
            headers: { Accept: "text/csv" }
        });
    });

    it("gets an invoice summary", async () => {
        const summary = { invoice_uuid: "inv-1", amount: "27.13" };
        mockedRequest.mockResolvedValueOnce(summary);

        await expect(getInvoiceSummary("inv-1")).resolves.toEqual(summary);
        expect(mockedRequest).toHaveBeenCalledWith({
            method: "GET",
            url: "/customers/my/invoices/inv-1/summary"
        });
    });

    it("explains a 403 as a team-role/organization billing restriction", async () => {
        mockedRequest.mockRejectedValueOnce(
            new DigitalOceanError("Forbidden", { status: 403, id: "forbidden", requestId: "req-1" })
        );

        await expect(getCustomerBalance()).rejects.toThrow(/Owner\/Biller/);
    });

    it("lists billing history across pages", async () => {
        mockedRequest
            .mockResolvedValueOnce({
                billing_history: [{ type: "Invoice", amount: "12.34" }],
                links: {
                    pages: {
                        next: "https://api.digitalocean.com/v2/customers/my/billing_history?page=2"
                    }
                }
            })
            .mockResolvedValueOnce({
                billing_history: [{ type: "Payment", amount: "-12.34" }]
            });

        await expect(listBillingHistory()).resolves.toEqual([
            { type: "Invoice", amount: "12.34" },
            { type: "Payment", amount: "-12.34" }
        ]);
        expect(mockedRequest).toHaveBeenNthCalledWith(2, {
            method: "GET",
            url: "/customers/my/billing_history?page=2",
            params: undefined
        });
    });
});
