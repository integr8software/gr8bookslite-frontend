# Cash Advance accounting

Approval authorizes funding; no CA-owned payment journal is written. Effective CV/DV release debits Employee Advance and credits cash/bank. Posted JV liquidates expenses and clears advance/recognizes employee payable. AR/CR/OR refund debits cash/bank and credits advance; reimbursement CV/DV debits employee payable and credits cash/bank. Reimbursement is excluded from Released.

## CA settlement arithmetic

Authoritative source: `gr8bookslite-backend/src/books/cash-disbursement/cash-advance/cash-advance-settlement.util.ts` and settlement service `state()`.

```text
commitment = approvedAmount when stored, otherwise requested amount
unreleased = commitment - effective releases - cancelledReleaseAmount
advanceOutstanding = released - min(netLiquidated, released) - effectiveRefunds
reimbursementOutstanding = max(netLiquidated - released, 0) - effectiveReimbursements
postedPayableRemaining = liquidation payable credits - effective reimbursement payable debits
```

Net liquidation follows posted employee advance/payable credits for the matching employee. Tax liabilities are not employee funding. Settlement status is Not Ready until final posting readiness; negative settlement balances are also Not Ready. Remaining source availability is floored at zero and bounded by both source remaining and CA outstanding.

New/edited CA liquidation JVs suppress withholding defaults in the current frontend. Historical posted JVs with EWT remain interpreted from their posted journals. The following historical example is retained for regression protection; it is not an instruction to reintroduce withholding controls.

## Balanced CA examples

Release of PHP 5,000:

| Account | Debit | Credit |
| --- | ---: | ---: |
| Employee Advance | 5,000.00 | |
| Cash/bank | | 5,000.00 |
| Total | 5,000.00 | 5,000.00 |

Exact liquidation: expense debit 5,000 / Employee Advance credit 5,000; nothing to refund or reimburse.

Underspend: expense debit 4,500 / Employee Advance credit 4,500, followed by refund cash debit 500 / Employee Advance credit 500. Employee advance clears and cash returned totals 500.

Overspend with no withholding: expense debit 5,500 / Employee Advance credit 5,000 / Employee Payable credit 500. Reimbursement debits Employee Payable 500 and credits cash/bank 500.

Historical inclusive-withholding case retained from existing settlement documentation:

| Liquidation account | Debit | Credit |
| --- | ---: | ---: |
| Expense | 4,910.72 | |
| Input VAT | 589.28 | |
| Employee Advance | | 5,000.00 |
| Employee Payable | | 450.90 |
| EWT Payable | | 49.10 |
| Total | 5,500.00 | 5,500.00 |

Actual employee spending = 5,450.90; reimbursement = **450.90**, not 500 or 550. Debit Employee Payable 450.90 / credit bank 450.90. Do not add an EWT offset or treat reimbursement as a fresh advance release. The retained per-row aggregate figures are historical regression fixtures, not a single-line VAT rounding prescription.

## Posting controls

CA settlement reads posted JournalEntryHeader/Detail with matching document reference, accounts and party. Reference text/status/preview alone is insufficient. Pending documents reserve but do not pay. Closing requires completed commitment, final posted liquidation, zero derived and posted payable balances and no pending/unlinked evidence. Historical negative settlement blocks readiness rather than rewriting posted journals.

CV accounting validation checks balance when journals are supplied; its writer can omit a journal if no resolved rows/branch. CA independently requires effective journal evidence. New/edited liquidation UI suppresses withholding defaults; historical EWT is retained, not removed to force reimbursement. Tax fixtures document application arithmetic, not current tax advice.
