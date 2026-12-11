# Bank Deposit

Route: `/books/cash-receipts/bank-deposit`. The list, add, and view pages use the `BD` API and follow Cash Receipt header/table styling. The add page selects eligible posted OR/CR cash receipts returned by the backend. The backend determines amounts and enforces source reservation. Drafts may be submitted or cancelled from the view page. Submission follows a matching BD approval rule when present and posts directly otherwise.

The add page shows each receipt's cash GL account, selected currency and total, and proposed debit and credit entries before saving. The bank and available-receipt read endpoints provide the account labels for this preview. Mixed currencies or exchange rates are identified before save; the backend remains authoritative when the draft is created.

The transaction support panel saves deposit slips and supporting documents with the draft; attachment changes on a saved draft must be saved before submission. The approval and audit columns use the BD history endpoints. A matching BD rule sends submission to Approval Management; with no matching rule, submission posts directly. The Approval Management inbox links back to the BD view page.

Do not treat the Bank Reconciliation screen as a live data source. It currently uses sample in-memory data; posted BD journals are not matched there yet. See `gr8bookslite-backend/docs/modules/cash-receipts/bank-deposit/BANK_DEPOSIT_DOCUMENTATION.md` for the posted accounting contract and remaining integration work.
