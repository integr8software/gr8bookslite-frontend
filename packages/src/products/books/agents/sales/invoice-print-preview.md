# Sales, Billing, and Service Invoice Print Preview (2026-12-16)

The Print Preview of Sales Invoice (`SI`), Billing Invoice (`BI`), and Service Invoice (`SVI`) renders from each
module's Customized Reports layout (report ids `sales-sales-invoice`, `sales-billing-invoice`, `sales-service-invoice`).

- Shared preview: `packages/src/products/books/ui/sales/shared/InvoiceCustomizedReportPreview.tsx`
- Shared bindings mapper: `packages/src/products/books/data/sales/shared/InvoiceCustomizedReportData.ts`
- Shared default layout: `packages/src/products/books/data/sales/shared/InvoiceStandardDocumentPreset.ts`
  (Sales Invoice and Billing Invoice differ only in the document number label; Service Invoice extends the same layout). The table sets `preserveColumnOrder`
  so the designer's default voucher columns (Account, Payee, Debit, Credit) are not added.
- Module adapters: `data/sales/<feature>/<Module>InvoiceCustomizedReportData.ts` map each form to `InvoiceCustomizedReportValues`.

Service Invoice additions (2026-12-23):
- The standard layout also prints the telephone label, customer TIN, Date From / Date To, particulars under the service name,
  sales breakdown, and Sales (VAT Inc.) to Total Amount Due summary. `createServiceInvoiceReportAdditions` supplies them
  under new binding names, so layouts saved earlier print unchanged. Reset a saved layout in Customize Report to get them.
- Date From / Date To are the optional stored `dateFrom` / `dateTo`. Do not use `startDate` / `expirationDate`, which only
  mirror the invoice and due dates.
- Total is the net of VAT before discount. Sales (VAT Inc.) is Total plus VAT.
- Prepared By is `salesAssociate`, or the invoice creator when it is blank.
- EWT comes from the invoice lines. The form computes it from the customer's Default Sales CWT (Parties > Tax Information),
  on the line total net of VAT. Without a Party rate, lines copied from a Service Quotation keep the quoted rate; other
  lines have none. The invoice journal still records the receivable at gross; the receipt records the CWT on collection.
- The three EIS footnotes are editable static text. Each company types its own certificate details in Customize Report.

Amount rules:
- SI uses `calculateSalesInvoiceTotals`; Total Amount Due is `netAmount` (line totals with VAT, less EWT).
- BI and SVI store line `netAmount` as quantity x price and line `grossAmount` as the final total with VAT
  (the names are swapped compared with SI). The report shows quantity x price as Amount and Gross Amount,
  and Total Amount Due as header `grossAmount` minus `ewtAmount`.

The pdfMake files `BillingInvoicePdf.ts` and `ServiceInvoicePdf.ts` still serve the Approval Management preview.
Removed from the old previews: the hard-coded payment options text (a specific company's bank details) and the
demo "Prepared by" fallback names.
