# Sales Invoice

## Accounting entry accounts

`createSalesInvoiceAccountingEntries` (`packages/src/products/books/data/sales/sales-invoice/SalesInvoiceFactories.ts`) builds the standard entries. `createSalesInvoiceAccountContext` resolves their accounts from configured setup:

| Entry | Source | Fallback |
|---|---|---|
| Accounts Receivable - Trade | Title match in the posting-account lookup | — |
| Output VAT | Tax Maintenance default account (`output-sales`) | Posting account titled `Output VAT` |
| Creditable Withholding Tax | Tax Maintenance default account (`sales-cwt`) | Title match |
| Sales | Item primary category effective Sales account | Posting `VAT Sales` for VATable lines; otherwise blank |
| Sales Discount | The line's Discount Maintenance account (`discountMaintenanceId`, copied from the SO line) | Blank, for the user to pick |

- Lines with different Sales or Discount accounts produce one entry per account (`sales:<code>`, `sales-discount:<code>`). The largest entry absorbs rounding, so the entries stay balanced.
- A code already on the same entry, picked by the user or resolved earlier, is kept. Configured accounts fill only blank codes.
- Entries refresh when the configured data loads, unless the form is in view mode or the invoice is Approved, Posted, Closed, or Cancelled.
- The titles `Output Tax`, `Sales`, and `Sales Discount` are not posting accounts in the default Chart of Accounts. That is why codes were blank before this rule (2026-11-19).

Regression: none automated. `SalesInvoiceFactories.test.ts` was removed with the other frontend `*.test.ts` files on 2026-11-23.
