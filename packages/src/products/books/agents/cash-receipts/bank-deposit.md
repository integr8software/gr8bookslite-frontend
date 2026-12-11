# Bank Deposit

Route: `/books/cash-receipts/bank-deposit`. The list, add, and view pages use the `BD` API and follow Cash Receipt header/table styling. The add page selects eligible posted OR/CR cash receipts returned by the backend. The backend determines amounts and enforces source reservation. Drafts may be posted or cancelled from the view page.

Do not treat the Bank Reconciliation screen as a live data source. It currently uses sample in-memory data; posted BD journals are not matched there yet. The current BD workflow has no Approval Management handler. See `gr8bookslite-backend/docs/modules/cash-receipts/bank-deposit/BANK_DEPOSIT_DOCUMENTATION.md` for the posted accounting contract and remaining integration work.
