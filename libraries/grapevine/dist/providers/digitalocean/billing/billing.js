import { DigitalOceanError, DO_API_BASE, doRequest, doRequestBuffer, doRequestText } from "../client.js";
const BILLING_403_HINT = "Billing access denied. A Full Access token is still limited by the token creator's team role; use an Owner/Biller token. If the team belongs to an organization, organization billing may require an owner/biller token for that organization.";
function rethrowBilling(error) {
    if (error instanceof DigitalOceanError && error.status === 403) {
        throw new DigitalOceanError(BILLING_403_HINT, {
            status: 403,
            id: error.id,
            requestId: error.requestId,
            details: error.details
        });
    }
    throw error;
}
async function billingRequest(config) {
    try {
        return await doRequest(config);
    }
    catch (error) {
        return rethrowBilling(error);
    }
}
async function billingBuffer(config) {
    try {
        return await doRequestBuffer(config);
    }
    catch (error) {
        return rethrowBilling(error);
    }
}
async function billingText(config) {
    try {
        return await doRequestText(config);
    }
    catch (error) {
        return rethrowBilling(error);
    }
}
export async function getCustomerBalance() {
    return billingRequest({
        method: "GET",
        url: "/customers/my/balance"
    });
}
export async function listInvoices() {
    const response = await billingRequest({
        method: "GET",
        url: "/customers/my/invoices",
        params: { per_page: 200 }
    });
    const invoices = [...(response.invoices ?? [])];
    let next = response.links?.pages?.next;
    const seen = new Set();
    while (next && !seen.has(next)) {
        seen.add(next);
        const page = await billingRequest({
            method: "GET",
            url: next.startsWith(DO_API_BASE) ? next.slice(DO_API_BASE.length) : next
        });
        invoices.push(...(page.invoices ?? []));
        next = page.links?.pages?.next;
    }
    return {
        invoices,
        invoice_preview: response.invoice_preview
    };
}
/** Convenience for callers that only need the invoice rows. */
export async function listInvoiceRows() {
    const listed = await listInvoices();
    return listed.invoices;
}
/** GET the invoice PDF as bytes. */
export async function getInvoicePdf(invoiceUuid) {
    return billingBuffer({
        method: "GET",
        url: `/customers/my/invoices/${encodeURIComponent(invoiceUuid)}/pdf`,
        headers: { Accept: "application/pdf" }
    });
}
/** GET the invoice line-item CSV as text. */
export async function getInvoiceCsv(invoiceUuid) {
    return billingText({
        method: "GET",
        url: `/customers/my/invoices/${encodeURIComponent(invoiceUuid)}/csv`,
        headers: { Accept: "text/csv" }
    });
}
export async function getInvoiceSummary(invoiceUuid) {
    return billingRequest({
        method: "GET",
        url: `/customers/my/invoices/${encodeURIComponent(invoiceUuid)}/summary`
    });
}
/** GET `/customers/my/billing_history`, following pagination. */
export async function listBillingHistory() {
    const entries = [];
    let path = "/customers/my/billing_history";
    let params = { per_page: 200 };
    const seen = new Set();
    for (let page = 0; page < 100 && path; page += 1) {
        const response = await billingRequest({
            method: "GET",
            url: path,
            params
        });
        entries.push(...(response.billing_history ?? []));
        const next = response.links?.pages?.next;
        if (!next || seen.has(next)) {
            break;
        }
        seen.add(next);
        path = next.startsWith(DO_API_BASE) ? next.slice(DO_API_BASE.length) : next;
        params = undefined;
    }
    return entries;
}
//# sourceMappingURL=billing.js.map