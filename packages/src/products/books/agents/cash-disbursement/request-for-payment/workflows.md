# Request for Payment workflow

1. Create: the Requestor defaults to the active user's party when one exists. Picking or adding a Requestor fills the header from the party: Payment Method (default Payment Type), Bank and To Bank / To Account No. (when the Payment Type uses a bank), Terms, and Responsibility Center. A Responsibility Center the user changed is kept (`RequestForPaymentPartyDefaultsData.ts`).
2. Payment Method is optional. Allow Partial Payments is a header checkbox.
3. Optionally copy lines from posted POs or APVs. Copied lines appear in Reference Information, one row per source document, with the source amount and a link. An APV can only be copied up to what Cash/Disbursement Vouchers, other Requests for Payment and Petty Cash Vouchers have not already taken.
4. Enter lines. Choosing a vendor, or adding one from the row, fills its VAT Type, EWT Code, EWT Treatment and Responsibility Center (`RequestForPaymentLineTaxData.ts`). EWT Treatment follows the vendor's default (Inclusive or Gross Up) when an EWT Code resolves; otherwise Inclusive with an EWT Code, None without.
5. Save as Draft (no line checks), or Save and Submit. Submitting goes to For Approval when an approval workflow is active, otherwise straight to Approved.
6. Approve, Disapprove, Return to Draft, Undo Approval/Disapproval, or Cancel (see statuses). An approved request already being paid by vouchers cannot be cancelled or returned for approval.
7. Process flow (tracker on the form): Request for Payment → Cash Voucher or Disbursement Voucher.
   - The tracker saves the request first. When it is Approved it opens the voucher add page with `?sourceRfpId=&sourceRfpNo=`, which copies the request's remaining balance. Otherwise it shows the approval-required toast that returns to the voucher afterwards.
   - Which voucher: Payment Method classified Cash → Cash Voucher; any other Payment Method → Disbursement Voucher; no Payment Method, or Allow Partial Payments on → the user chooses.
   - Cash and Disbursement Vouchers also list "Request for Payment" under Copy From.
8. The request is Closed when posted vouchers (and saved Petty Cash Vouchers) pay all of it, and back to Approved if one of them is cancelled.

Printing: the preview and PDF list Disbursement Type, Supplier/Payee, Particulars, Gross Amount, VAT Amount, EWT Amount and Net Amount Payable. Their totals are Net Amount Payable.
