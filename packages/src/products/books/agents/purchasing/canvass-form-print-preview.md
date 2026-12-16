# Canvass Form Print Preview

Implemented behavior (2026-12-16).

The Canvass Form (CF) Print Preview is rendered from the module's Customized Reports layout. It no longer uses the hard-coded HTML document and pdfMake file.

- Preview: `packages/src/products/books/ui/purchasing/canvass-form/reports/CanvassFormReportPreview.tsx`.
  - Uses `useCurrentCustomizedReportLayout("CF", "purchasing-canvass-form", ...)`.
  - The layout comes from the saved API layout, then localStorage, then the default layout.
  - Generate PDF calls `openCustomizedReportPdf`, which is the backend render.
- Data mapper: `packages/src/products/books/data/purchasing/canvass-form/CanvassFormCustomizedReportData.ts`.
  - Item columns are `prNo`, `itemCode`, `description`, `uom`, `qty`, `moq`, `supplier1`–`supplier4`, `cost1`–`cost4`, `selectedSupplier` and `totalCost`.
  - Zero amounts print blank.
  - The table is padded to 5 rows.
  - `selectedSupplier` is stored as a supplier code or a name. The report prints the supplier name when the value matches a quote's code.
  - The total is `getCanvassFormTotal`, which is the selected supplier cost × qty.
  - The `preparedBy`, `checkedBy` and `approvedBy` bindings exist but are blank until signatories are stored on the record.
- Default layout: `packages/src/products/books/data/purchasing/canvass-form/CanvassFormStandardDocumentPreset.ts`.
  - A4 landscape, so the four supplier quotes fit.
  - Registered in `getDefaultCustomizeReportLayout`.
  - Uses `preserveColumnOrder: true`, so the designer's default voucher columns are not merged in.
  - A blank `cf-end-spacer` field keeps a 12px gap between the table and the end section, because the renderer places the topmost end element directly under the table.
- The Customized Reports designer adds `logoImageUrl` for `purchasing-canvass-form`.
- Unused: `ui/purchasing/canvass-form/reports/CanvassFormPdf.ts` has no callers. Approval Management does not use it.

Saved CF layouts created before this change are based on the generic voucher layout. Reset them to the default and save again.
