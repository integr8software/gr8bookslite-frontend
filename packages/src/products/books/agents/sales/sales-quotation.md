# Sales Quotation Module

## Scope

The Sales Quotation module provides a backend-persisted sales quotation workflow at `/sales/sales-quotation`. It mirrors the Purchase Request interaction pattern while using sales terms and item prices.

## Routes

- `/sales/sales-quotation`: quotation list
- `/sales/sales-quotation/add`: create a quotation
- `/sales/sales-quotation/edit/[recordId]`: edit a quotation
- `/sales/sales-quotation/view/[recordId]`: read-only quotation view

## Data Model

- Party fields use `partyCode` and `partyName`, replacing the purchasing `vceCode` and `vceName` fields.
- Item lines use `itemPrice`, replacing purchasing item cost.
- Entries follow the Purchase Order item structure: UOM precedes quantity, and item price follows quantity. Freight cost, expiration date, budget code, and PRQ quantity are not used.
- VAT is calculated at 12% for VATable lines. CWT and discount use decimal amounts.
- The amount summary below the grid (and the standard print Summary) shows, in order: `DISCT AMT` (qty × price, before discount), `LESS DISCR` (line discounts), `NET AMT` (after discount, VAT-exclusive), `VAT`, and `TOTAL AMT` = NET AMT + VAT (`getSalesQuotationTotals().totalAmount`). The discount is deducted once. For VAT-inclusive lines NET AMT strips the contained VAT, so TOTAL AMT = DISCT AMT − LESS DISCR. CWT is not deducted from TOTAL AMT; it stays visible in the line grid. The Quotation Items grid (`useSummaryColumnOrder`, SQ only) shows its amount columns in the same order and names: DISCT AMT, Discount Type, Rate / Fixed, LESS DISCR, NET AMT, VAT, TOTAL AMT; the optional after-CWT line amount is labelled `Net of CWT`. Sales Order and Service Quotation keep their existing column order. Regression: `packages/src/products/books/data/sales/sales-quotation/SalesQuotationData.test.ts`.
- Current records are persisted by the backend Sales Quotation API. Existing item IDs remain stable across edits so linked Sales Orders can track their source lines.

## Backend Integration

The backend owns validation, document numbering, line calculations, and audit history. Quotations and line entries are persisted through the Sales Quotation API with company-scoped query caching.

The backend writes the create, update, and delete audit events. The frontend must not send a second activity event after a successful Sales Quotation API call.

Active Sales discount types can be selected on item lines. Users with Discount Maintenance permissions can create or edit a type in the line's drawer; saving refreshes the options and applies the saved type to that line without submitting or resetting the quotation.

## Item Import

The Quotation Items grid opens an import dialog for pasted spreadsheet rows or CSV/TSV files; its spreadsheet copy and multi-cell paste shortcuts are disabled on Sales Quotation. The import maps Item Name, Qty, UOM, Unit Price, and optional Discount Type. The Item Name column can contain an item code or name; exact matches resolve automatically, while partial or ambiguous matches require confirmation in the preview. A nonzero Discount Type can match an active Sales discount by name and populate the selected discount's ID and rate or fixed amount. A zero, blank, unmatched, or unselected discount does not block import and leaves the line undiscounted. The preview flags invalid quantities or prices before importing. UOM and Unit Price use the matched item's defaults when omitted. Import appends lines to existing populated entries and does not set the quotation party. Browser-local saved mappings can retain uploaded rows for reuse, including mappings saved before the separate Item Code field was removed.

When the last detail row has a blank item code or item name, import places its first item in that row and appends the remaining items. Complete existing detail rows stay in place. Regression: `packages/src/products/books/data/sales/sales-quotation/SalesQuotationData.test.ts`.
