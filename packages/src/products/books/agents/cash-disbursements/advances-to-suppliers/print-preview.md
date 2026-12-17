# Advances to Suppliers Print Preview (2026-12-16)

The Advances to Suppliers Print Preview renders from the Customized Reports layout for module code `ATS`
(report id `cash-disbursements-advances-to-suppliers`), using the same runtime as Cash Advance.

- Preview: `packages/src/products/books/ui/cash-disbursements/advances-to-suppliers/reports/AdvancesToSuppliersReportPreview.tsx`
- Data mapper: `packages/src/products/books/data/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersCustomizedReportData.ts`
- Default layout: `packages/src/products/books/data/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersStandardDocumentPreset.ts`
  (rebuilt 2026-12-16: company logo, centered header, supplier/document info box, aligned advance-details rows, amount section, signatures)

Layout lookup: saved branch layout from the API, then the designer layout in localStorage, then the default preset.
Generate PDF calls the backend PDF render (`RenderCustomizeReportPdf`).

The pdfMake file `AdvancesToSuppliersPdf.ts` is still used by the Approval Management preview
(`services/approval-management/ApprovalPreviewSource.ts`).

Known gaps: Prepared by, Checked by and Approved by print blank because the module has no signatory source yet.
