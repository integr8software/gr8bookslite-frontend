# Cash Voucher Print Preview (2026-12-16)

The Cash Voucher Print Preview renders from the Customized Reports layout for module code `CV`
(report id `cash-disbursements-cash-voucher`), using the same runtime as Cash Advance.

- Preview: `packages/src/products/books/ui/cash-disbursements/cash-voucher/reports/CashVoucherReportPreview.tsx`
- Data mapper: `packages/src/products/books/data/cash-disbursements/cash-voucher/CashVoucherCustomizedReportData.ts`
- Default layout: `packages/src/products/books/data/cash-disbursements/cash-voucher/CashVoucherStandardDocumentPreset.ts`

Layout lookup: saved branch layout from the API, then the designer layout in localStorage, then the default preset.
Generate PDF calls the backend PDF render (`RenderCustomizeReportPdf`).

The pdfMake file `CashVoucherPdf.ts` is still used by the Approval Management preview
(`services/approval-management/ApprovalPreviewSource.ts`); it no longer backs the module Print Preview.

Known gaps: Verified by and Approved by print "-" because Cash Voucher has no signatory source yet.
