# Purchase Order detail import

The Purchase Order detail grid offers **Import Details** in editable modes and disables grid copy and multi-cell paste shortcuts. The dialog follows the Sales Quotation workflow: paste spreadsheet rows or upload CSV/TSV, map columns, save mappings with uploaded rows in browser storage, confirm catalog matches, preview validation, and import ready rows.

The mapping uses Purchase Order detail fields: Description / Item Code, PO Qty, UOM, Price, PR Qty, Lot No., Discount Rate, Color, Brand, Size, and Model. Goods and Assets match Item Management; Services match Service Maintenance; Goods & Services allows either. Item IDs and codes come from matched catalog entries. Missing optional UOM and Price use item defaults. Invalid quantity, price, PR quantity, or discount rate blocks import. Imported values pass through the Purchase Order calculation function before being appended; a trailing empty row is replaced. The dialog does not change the order header, attachments, or source links.

Regression: `packages/src/products/books/data/purchasing/purchase-order/PurchaseOrderImportData.test.ts`.
