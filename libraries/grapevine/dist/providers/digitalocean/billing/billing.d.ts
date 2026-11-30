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
export declare function getCustomerBalance(): Promise<CustomerBalance>;
export declare function listInvoices(): Promise<InvoiceList>;
/** Convenience for callers that only need the invoice rows. */
export declare function listInvoiceRows(): Promise<Invoice[]>;
/** GET the invoice PDF as bytes. */
export declare function getInvoicePdf(invoiceUuid: string): Promise<Buffer>;
/** GET the invoice line-item CSV as text. */
export declare function getInvoiceCsv(invoiceUuid: string): Promise<string>;
export declare function getInvoiceSummary(invoiceUuid: string): Promise<InvoiceSummary>;
/** GET `/customers/my/billing_history`, following pagination. */
export declare function listBillingHistory(): Promise<BillingHistoryEntry[]>;
