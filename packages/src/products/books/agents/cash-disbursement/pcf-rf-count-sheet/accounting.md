# Count Sheet accounting and calculations

## Implemented calculations

```text
denomination amount = round(denomination * quantity, 2)
cashOnHand = sum denomination amounts
checksOnHand = sum entered check amounts
cashAndChecks = cashOnHand + checksOnHand
outstandingVouchers = sum entered voucher amounts
actualPettyCashOnHand = cashAndChecks - outstandingVouchers
overShort = actualPettyCashOnHand - authorizedFundAmount
```

Example: cash 8,000, checks 1,000, voucher evidence 1,000, authorized fund 10,000 produces actual 8,000 and over/short **-2,000** under current code. The frontend uses the same subtraction formula. Do not silently change this to an imprest reconciliation formula that adds vouchers; the intended accounting meaning needs confirmation. No correction journal is produced by either formula.

Server create/update recompute totals; input denomination amount is not authoritative. Cash/check/voucher evidence is a count record, not a balanced posting journal. Fund establishment, replenishment payment and variance adjustment require their own accounting evidence; this module does not create them. Formula policy remains unresolved in [known issues](known-issues.md).
