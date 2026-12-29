# Bank Reconciliation checking item import

Deposit in Transit and Outstanding Checks each have an import dialog in editable reconciliation forms. The dialog follows the Purchase Order detail import flow: upload CSV/TSV/TXT or paste spreadsheet rows, map source columns to the visible checking grid, optionally save mappings with source rows in browser storage, validate a preview, remove rows, and import ready rows. The import button is hidden on the Cleared tab and in read-only mode.

Deposit columns are AppDate, VCEName, RefType, TransNo, Remarks, Amount, and Transacted. Outstanding Checks additionally maps CheckNo between TransNo and Remarks. Header aliases map automatically; headerless rows use the grid order for the active tab. AppDate must be YYYY-MM-DD; VCEName, RefType, TransNo, and a positive Amount are required. CheckNo, Remarks, and Transacted are optional; missing Transacted defaults to Yes. Duplicate TransNo and CheckNo pairs within the tab or current reconciliation block import.

Accepted rows append to the current form's checking items as uncleared entries. The existing totals function recalculates Deposit in Transit, Outstanding Check, adjusted balance, and variance. Saving the form uses the current frontend in-memory Bank Reconciliation service; this import does not write through the Purchase Order backend. The separate bank statement section previews SOA matches and can save them through the Books backend.

## Live deposit source, first integration step

The form now lists live `POSTED` Bank Deposits for the active branch, selected bank account, and BR date. It reuses the Bank Deposit list API and shows deposit ID-backed links, deposit number, date, slip number, and amount. This is a read-only candidate view: it does not write clearance to Bank Deposit or change checking-tab rows. The old hard-coded statement auto-match was removed. The list and form identify the remaining sample in-memory reconciliation data.

## Standard statement preview and saved clearance

The statement panel accepts CSV and XLSX files up to 5 MB with `Date`, `Reference`, `Debit`, and `Credit` headers. `Description` is optional. Dates must be ISO `YYYY-MM-DD`; one side of each row must have a nonnegative amount. The first worksheet is read for XLSX. The file stays in client memory during preview. Credits compare against posted Bank Deposits on the selected account and on or before the BR date. A unique reference (deposit slip number or deposit number) plus amount match is shown as an exact candidate. Duplicate source candidates, multiple statement lines pointing to one source, invalid rows, rows after the BR date, and withdrawals are never marked exact. Actual AUB-specific parsing still needs an anonymized export sample.

Saving the SOA sends parsed rows to the Books `BR` API. The server validates and recomputes matching against posted Bank Deposits, persists statement lines and clearance, and records import/clear events. The saved SOA list and detail stay in the same statement section. Users can manually clear a same-amount posted deposit or unclear a match, with backend audit events. This does not change Bank Deposit status or the older sample checking tabs. The backend contract is in `gr8bookslite-backend/docs/modules/cash-receipts/bank-reconciliation/BANK_RECONCILIATION_DOCUMENTATION.md`.

The form also shows live released DV checks and the posted-journal book balance for the selected bank, branch, and BR date. Debit SOA lines suggest a released check only when the check number and amount are unique. In a saved SOA, an eligible check has a `Confirm Check Clear` action and a final-action dialog. The server rechecks the match and atomically marks the DV check `CLEARED`, links it to the SOA line, and records an audit event. Import itself never clears checks.

When the user selects a bank on a new reconciliation, the posted-journal book balance fills the form's `Book Balance` and drives the existing variance calculation. Existing reconciliations keep their saved book balance. The older checking tabs are labeled as a legacy sample/manual workflow because their totals are not connected to the live SOA matches or posted ledger.

Next implementation needs bank-specific templates, live variance using the ledger balance, and integration of the older sample header/list/checking tabs with the saved backend records. Bank Deposit numbers can repeat across numbering scopes; persisted clearance uses the source ID plus bank account and statement reference, not deposit number or amount alone.

Regression check: `node --test packages/src/products/books/data/cash-receipts/bank-reconciliation/BankStatementPreviewData.spec.mjs`.

Regression check: `node --test packages/src/products/books/data/cash-receipt/bank-reconciliation/BankReconciliationImportData.test.mjs`.
