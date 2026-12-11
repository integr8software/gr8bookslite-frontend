# Cash Advance module workflow

This is the CA request/settlement event lifecycle. The business procedure is `packages/src/products/books/agents/cash-disbursements/processes/cash-advance/process.md`; cross-module release/JV/receipt/payment flow is `packages/src/products/books/agents/cash-disbursements/processes/cash-advance/workflows.md`.

```mermaid
stateDiagram-v2
 [*] --> DRAFT
 DRAFT --> FOR_APPROVAL: submit with workflow
 DRAFT --> POSTED: submit without workflow
 FOR_APPROVAL --> POSTED: final approval
 FOR_APPROVAL --> DRAFT: correct
 FOR_APPROVAL --> DISAPPROVED: reject
 POSTED --> CANCELLED: allowed and unused
 POSTED --> CLOSED: reconciled settlement
 CLOSED --> POSTED: reconciliation failure and reopen
```

| Event | CA-owned processing | Outcome / failure |
| --- | --- | --- |
| Save Draft | Resolve references, retain employee rows/IDs, allocate temporary number transactionally | Incomplete work allowed; invalid IDs/dates/references rejected |
| Submit | Account/row/date/term/policy checks, number allocation, approval-aware status | For Approval or Posted; failure rolls back |
| Amount approval | Validate stable detail IDs and bounded approved amounts, preserve request history | Approved release authorization distinct from request |
| Source used by CV/DV | Recheck allocation availability and active usage | Status actions blocked while active usage exists |
| Linked JV/receipt/payment posts | Recompute effective evidence, net employee balances and pending documents | Update readiness; auto-close when eligible/configured |
| Cancel release remainder | Positive amount within unreleased commitment; no pending release | Authorization reduced without cash journal |
| Close/reopen | Locked reconciliation check | Close only when reconciled; reopen only Closed requiring reconciliation |

On the CA View page, an approved request with an available release amount offers the first CV/DV release directly in the workflow tracker. Later releases remain available while an approved amount remains after posted and pending releases. Copying to a voucher without saving it does not create a linked release reference.

Dedicated status guards do not prove all create/edit payloads enforce identical lifecycle. List, View and JV settlement actions consume server values; do not introduce independent gross-based balances. Tests and limitations are module-owned.
