# Request for Payment statuses

Draft, For Approval, Approved, Disapproved, Cancelled, Closed. Helpers: `packages/src/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants.ts`.

## Dedicated status transitions

| From | Actions |
|---|---|
| Draft | Edit, Submit, Delete Draft |
| For Approval | Approve, Disapprove, Return to Draft, Cancel |
| Approved | Undo Approval, Cancel |
| Disapproved | Undo Disapproval, Return to Draft, Cancel |

**Current Implementation.** Only Draft records can be edited (`update` rejects other statuses). Submitted statuses (For Approval, Approved, Closed) run `assertReady`. Closed has no screen action in this module: the server sets it when posted vouchers pay the whole request (a posted DV counts only once all its checks are released) and sets Approved again when a paying voucher is cancelled or a check release is undone (`syncRequestForPaymentStatus`, also run by `DisbursementVoucherCheckReleaseService`). An Approved request with vouchers reserving it cannot be cancelled or returned to For Approval.
