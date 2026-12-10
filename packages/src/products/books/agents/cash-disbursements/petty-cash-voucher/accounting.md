# Petty Cash Voucher accounting

Saved PCV stores supplier expense/tax/cash evidence; its service does not write a module-owned journal. The accounting table is a derived preview. Later replenishment/payment owns ledger posting; do not treat preview or postedAt audit fields as cash movement.

Owner: `packages/src/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData.ts` and backend `gr8bookslite-backend/src/books/cash-disbursements/petty-cash-voucher/petty-cash-voucher.service.ts` createDetails. Supplied tax breakdowns are stored with fallbacks (net-of-VAT = gross - VAT; net payable = gross - ATC where omitted). This is not independent server tax recalculation. PCV/RF tax calculations use shared `packages/src/shared/data/tax/TaxData.ts` treatment helpers; Gross Up treats entered cash as target payment.

## Amounts and example

Illustrative gross 1,120 with VAT-inclusive base 1,000, VAT 120, Inclusive EWT 20 gives net supplier cash 1,100. This is arithmetic evidence, not tax advice or a universal company setup.

| Destination payment account | Debit | Credit |
| --- | ---: | ---: |
| Configured expense | 1,000.00 | |
| Input VAT | 120.00 | |
| EWT Payable | | 20.00 |
| Cash/bank | | 1,100.00 |
| Total | 1,120.00 | 1,120.00 |

Track gross, VAT, withholding and actual cash separately. Header amount is net cash; report/candidate gross must not replace it. Supplier snapshot matching and zero-net-to-gross fallbacks require regression coverage.

Payment journal validation and persistence belong to `gr8bookslite-backend/src/books/cash-disbursements/cash-voucher/` and `gr8bookslite-backend/src/books/cash-disbursements/disbursement-voucher/`. Supplied journals must balance with valid posting accounts; generated rows are counterparts, not additional source use. A CV writer can omit journal creation when no resolved rows or branch exist, so a nominal status alone is not sufficient accounting evidence.

Cancelling unused evidence changes status/availability and audit; it is not a journal reversal. Correct posted destination documents through their supported accounting controls. PCF/RF Count Sheet variance does not automatically adjust this module or post a journal. No automatic fund establishment/balance engine was verified.
