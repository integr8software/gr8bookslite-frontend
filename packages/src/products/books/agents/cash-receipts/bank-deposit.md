# Bank Deposit

Route: `/books/cash-receipts/bank-deposit`. The list, add, and view pages use the `BD` API and follow Cash Receipt header/table styling. The add page selects eligible posted OR/CR cash receipts returned by the backend. The backend determines amounts and enforces source reservation. Drafts may be submitted or cancelled from the view page. Submission follows a matching BD approval rule when present and posts directly otherwise.

The add page shows each receipt's cash GL account, selected currency and total, and proposed debit and credit entries before saving. The bank and available-receipt read endpoints provide the account labels for this preview. Mixed currencies or exchange rates are identified before save; the backend remains authoritative when the draft is created.

The proposed and saved accounting entries use the shared read-only Data Entry table layout used by Petty Cash Voucher: numbered rows, configurable columns, and debit/credit totals with a variance. Bank Deposit does not use the "Memo Only" label. The columns place Party Name after Credit and Particulars after Party Name. Each source credit row shows its payer under Party Name and receipt number under Particulars; the bank debit row leaves those fields blank. Proposed entries remain empty until a bank account and receipts are selected.

The transaction support panel saves deposit slips and supporting documents with the draft; attachment changes on a saved draft must be saved before submission. The approval and audit columns use the BD history endpoints. A matching BD rule sends submission to Approval Management; with no matching rule, submission posts directly. The Approval Management inbox links back to the BD view page.

The Deposit No. field follows `BD` Transaction Number Setup. Auto shows a non-reserving preview; the backend allocates the final configured number when the draft is saved. Manual requires an entered number and the backend validates uniqueness. The Deposit Slip No. field is a separate bank reference. A saved Bank Deposit keeps its number through submission and approval.

Do not treat the Bank Reconciliation screen as a live data source. It currently uses sample in-memory data; posted BD journals are not matched there yet. See `gr8bookslite-backend/docs/modules/cash-receipts/bank-deposit/BANK_DEPOSIT_DOCUMENTATION.md` for the posted accounting contract and remaining integration work.
