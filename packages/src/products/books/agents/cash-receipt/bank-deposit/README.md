# Bank Deposit module guidance

## Goal

Record cash and check receipt items deposited into a company bank account. The module appears under Books → Cash Receipt.

## Current implementation

- `/books/cash-receipt/bank-deposit` lists persisted deposits.
- Add/Edit forms select posted receipt detail lines and an active bank account.
- The receipt sources are Official Receipt, Collection Receipt, Acknowledgement Receipt, and Provisional Receipt. Cash payment type lines and check lines with check numbers are eligible.
- One line can be reserved by one non-cancelled deposit at a time, including drafts. Cancel a draft to release its source lines.
- Deposits are single-currency and cannot exceed a complete receipt detail line. Drafts can be edited; posting freezes the deposit.
- Creating a deposit requires an active branch. Editing and viewing an existing deposit use its saved branch, even if the active branch changes.
- Backend implementation and unresolved production rules are documented in `gr8bookslite-backend/docs/modules/cash-receipt/bank-deposit/README.md`.

## Review boundaries

Posting currently records the operational bank deposit only. Do not add ledger entries or claim Bank Reconciliation integration without resolving the accounting treatment and the mock reconciliation workflow. A posted source receipt can still be cancelled in its own module; this cross-module guard remains outstanding.
