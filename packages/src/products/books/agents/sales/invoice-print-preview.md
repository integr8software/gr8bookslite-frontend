# Sales, Billing, and Service Invoice Print Preview (2026-12-16)

The Print Preview of Sales Invoice (`SI`), Billing Invoice (`BI`), and Service Invoice (`SVI`) renders from each
module's Customized Reports layout (report ids `sales-sales-invoice`, `sales-billing-invoice`, `sales-service-invoice`).

- Shared preview: `packages/src/products/books/ui/sales/shared/InvoiceCustomizedReportPreview.tsx`
- Shared bindings mapper: `packages/src/products/books/data/sales/shared/InvoiceCustomizedReportData.ts`
- Shared default layout: `packages/src/products/books/data/sales/shared/InvoiceStandardDocumentPreset.ts`
  (one layout per module, differing only in the document number label). The table sets `preserveColumnOrder`
  so the designer's default voucher columns (Account, Payee, Debit, Credit) are not added.
- Module adapters: `data/sales/<feature>/<Module>InvoiceCustomizedReportData.ts` map each form to `InvoiceCustomizedReportValues`.

Amount rules:
- SI uses `calculateSalesInvoiceTotals`; Total Amount Due is `netAmount` (line totals with VAT, less EWT).
- BI and SVI store line `netAmount` as quantity x price and line `grossAmount` as the final total with VAT
  (the names are swapped compared with SI). The report shows quantity x price as Amount and Gross Amount,
  and Total Amount Due as header `grossAmount` minus `ewtAmount`.

The pdfMake files `BillingInvoicePdf.ts` and `ServiceInvoicePdf.ts` still serve the Approval Management preview.
Removed from the old previews: the hard-coded payment options text (a specific company's bank details) and the
demo "Prepared by" fallback names.
