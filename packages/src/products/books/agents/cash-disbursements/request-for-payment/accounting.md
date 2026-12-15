# Request for Payment accounting

An RFP posts nothing. The amounts are a request breakdown.

## Amounts and example

**Current Implementation**, shared with PCV (`calculateDisbursementLineTaxFields`; backend `calculateRequestForPaymentLineAmounts`):

- The entered amount includes VAT at any rate above zero: Net of VAT = Gross / (1 + rate) and VAT = Net × rate. EWT is taken on the Net of VAT.
- A zero-rated or exempt VAT code has 0% VAT, so Net of VAT = Gross and EWT is taken on the Gross.
- Inclusive: Gross = entered amount; Net Amount Payable = Gross − EWT.
- Gross Up: Gross is raised so that Gross − EWT = entered amount.

| Entered | VAT | EWT | Treatment | Gross | VAT amount | Net of VAT | EWT amount | Net Amount Payable |
|---|---|---|---|---|---|---|---|---|
| 1,120.00 | 12% | 2% | Inclusive | 1,120.00 | 120.00 | 1,000.00 | 20.00 | 1,100.00 |
| 1,100.00 | 12% | 2% | Gross Up | 1,120.00 | 120.00 | 1,000.00 | 20.00 | 1,100.00 |
| 1,050.00 | 5% | 2% | Inclusive | 1,050.00 | 50.00 | 1,000.00 | 20.00 | 1,030.00 |
| 1,000.00 | 0% (V2) | 2% | Inclusive | 1,000.00 | 0.00 | 1,000.00 | 20.00 | 980.00 |

## Totals (section 5)

| Row | Value |
|---|---|
| Subtotal (Gross Amount) | Sum of line Gross |
| Net of VAT | Sum of line Net of VAT |
| Input VAT | Sum of line VAT |
| Less: Expanded Withholding Tax | Sum of line EWT, shown as a deduction |
| **Net Amount Payable** | Sum of line Net Amount Payable (the header amount) |

The total does not change when rows are hidden. This matches Disbursement Voucher.
