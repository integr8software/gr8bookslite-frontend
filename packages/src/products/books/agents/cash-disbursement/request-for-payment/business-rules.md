# Request for Payment business rules

## Item lines

- **Expected Behavior (confirmed by the user, 25 November 2026).** Lines have the PCV fields: Supplier/Payee, Disbursement Type, Gross Amount, VAT Type/VAT %/VAT Amount/Net of VAT, EWT Treatment/EWT Code/EWT %/EWT Amount, Net Amount Payable, Responsibility Center, Particulars and Date.
- **Expected Behavior (confirmed).** The line Supplier/Payee defaults to the header payee. A manual line may pick another supplier. Lines copied from a PO or APV always use the header payee.
  - **Current Implementation:** the screen locks the supplier cell on copied lines. `syncRequestForPaymentItemsWithPayee` moves lines onto a new header payee when they still show the previous one, show no payee, or are copied. On the server, `resolveDetailLine` uses the header payee for copied lines and for lines with no supplier.
- **Expected Behavior (confirmed).** The backend calculates VAT and EWT. The screen shows a preview using the same formula.
- **Current Implementation.** On submit, every line needs particulars, an amount above zero, a Disbursement Type and a Supplier/Payee. A line with an EWT treatment also needs an EWT Code (`RequestForPaymentValidation.ts`). The backend `assertReady` checks Disbursement Type and EWT Code on every submission and submitted status change.
- **Current Implementation.** VAT % and EWT % come only from the Tax catalog. A zero-rated or exempt VAT code (for example `V2`, `V6`) is 0%.
- **Expected Behavior (confirmed by the user, 25 November 2026).** RFP has no production data and is still in development, so there is no legacy-line handling.
- Duplicating a copied line makes a manual line: the duplicate drops its source identity, so the same source line cannot be claimed twice.

## Copy From

- The source document must be posted, in the same branch, with the same payee and currency.
- A copied amount must be above zero and no more than the source line amount.
- **Expected Behavior (fixed 25 November 2026).** Copying an APV consumes it: the request's amount per APV cannot exceed what Cash/Disbursement Vouchers, other Requests for Payment (not Cancelled or Disapproved) and Petty Cash Vouchers left. The APV's own Copy From balance for CV/DV counts these requests too.
- A source line can be copied once per request.

## Payment Method and payment (confirmed by the user, 25 November 2026)

- **Expected Behavior.** Payment Method is optional, on the screen and on the server. Cash is a Payment Type classified **Cash**; there is no built-in "Cash" option and no Payment Type is treated as cash because of its name.
- **Expected Behavior.** Voucher rule: Cash classification → Cash Voucher; any other classification → Disbursement Voucher; no Payment Method → Cash or Disbursement Voucher.
- **Expected Behavior.** Allow Partial Payments on: any mix of Cash and Disbursement Vouchers pays the request until its balance is zero (Payment Method only suggests the voucher). Off: one voucher pays every line in full.
- **Expected Behavior.** Only Approved requests can be paid. Draft and For Approval vouchers reserve the balance; the request is Closed only when posted Cash/Disbursement Vouchers and saved Petty Cash Vouchers cover it, and reopens to Approved when they no longer do.
- **Expected Behavior.** Petty Cash Vouchers that copy a request count against its balance and are rejected beyond it. They are allowed whatever the Cash/Disbursement Voucher rule says, but Allow Partial Payments still applies.
- **Current Implementation.** `gr8bookslite-backend/src/books/cash-disbursement/request-for-payment/copy-from/request-for-payment-copy-source.service.ts` (balances, advisory lock, voucher rule, Closed/Approved sync) and `.../utils/request-for-payment-voucher-rules.util.ts`. Voucher lines carry the request line as `RFP-DETAIL:<id>` and are saved as allocation rows.

## Header amount

**Current Implementation.** The header `amount` is the sum of line `total_amount` (Net Amount Payable), recalculated on the server after lines are resolved.
