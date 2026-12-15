# Request for Payment configuration

| Setting | Key | Where |
|---|---|---|
| Overview list column visibility, order and sorting | Backend table preference `cash-disbursements:request-for-payment`, with browser fallback `gr8booksneo:request-for-payment:table-preferences` | `useTablePreferences` (same as Disbursement Voucher) |
| Item table column order, visibility, labels and widths | `gr8books:request-for-payment:detail-table-preferences` (browser storage) | `useDataEntryTablePreferences` |

- Frozen columns: Supplier/Payee Name and Disbursement Type. A column can be moved only within its own group (frozen or unfrozen).
- Columns that can't be hidden: Vendor Name, Disbursement Type and Amount.
- Hidden by default: all tax columns (Gross Amount, VAT Type, VAT %, VAT Amount, Net of Value Added Tax, EWT Treatment, EWT Code, EWT %, EWT Amount), Net Amount Payable, Responsibility Center and Date. Actual taxes are applied in the CV/DV.

Both are saved on every change and read back on load. In the overview column menu, "Show All" shows every column and "Default" restores the default columns, order and sorting.

**Expected Behavior (user, 25 November 2026).** Storage keys are not versioned while the module is in development. 