# Revolving Fund Replenishment accounting

Saved RFR consolidates source expense evidence and does not write its own payment journal. CV/DV copied from it owns the cash/bank posting. Do not book the same expense once for the source and again merely because this replenishment shows a preview.

Owner: `packages/src/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentData.ts` and backend `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund-replenishment/revolving-fund-replenishment.service.ts` createDetails. Supplied tax breakdowns are stored with fallbacks (net-of-VAT = gross - VAT; net payable = gross - ATC where omitted). This is not independent server tax recalculation. Copied supplier tax metadata is preserved; manual recalculation helpers are separate implementations.

## Amounts and example

Illustrative gross 1,120 with VAT-inclusive base 1,000, VAT 120, Inclusive EWT 20 gives net supplier cash 1,100. This is arithmetic evidence, not tax advice or a universal company setup.

| Destination payment account | Debit | Credit |
| --- | ---: | ---: |
| Configured expense | 1,000.00 | |
| Input VAT | 120.00 | |
| EWT Payable | | 20.00 |
| Cash/bank | | 1,100.00 |
| Total | 1,120.00 | 1,120.00 |

Track remaining gross and net separately: source gross/net less active consumption. Example half-copy gross560/net550 leaves gross560/net550. Current raw PCV/RF references can bypass this module's source-validation path; see known issues. On the outgoing payment side, the copy-source service aggregates active CV/DV usage, excludes current edited target and ignores generated VAT/EWT/cash rows.

Payment journal validation and persistence belong to `gr8bookslite-backend/src/books/cash-disbursements/cash-voucher/` and `gr8bookslite-backend/src/books/cash-disbursements/disbursement-voucher/`. Supplied journals must balance with valid posting accounts; generated rows are counterparts, not additional source use. A CV writer can omit journal creation when no resolved rows or branch exist, so a nominal status alone is not sufficient accounting evidence.

Cancelling unused evidence changes status/availability and audit; it is not a journal reversal. Correct posted destination documents through their supported accounting controls. PCF/RF Count Sheet variance does not automatically adjust this module or post a journal. No automatic fund establishment/balance engine was verified.
