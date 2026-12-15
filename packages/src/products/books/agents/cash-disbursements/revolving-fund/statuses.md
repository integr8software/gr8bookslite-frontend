# Revolving Fund statuses

Owner: `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund/revolving-fund.service.ts`, dedicated status transition table, readiness and protected-usage guards.

| Stored status | Meaning |
| --- | --- |
| DRAFT | Editable incomplete expense evidence |
| FOR_APPROVAL | Awaiting configured approvers |
| SAVED | Approved evidence eligible for Revolving Fund Replenishment; no module-owned payment journal |
| DISAPPROVED | Rejected evidence |
| CANCELLED | Cancelled transaction |
| CLOSED | Enum exists; no normal dedicated transition into Closed was verified |

## Dedicated status transitions

Approved below means SAVED for RF.

| From | Nominal targets |
| --- | --- |
| Draft | For Approval, Approved |
| For Approval | Draft, Approved, Disapproved, Cancelled |
| Approved | Draft, For Approval, Cancelled |
| Disapproved | Draft, For Approval, Cancelled |
| Cancelled | Approved |
| Closed | None through generic status endpoint |



The matrix is not an authorization grant. Delete Draft requires an unposted Draft; Draft cancellation is rejected. Returning Saved to Draft and restoring Cancelled to Saved require approval disabled plus usage checks. For Approval resolves to Saved when there is no active rule/setup with approvers. With postedAt populated, the audit guard permits Saved -> Draft or Cancelled, but can block the nominal Saved -> For Approval edge.

Draft, For Approval and Saved are evidence states; final approval can populate posted audit fields without creating this module's journal. Direct create/Draft-edit payloads accept status fields without uniformly invoking the dedicated transition table. Do not infer approval authorization or GL posting from a timestamp alone.

Downstream Revolving Fund Replenishment Draft, For Approval and Saved consume available gross/net. Protected status changes can consider any noncancelled/nondeleted replenishment, including Disapproved. Availability and correction eligibility can disagree. Cancellation/deletion of a child generally releases consumption, but is not an automatic reversal journal.
