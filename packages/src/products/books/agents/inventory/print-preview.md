# Inventory Print Preview (RR, GR, INC, MR, PL, GI, DR)

Implemented behavior (2026-12-16).

The Print Preview of every inventory document is rendered from the module's Customized Reports layout. It no longer uses the hard-coded HTML documents or the pdfMake files.

## Shared pieces

- Default layouts: `packages/src/products/books/data/inventory/shared/InventoryStandardDocumentPresets.ts`.
  - One generator, `createInventoryStandardDocumentPreset`, builds all seven layouts in A4 portrait. Each layout has:
    - a company header with the logo;
    - the title and document number;
    - two detail boxes;
    - the item table;
    - an optional text block (Remarks or Purpose);
    - an optional summary (RR amounts);
    - a signature box.
  - `InventoryStandardDocumentPresets` maps each report id to its layout. `getDefaultCustomizeReportLayout` reads that map.
  - Tables use `preserveColumnOrder: true`, so the designer's default voucher columns are not merged in.
  - A blank `<prefix>-end-spacer` field keeps a 12px gap between the table and the end section.
- Mapper: `packages/src/products/books/data/inventory/shared/InventoryCustomizedReportData.ts`.
  - Takes `{ reportTitle, documentNo, fields, items }`.
  - Adds the company bindings and `lineNo`.
  - Pads the table to 5 rows.
- Preview: `packages/src/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview.tsx`.
  - Uses `useCurrentCustomizedReportLayout`.
  - Generate PDF calls `openCustomizedReportPdf`.
- The Customized Reports designer adds `logoImageUrl` for every id in `InventoryStandardDocumentPresets`.

## Per module

| Code | Report id | Adapter (`data/inventory/...`) | Notes |
|---|---|---|---|
| RR | `inventory-receiving-report` | `receiving-report/ReceivingReportCustomizedReportData.ts` | Summary: gross, VAT, EWT, net from the page totals. |
| GR | `inventory-goods-receipt` | `goods-receipt/GoodsReceiptCustomizedReportData.ts` | Qty column is `receivedQuantity`. |
| INC | `inventory-inventory-count` | `inventory-count/InventoryCountCustomizedReportData.ts` | Stock, count and variance qty. |
| MR | `inventory-material-request` | `material-request/MaterialRequestCustomizedReportData.ts` | Purpose block; falls back to remarks. The Stock Qty column is always shown. |
| PL | `inventory-pick-list` | `pick-list/PickListCustomizedReportData.ts` | Title is "PICK LIST" (the old preview printed "TRUCKLOAD"). Has 4 signatures. |
| GI | `inventory-goods-issue` | `goods-issue/GoodsIssueCustomizedReportData.ts` | Qty column is `issueQuantity`. |
| DR | `inventory-delivery-receipt` | `delivery-receipt/DeliveryReceiptCustomizedReportData.ts` | |

Signatory names are not stored on these records. The signature boxes print only a label and a "Signature over Printed Name" line.

## Legacy pdfMake files

- `DeliveryReceiptPdf.ts` is still used by the Approval Management preview (`services/approval-management/ApprovalPreviewSource.ts`). Its `DeliveryReceiptReportColumns` stay exported from the DR preview file.
- These files have no callers left: `GoodsIssuePdf.ts`, `GoodsReceiptPdf.ts`, `PickListPdf.ts`, `MaterialRequestPdf.ts`, `InventoryCountPdf.ts` and `ReceivingReportPdf.ts`. The column and helper exports they import were kept so they still compile.

Saved inventory layouts created before this change are based on the generic voucher layout. Reset them to the default and save again.
