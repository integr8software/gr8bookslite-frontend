# Request for Payment decisions

| Decision | Date | Source |
|---|---|---|
| RFP lines have the same fields and table layout as PCV lines | 2026-11-25 | User request and answer in the implementation session |
| Ref Type and Ref Number are removed from the item table; references show in Reference Information (Cash Advance pattern) | 2026-11-25 | User |
| The backend calculates VAT and EWT; the screen is a preview | 2026-11-25 | User |
| Line supplier defaults to the header payee; copied lines are locked to it | 2026-11-25 | User |
| Regenerate only the RFP parts of the API client | 2026-11-25 | User |
| The payable column and the totals row are labelled "Net Amount Payable", not PCV's "Net Disbursement" | 2026-11-25 | Implementation choice: an RFP requests a payment and disburses nothing |
| Disbursement Type and EWT Code (when an EWT treatment is set) are required on every submission | 2026-11-25 | Follows from RFP having no data yet (user, 25 November 2026) |
| Reference Information empty text is the shared default, "No linked references" | 2026-11-25 | User |
| ~~Totals withholding row is "Less: Expanded Withholding Tax", with no percentage~~ (totals section removed 2026-12-14) | 2026-11-25 | User |
| VAT is included in the entered amount at any rate; zero-rated codes are 0%. Fixed in the shared code, so PCV also gets the fix | 2026-11-25 | User |
| Header Requestor, Responsibility Center and Project come from backend lookups | 2026-11-25 | User |
| Cash is the Payment Type classification CASH; the built-in "Cash" option is removed from RFP, Cash Voucher and Disbursement Voucher (receipts and Cash Sales Invoice unchanged). A "Cash" Payment Type is seeded for every company and existing rows are relinked | 2026-11-25 | User (supersedes "the built-in Cash payment type stays") |
| Payment Method optional; Cash → CV, other → DV, empty → either | 2026-11-25 | User |
| ~~Allow Partial Payments header checkbox: on = any mix of CV/DV; off = one voucher pays in full~~ (superseded 2026-12-14) | 2026-11-25 | User |
| Allow Partial Payments field and `allow_partial_payments` column removed; partial payment always allowed; Payment Method alone decides CV/DV | 2026-12-14 | User |
| Only Approved requests are paid; Closed when posted vouchers cover it; cancelling a voucher reopens it | 2026-11-25 | User |
| A posted DV pays the request only once all its checks are released (as in Cash Advance); releasing/undoing a check re-syncs Closed/Approved | 2026-12-01 | User |
| Petty Cash Vouchers count against the request balance | 2026-11-25 | User |
| Requests for Payment and Petty Cash Vouchers count against the APV balance they copy | 2026-11-25 | User ("fix bugs") |
| Tax columns hidden by default (actual taxes apply only in the CV/DV); Net Amount Payable can be hidden and is hidden by default; Request for Payment Totals section removed | 2026-12-14 | User |
| Check requests can carry a Payment Schedule; each Disbursement Voucher pays one row (see business-rules.md) | 2026-12-26 | User |
| No legacy-line handling (no fallback EWT %, no migration backfill) | 2026-11-25 | User: RFP has no data yet and is still in development |

## Invariants

- The screen preview and `calculateRequestForPaymentLineAmounts` must give the same figures. Both test files assert the same examples.
- The header amount equals the sum of line Net Amount Payable.
