# Request for Payment business rules

## Item lines

- **Expected Behavior (confirmed by the user, 25 November 2026).** Lines have the PCV fields: Supplier/Payee, Disbursement Type, Gross Amount, VAT Type/VAT %/VAT Amount/Net of VAT, EWT Treatment/EWT Code/EWT %/EWT Amount, Net Amount Payable, Responsibility Center, Particulars and Date.
- **Expected Behavior (confirmed).** The line Supplier/Payee defaults to the header payee. A manual line may pick another supplier. Lines copied from a PO or APV always use the header payee.
  - **Current Implementation:** the screen locks the supplier cell on copied lines. `syncRequestForPaymentItemsWithPayee` moves lines onto a new header payee when they still show the previous one, show no payee, or are copied. On the server, `resolveDetailLine` uses the header payee for copied lines and for lines with no supplier.
- **Expected Behavior (confirmed).** The backend calculates VAT and EWT. The screen shows a preview using the same formula.
- **Current Implementation.** On submit, every line needs an amount above zero, a Disbursement Type and a Supplier/Payee. Particulars are optional (max 500) and follow the header Remarks like Cash Vouchers (confirmed by the user, 30 November 2026). A line with an EWT treatment also needs an EWT Code (`RequestForPaymentValidation.ts`). The backend `assertReady` checks Disbursement Type and EWT Code on every submission and submitted status change.
- **Current Implementation.** VAT % and EWT % come only from the Tax catalog. A zero-rated or exempt VAT code (for example `V2`, `V6`) is 0%.
- **Expected Behavior (confirmed by the user, 25 November 2026).** RFP has no production data and is still in development, so there is no legacy-line handling.
- Duplicating a copied line makes a manual line: the duplicate drops its source identity, so the same source line cannot be claimed twice.

## Copy From

- The source document must be posted, in the same branch, with the same payee and currency.
- A copied amount must be above zero and no more than the source line amount.
- **Expected Behavior (fixed 25 November 2026).** Copying an APV consumes it: the request's amount per APV cannot exceed what Cash/Disbursement Vouchers, other Requests for Payment (not Cancelled or Disapproved) and Petty Cash Vouchers left. The APV's own Copy From balance for CV/DV counts these requests too.
- A source line can be copied once per request.
- **Current Implementation (2026-12-21).** Copy From also lists Purchase Requests. Picking one copies its approved Purchase Orders, and the saved lines keep the Purchase Order entry as their source. A request with no copyable Purchase Order stays listed as disabled with the reason. See `PurchaseRequestCopyFromData.ts`.

## Payment Method and payment (confirmed by the user, 25 November 2026)

- **Expected Behavior.** Payment Method is optional, on the screen and on the server. Cash is a Payment Type classified **Cash**; there is no built-in "Cash" option and no Payment Type is treated as cash because of its name.
- **Expected Behavior.** Voucher rule: Cash classification → Cash Voucher; any other classification → Disbursement Voucher; no Payment Method → Cash or Disbursement Voucher.
- **Expected Behavior.** Partial payment is always allowed: any number of the allowed vouchers may each pay part of the request until its balance is zero. The Allow Partial Payments field was removed (user decision 2026-12-14).
- **Expected Behavior.** Only Approved requests can be paid. Draft and For Approval vouchers reserve the balance; the request is Closed only when posted Cash Vouchers whose cash is released (user decision 2026-12-02), posted Disbursement Vouchers whose checks are all released, and saved Petty Cash Vouchers cover it. It reopens to Approved when they no longer do, including when a cash or check release is undone (user decision 2026-12-01, same as Cash Advance).
- **Expected Behavior.** Petty Cash Vouchers that copy a request count against its balance and are rejected beyond it. They are allowed whatever the Cash/Disbursement Voucher rule says.
- **Current Implementation.** `gr8bookslite-backend/src/books/cash-disbursements/request-for-payment/copy-from/request-for-payment-copy-source.service.ts` (balances, advisory lock, voucher rule, Closed/Approved sync) and `.../utils/request-for-payment-voucher-rules.util.ts`. Voucher lines carry the request line as `RFP-DETAIL:<id>` and are saved as allocation rows.

## Header amount

**Current Implementation.** The header `amount` is the sum of line `total_amount` (Net Amount Payable), recalculated on the server after lines are resolved.

## RFP to CV/DV hand-off (confirmed by the user, 30 November 2026)
- **Expected Behavior.** On an RFP hand-off, the request's requestor, payee, remarks, project and payment method win over the CV/DV Add defaults. The hand-off never restores a plain Add draft (`sourceRfpId` makes the Add source-driven).
- **Expected Behavior.** An RFP whose payee differs from lines already copied onto the voucher is rejected with a toast.
- **Expected Behavior.** Saving or changing the status of a CV/DV refreshes Request for Payment queries. The auto-copy waits for the candidate refetch.
- **Expected Behavior.** The Create voucher step is "Not payable" for Cancelled or Disapproved requests; a Draft in view mode asks to submit first. A step that saves from Add/Edit replaces the URL with the view page.
- **Expected Behavior.** On a requestor change, lines that move to the new requestor take its VAT/EWT defaults.
- **Expected Behavior.** The action page Cancel button follows `canCancelRequestForPayment`; status buttons are disabled while busy; Approve has optional Remarks.
- **Expected Behavior.** An `/edit/<id>` link to a non-Draft request redirects to its view page (only Draft is editable).
- **Expected Behavior.** On a DV hand-off the request's Payment Method (when it is an active payment type) also drives the generated payment entries and resets the payment details, as picking it on the form does.
- **Confirmed Correct.** CV/DV Copy From lists approved requests: opening the picker refetches every source query, including the RFP one that is disabled until then.
- **Expected Behavior (fixed 1 December 2026).** A CV/DV paying a Request for Payment shows the tracker Request for Payment -> voucher, and its Reference Information row shows the request's date and a View link. The request is found from the hand-off id or the Voucher Reference No. (`useRequestForPaymentVoucherSource`), because a paid (Closed) request is no longer a Copy From candidate.

## Payment Schedule for checks (confirmed by the user, 26 December 2026)

- **Expected Behavior.** Any Payment Method classified **Check** can carry a schedule of checks. No separate PDC payment method is needed: a later due date makes the check post-dated. Changing to another Payment Method clears the schedule, on the screen and on the server.
- **Expected Behavior.** The first rows come from Terms, RFP Date and Net Amount Payable, with the Purchase Order rules. Saved rows are never regenerated; Reset to Terms does it on request.
- **Expected Behavior.** The schedule is optional. On submission, rows must total the Net Amount Payable exactly, have amounts above zero and be due on the RFP Date or later. Drafts are not checked.
- **Expected Behavior.** Each Disbursement Voucher pays the earliest unpaid row. Its amount and Check Date are filled in and stay editable. An underpaid row's remainder is offered next, and an overpayment is taken from the earliest open rows.
- **Expected Behavior.** Cancelling a Disbursement Voucher makes its own row available again (`requestForPaymentScheduleId` on the voucher line).
- **Expected Behavior.** The schedule shows on the RFP screen only. It is not printed.
