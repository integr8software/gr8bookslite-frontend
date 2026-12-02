# Sales Invoice Item Import

The editable Invoice Items grid uses the Sales Quotation import dialog for pasted spreadsheet rows or CSV/TSV files. Item matching, quantity and price validation, optional Sales discount matching, saved mappings, and preview happen before lines are loaded. Imported quantities and prices become invoice line values; an imported percentage or fixed discount becomes the invoice's line discount amount. A trailing row with a blank item code or name receives the first imported item. Complete rows stay in place. The Invoice Items grid's copy and multi-cell paste shortcuts are disabled. Accounting Entries are unaffected.

Regression: `packages/src/products/books/data/sales/sales-invoice/SalesInvoiceImportData.test.ts`.
