/**
 * Opt-in live billing read contract (no resources created).
 *
 *   GRAPEVINE_LIVE=1 GRAPEVINE_LIVE_BILLING=1 \
 *   yarn workspace @citrusworx/grapevine test:live:billing
 */
import { beforeAll, describe, expect, it } from "vitest";
import { DigitalOceanError } from "../providers/digitalocean/client.js";
import {
    getInvoiceCsv,
    getInvoicePdf,
    getInvoiceSummary,
    listBillingHistory,
    listInvoices
} from "../providers/digitalocean/billing/billing.js";
import { resolveDoToken } from "../config/credentials.js";

const LIVE = process.env.GRAPEVINE_LIVE === "1";
const LIVE_BILLING = process.env.GRAPEVINE_LIVE_BILLING === "1";
const TOKEN_ENV = process.env.GRAPEVINE_LIVE_TOKEN_ENV?.trim() || "DO_TOKEN";

beforeAll(() => {
    if (!LIVE || !LIVE_BILLING) {
        throw new Error("Billing live tests are opt-in. Set GRAPEVINE_LIVE=1 and GRAPEVINE_LIVE_BILLING=1.");
    }
    resolveDoToken({ source: "env", env: TOKEN_ENV });
});

describe("live billing read", () => {
    it("reads an invoice summary, CSV, PDF, and billing history", async () => {
        let listed;
        try {
            listed = await listInvoices();
        } catch (error) {
            if (error instanceof DigitalOceanError && error.status === 403) {
                console.warn("[grapevine-live-billing] token lacks billing:read; skipping invoice/files");
                return;
            }
            throw error;
        }
        console.info(`[grapevine-live-billing] invoices=${listed.invoices.length}`);
        expect(Array.isArray(listed.invoices)).toBe(true);

        const history = await listBillingHistory();
        expect(Array.isArray(history)).toBe(true);

        const invoice = listed.invoices[0];
        if (!invoice) {
            console.info("[grapevine-live-billing] no invoices on this account; skipping invoice files");
            return;
        }

        const summary = await getInvoiceSummary(invoice.invoice_uuid);
        expect(summary.invoice_uuid).toBe(invoice.invoice_uuid);

        const csv = await getInvoiceCsv(invoice.invoice_uuid);
        expect(csv.length).toBeGreaterThan(0);

        const pdf = await getInvoicePdf(invoice.invoice_uuid);
        expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
    }, 2 * 60 * 1000);
});
