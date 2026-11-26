# Bank Deposit module guidance

## Goal

Record cash and check receipt items deposited into a company bank account. The module appears under Books → Cash Receipt.

## Current implementation

- `/books/cash-receipt/bank-deposit` lists persisted deposits.
- The list follows Cash Receipt styling with shared statistic cards, status badges, search, deposit-date/status filters, sortable headers, a column picker, and pagination. Counts always cover the selected branch's complete loaded record set. Clicking a status card filters the table.
- List data is cached separately per company and branch. Table state and fetching live in `packages/src/products/books/hooks/cash-receipt/bank-deposit/useBankDepositListPage.ts`. The list composes shared table controls without adding a dependency on the retiring `ModuleTable` shell.
- Add/Edit forms select posted receipt detail lines and an active bank account.
- The receipt sources are Official Receipt, Collection Receipt, Acknowledgement Receipt, and Provisional Receipt. Cash payment type lines and check lines with check numbers are eligible.
- One line can be reserved by one non-cancelled deposit at a time, including drafts. Cancel a draft to release its source lines.
- Deposits are single-currency and cannot exceed a complete receipt detail line. Drafts can be edited; posting freezes the deposit.
- Creating a deposit requires an active branch. Editing and viewing an existing deposit use its saved branch, even if the active branch changes.
- The Add form shows receipt eligibility guidance when the selected branch has no available lines. Save as Draft stays disabled until a bank, date, and receipt line are selected; status appears only after a record exists.
- Posted checks without a saved check number are shown in a source warning with a link to the receipt. They are not selectable until the source data meets eligibility rules. A Check payment method label is insufficient by itself.
- Backend implementation and unresolved production rules are documented in `gr8bookslite-backend/docs/modules/cash-receipt/bank-deposit/README.md`.

## Testing checklist

- Search by deposit number, bank/account, reference, or currency; combine search with date/status filters and clear them. Confirm card counts stay unchanged while filtering.
- Sort dates and amounts, move between pages, change page size, and hide/reorder columns. Confirm the visible cells still match their headers and filtering returns to the first page.
- With no eligible receipt lines, confirm the Add page explains what is needed, Refresh reloads the list, and Save as Draft is disabled.
- With a posted check that has no check number, confirm its receipt number appears in the warning and it cannot be selected. Confirm valid checks and cash remain eligible.
- With a posted cash or check receipt in the selected branch, confirm selection, currency filtering, deposit total, draft save, edit, and posting.
- Confirm a draft reserves its receipt lines, cancelling a draft releases them, and a posted deposit cannot be edited or cancelled.
- Switch the active branch while viewing or editing an existing deposit and confirm it still uses the deposit's saved branch.

Automated list behavior checks: `node --test scripts/test-bank-deposit-list.mjs` covers search, inclusive date/status filtering, status counts, actual TanStack sorting/pagination, and column visibility. These checks do not verify browser layout or the database workflow.

## Review boundaries

Posting currently records the operational bank deposit only. Do not add ledger entries or claim Bank Reconciliation integration without resolving the accounting treatment and the mock reconciliation workflow. A posted source receipt can still be cancelled in its own module; this cross-module guard remains outstanding.
