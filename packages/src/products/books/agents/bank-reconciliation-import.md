# Bank Reconciliation checking item import

Deposit in Transit and Outstanding Checks each have an import dialog in editable reconciliation forms. The dialog follows the Purchase Order detail import flow: upload CSV/TSV/TXT or paste spreadsheet rows, map source columns to the visible checking grid, optionally save mappings with source rows in browser storage, validate a preview, remove rows, and import ready rows. The import button is hidden on the Cleared tab and in read-only mode.

Deposit columns are AppDate, VCEName, RefType, TransNo, Remarks, Amount, and Transacted. Outstanding Checks additionally maps CheckNo between TransNo and Remarks. Header aliases map automatically; headerless rows use the grid order for the active tab. AppDate must be YYYY-MM-DD; VCEName, RefType, TransNo, and a positive Amount are required. CheckNo, Remarks, and Transacted are optional; missing Transacted defaults to Yes. Duplicate TransNo and CheckNo pairs within the tab or current reconciliation block import.

Accepted rows append to the current form's checking items as uncleared entries. The existing totals function recalculates Deposit in Transit, Outstanding Check, adjusted balance, and variance. Saving the form uses the current frontend in-memory Bank Reconciliation service; this import does not write through the Purchase Order backend. The existing bank statement upload remains a separate simulated auto-match action.

Regression check: `node --test packages/src/products/books/data/cash-receipt/bank-reconciliation/BankReconciliationImportData.test.mjs`.
