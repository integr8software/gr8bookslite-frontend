# Cash Advance statuses

| Stored status | Meaning |
| --- | --- |
| DRAFT | Editable request, no authorization/release |
| FOR_APPROVAL | Configured approval pending |
| POSTED | Approved and eligible for release; not cash paid |
| DISAPPROVED | Rejected request |
| CANCELLED | Cancelled authorization |
| CLOSED | Supported closure through reconciled settlement |

## Dedicated transitions

| From | Nominal targets |
| --- | --- |
| DRAFT | FOR_APPROVAL, POSTED |
| FOR_APPROVAL | DRAFT, POSTED, DISAPPROVED, CANCELLED |
| POSTED | DRAFT, FOR_APPROVAL, CANCELLED |
| DISAPPROVED | DRAFT, FOR_APPROVAL, CANCELLED |
| CANCELLED | POSTED |
| CLOSED | No generic transition; reconciliation reopen is separate |

Owner: `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/cash-advance.service.ts`. Submit resolves For Approval to Posted without an active workflow; direct Posted approval is rejected with an active workflow. Return-to-Draft/restoration have approval-disabled and usage restrictions. Draft cancel is rejected; only unposted Draft can be deleted. Active CV/DV usage blocks changes and drives hasActiveVoucherUsage UI hiding.

The table covers dedicated status handling, not every create/Draft-edit payload: enum status fields can bypass that table/readiness locally. K6 at `packages/src/products/books/agents/cash-disbursements/petty-cash-replenishment/known-issues.md` retains this cross-module write-path finding.

## CA derived statuses

Release: Not Released, Partially Released, Fully Released. Liquidation display: Over Liquidated, Under Liquidation, Liquidated and readiness/progress labels. Settlement: Not Ready, For Refund, Partially Refunded, For Reimbursement, Partially Reimbursed, Settled. These are calculated, not additional Prisma CA enum values.

Closing requires all release commitment fulfilled by effective release plus cancelled remainder, posted liquidation readiness, zero advance and payable settlement balances, zero posted employee payable remainder, no pending release/liquidation/settlement documents, and no unresolved unlinked posted sources. Auto Close or the explicit close endpoint performs the status change. Generic status update rejects `CLOSED`. Reopen is available only for an already closed CA whose reconciliation no longer passes.
