# Cash Advance system flow across modules

Read the separate business procedure in [process.md](process.md). This document describes system events, source attribution, handoffs and failure paths across modules. Reviewed 10 November 2026.

## End-to-end flow

```mermaid
flowchart TD
  A[Encoder creates CA Draft] --> B{Active approval workflow}
  B -->|Yes| C[For Approval]
  C -->|Final approval| D[CA POSTED - authorized]
  B -->|No| D
  C -->|Disapprove or correct| A
  D --> E[Copy Employee Advance into CV or DV]
  E --> F[Post release and journal]
  F --> G[Copy eligible release into liquidation JV]
  G --> H[Record expense rows and post balanced JV]
  H --> I{Net employee spending vs release}
  I -->|Lower| J[Post AR CR or OR refund]
  I -->|Higher| K[Copy posted JV into reimbursement CV or Check DV]
  I -->|Equal| L[Reconcile commitment and pending documents]
  J --> L
  K --> L
  L --> M{Auto Close enabled}
  M -->|Yes| N[CLOSED after qualifying event]
  M -->|No| O[Manual Close when eligible]
  O --> N
```

## Actions, internals, and results

| Stage / actor | Trigger and internal behavior | Success / failure / test |
| --- | --- | --- |
| Encode / CA creator | Add route; select branch, document date, requestor/default account, currency, purpose, employee rows, Date Needed and term/due information. `useCashAdvance.ts` maps through `CashAdvanceApi.ts`; service `createRows` resolves references | Draft persists incomplete work with temporary number; invalid company references/dates/IDs fail. Test save/reload and subsequent submission |
| Submit / encoder | Submit existing Draft or submitted save. Service checks default account, complete nonzero employee row, Date Needed/term and employee request policy; numbers assigned in transaction | Active workflow -> For Approval; otherwise CA Posted. Test both settings and rollback on invalid request |
| Approve / configured approver | CA approval hooks or Approval Transactions. With amount approval enabled, stable row IDs identify each approved amount, bounded by request, with positive total | Requested values retained; approved amounts saved and release becomes eligible. Invalid/out-of-range IDs or amounts reject approval |
| Release / payment preparer | CV/DV Copy From **Employee Advance**; CA detail ID and `CA:<transactionNo>` preserve attribution. Approved/requested amount less active reservations determines availability | Draft/pending CV/DV reserves; posted document with posted journal counts as Released. Test partial release and simultaneous CV/DV requests |
| Continue release / authorized viewer | CA View summary and workflow tracker offer CV/DV for remaining approved release after pending reservations. The CA View tracker groups all linked CV/DV releases, liquidation JVs, and reimbursement/refund documents into dropdowns with their numbers, amounts and statuses; each entry opens its own transaction. CA list/view hide status actions with `hasActiveVoucherUsage` | Current backend recheck prevents stale-page over-allocation. Cancel/disapprove downstream voucher and refresh to observe restored actions |
| Liquidate / JV preparer | From posted release or CA flow, JV resolves owning CA. COMBINED copies eligible same-CA releases; SEPARATE copies selected release. Manual JV rows record actual supplier/expense use | Post balanced journal using employee advance/payable accounts. Pending JV reserves source and blocks settlement. Test partial, exact, under/over, multiple releases, wrong currency/rate/party |
| Refund / receipt preparer | Once final posting is ready and net spending is below release, select enabled AR/CR/OR Copy From Cash Advance Refund | Posted receipt debits cash/bank and credits employee advance. Draft reserves but is not paid. Wrong type, excessive refund, duplicate link, mismatched context reject |
| Reimburse / payment preparer | From qualifying posted liquidation JV, Copy From **Cash Advance Reimbursement** into CV or reimbursement Check DV | One configured Employee Payable debit for net outstanding, matching cash/bank credit. Posting/final approval revalidate. Gross-based or unlinked reimbursement rejects |
| Cancel unreleased commitment / CA Cancel user | Explicit settlement cancel-release with positive amount, no pending release voucher, within remaining commitment | Increases cancelled remainder; no cash journal. Re-evaluates close readiness. Test partial remainder and over-cancellation |
| Close / CA Update user or automatic event | Settlement service recomputes release completion, final journal readiness, employee balances and pending/unlinked documents | Reconciled -> Closed; otherwise error. Auto Close default on. Manual action flag when auto off |
| Reopen / CA Update user | Explicit reopen endpoint on Closed record whose reconciliation now fails | Returns for reconciliation; still-reconciled Closed record rejects unnecessary reopening |

