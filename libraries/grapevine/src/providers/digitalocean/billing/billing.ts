import {
    DigitalOceanError,
    DO_API_BASE,
    doRequest,
    doRequestBuffer,
    doRequestText
} from "../client.js";

/** GET /customers/my/balance. Amounts are decimal strings from DigitalOcean. */
export interface CustomerBalance {
    month_to_date_balance: string;
    account_balance: string;
    month_to_date_usage: string;
    generated_at: string;
}

export interface Invoice {
    invoice_uuid: string;
    amount: string;
    invoice_period: string;
}

export interface InvoicePreview {
    invoice_uuid?: string;
    amount?: string;
    invoice_period?: string;
    updated_at?: string;
}

export interface InvoiceList {
    invoices: Invoice[];
    invoice_preview?: InvoicePreview;
}

export interface InvoiceSummary {
    invoice_uuid: string;
    invoice_id?: string;
    billing_period?: string;
    amount?: string;
    user_name?: string;
    user_email?: string;
    [key: string]: unknown;
}

export interface BillingHistoryEntry {
    description?: string;
    amount?: string;
    invoice_id?: string;
    invoice_uuid?: string;
    date?: string;
    type?: string;
}

type BillingRequestConfig = Parameters<typeof doRequest>[0];

const BILLING_403_HINT =
    "Billing access denied. A Full Access token is still limited by the token creator's team role; use an Owner/Biller token. If the team belongs to an organization, organization billing may require an owner/biller token for that organization.";

function rethrowBilling(error: unknown): never {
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

async function billingRequest<T>(config: BillingRequestConfig): Promise<T> {
    try {
        return await doRequest<T>(config);
    } catch (error) {
        return rethrowBilling(error);
    }
}

async function billingBuffer(config: BillingRequestConfig): Promise<Buffer> {
    try {
        return await doRequestBuffer(config);
    } catch (error) {
        return rethrowBilling(error);
    }
}

async function billingText(config: BillingRequestConfig): Promise<string> {
    try {
        return await doRequestText(config);
    } catch (error) {
        return rethrowBilling(error);
    }
}

export async function getCustomerBalance(): Promise<CustomerBalance> {
    return billingRequest<CustomerBalance>({
        method: "GET",
        url: "/customers/my/balance"
    });
}

export async function listInvoices(): Promise<InvoiceList> {
    const response = await billingRequest<{
        invoices?: Invoice[];
        invoice_preview?: InvoicePreview;
        links?: { pages?: { next?: string } };
    }>({
        method: "GET",
        url: "/customers/my/invoices",
        params: { per_page: 200 }
    });

    const invoices = [...(response.invoices ?? [])];
    let next = response.links?.pages?.next;
    const seen = new Set<string>();
    while (next && !seen.has(next)) {
        seen.add(next);
        const page = await billingRequest<{
            invoices?: Invoice[];
            links?: { pages?: { next?: string } };
        }>({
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
export async function listInvoiceRows(): Promise<Invoice[]> {
    const listed = await listInvoices();
    return listed.invoices;
}

/** GET the invoice PDF as bytes. */
export async function getInvoicePdf(invoiceUuid: string): Promise<Buffer> {
    return billingBuffer({
        method: "GET",
        url: `/customers/my/invoices/${encodeURIComponent(invoiceUuid)}/pdf`,
        headers: { Accept: "application/pdf" }
    });
}

/** GET the invoice line-item CSV as text. */
export async function getInvoiceCsv(invoiceUuid: string): Promise<string> {
    return billingText({
        method: "GET",
        url: `/customers/my/invoices/${encodeURIComponent(invoiceUuid)}/csv`,
        headers: { Accept: "text/csv" }
    });
}

export async function getInvoiceSummary(invoiceUuid: string): Promise<InvoiceSummary> {
    return billingRequest<InvoiceSummary>({
        method: "GET",
        url: `/customers/my/invoices/${encodeURIComponent(invoiceUuid)}/summary`
    });
}

/** GET `/customers/my/billing_history`, following pagination. */
export async function listBillingHistory(): Promise<BillingHistoryEntry[]> {
    const entries: BillingHistoryEntry[] = [];
    let path: string | undefined = "/customers/my/billing_history";
    let params: Record<string, unknown> | undefined = { per_page: 200 };
    const seen = new Set<string>();

    for (let page = 0; page < 100 && path; page += 1) {
        const response: {
            billing_history?: BillingHistoryEntry[];
            links?: { pages?: { next?: string } };
        } = await billingRequest<{
            billing_history?: BillingHistoryEntry[];
            links?: { pages?: { next?: string } };
        }>({
            method: "GET",
            url: path,
            params
        });
        entries.push(...(response.billing_history ?? []));
        const next: string | undefined = response.links?.pages?.next;
        if (!next || seen.has(next)) {
            break;
        }
        seen.add(next);
        path = next.startsWith(DO_API_BASE) ? next.slice(DO_API_BASE.length) : next;
        params = undefined;
    }

    return entries;
}
