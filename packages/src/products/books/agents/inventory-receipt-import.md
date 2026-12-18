# Delivery and Receiving Item Import

The Delivery Receipt and Receiving Report item grids use an import dialog based on the Sales Quotation uploader. Users can paste spreadsheet rows or upload CSV/TSV, map headers, confirm item matches, preview validation, and save browser-local mappings with uploaded rows. Item Name accepts an item code or name. The item grids disable copy and multi-cell paste shortcuts; accounting grids are unchanged.

Delivery Receipt maps Item Name, optional UOM, SO Qty, and DR Qty. The imported SO Qty fills the source quantity field; a linked Sales Order remains authoritative and may replace it when the row matches a source line. DR Qty fills the delivered quantity. Receiving Report maps Item Name, optional UOM, PO Qty, RR Qty, and UC / Unit Cost. It calculates line amounts from RR Qty and Unit Cost using the matched item's tax treatment. Each import replaces a trailing row whose item code or name is blank, then appends remaining lines.

Regression: `packages/src/products/books/data/inventory/InventoryReceiptImportData.test.ts`.