Authorization asymmetries in basic CA CRUD are recorded in the permissions guide; the actor labels above describe the normal UI workflow, not a claim of complete service-layer enforcement.

## Source and accounting attribution

Release is supported by source allocations or a verified explicit release settlement link, not just a matching number. A CV/DV can combine multiple employee advances; the CA summary must count only its allocated amount. A mixed-CA release journal may not be attributable to one CA's liquidation and must not be automatically treated as an unambiguous source.

JV details now persist relationally in `JournalVoucherDetail`; primary `cvId`/`dvId` remain for compatibility. Final readiness is derived from qualifying posted liquidation across effective releases. Current flow is JV-driven; do not create a new liquidation-batch endpoint or UI based on historical proposal wording.

Settlement requires exactly one matching employee detail in the current service even though a request supports multiple employee rows. Release/amount approval supports multirow requests; full settlement of such a request is a known restriction, not permission to merge employees into one payable.

## Display and document continuity

- CA list, CA View summary and posted JV actions use server settlement outstanding; never recalculate from gross expenses in one screen.
- CV/DV CA copies preserve the source employee row's Disbursement Type ID/name, account, party and allocation ID.
- A DV opened from CA applies bank/payment/check defaults after lookups load; preserve an entered check number for the same bank.
- Refunds preserve qualifying posted JV remarks, including multiline text, in picker/header/particulars; generated fallback applies only when blank.
- AR/CR/OR Collection Type uses source disbursement type name with historical Cash Advance Refund fallback, while the posting account remains resolved Employee Advance.
- Reimbursement shows the JV number and View link, preserves JV remarks, and retains internal linkage separately.

Source owners: frontend `CashAdvanceReferenceData.ts`, `CashAdvanceReleaseSection.tsx`, `CashAdvanceApi.ts`, `CashAdvanceSettlementApi.ts`; JV `useJournalVoucherFormPage.ts`; backend CA request/copy/settlement services, destination voucher/receipt services and Approval Management. See owning module architecture documentation for full root paths.

## Worked journey

Maria requests PHP 5,000, approved in full. CV releases 2,000 and DV releases 3,000. COMBINED JV copies both and records PHP 4,500 of expenses with no withholding. Until release commitment and all required posted liquidation evidence reconcile, settlement is not ready. A qualifying posted refund receipt for PHP 500 clears employee advance. With no pending documents, Auto Close closes the CA; with Auto Close off an eligible CA Update user closes manually.

For PHP 5,500 spending instead, JV credits Employee Advance 5,000 and Employee Payable 500. A reimbursement payment of 500 clears payable. Released remains 5,000. Historical EWT cases use net employee cash as described in Cash Advance accounting and settlement documentation.

## Failures and recovery

Pending/failed payment: finish or cancel destination document and reload availability. Pending JV: post or cancel before refund/reimbursement. Changed settings or source consumption: recopy/revalidate; do not bypass the server. Historical overpayment: reconcile posted accounting through supported destination controls; do not edit posted journals or inflate a new settlement. Failed close: resolve the specific pending, commitment, linkage or balance reason, then retry.

Existing UAT in `docs/cash-advance-uat-test-scenarios.md` and the process verification record at `packages/src/products/books/agents/cash-disbursements/processes/testing.md` cover these branches; older `docs/cash-advance-process-workflow.md` includes superseded batch terminology. Neither that terminology nor this documentation establishes a new business decision.
