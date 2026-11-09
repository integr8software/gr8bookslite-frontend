# Cash Advance Process Workflow

**Product:** Integr8 Books  
**Scope:** Functional workflow, backend and frontend implementation, and remaining proposals  
**Reviewed against source:** 31 October 2026  
**Status:** Working implementation document; current behavior and remaining proposals are labeled separately

**Computation update, 9 November 2026:** Settlement now follows posted employee advance clearance plus employee payable, which is the actual net employee payment. Inclusive withholding reduces that payment and stays in the tax liability. Compare this net amount with the effective release to determine refund or reimbursement. The current source contract and PHP 5,500 gross / PHP 450.90 reimbursement example are documented in `gr8bookslite-backend/docs/modules/cash-disbursement/cash-advance/CASH_ADVANCE_DOCUMENTATION.md`. The older proposal sections below are historical context.

## 1. Purpose and terms

A Cash Advance (CA) authorizes an advance to an employee for a business purpose. Approval authorizes release; it does not prove that cash has moved. A posted Cash Voucher (CV) or Disbursement Voucher (DV) records the release. Liquidation records the actual use of the money. A posted Acknowledgment Receipt (AR), Collection Receipt (CR), or Official Receipt (OR) records unused money returned by the employee, while a posted CV or DV pays an approved reimbursement.

The advance is an employee receivable when released. Valid expenses are recognized when liquidation is posted. The CA can close only after the release commitment, liquidation, settlement, and their accounting evidence reconcile.

| Term | Meaning in this document |
| --- | --- |
| Requested amount | Amount on the CA header (`CashAdvance.amount`). |
| Approved amount | Defaults to the requested amount. When **Module Settings → Cash Advance → Approval of Amount** is enabled, approvers authorize amounts per employee row and the header stores their total. This setting is disabled by default and supports branch overrides. |
| Released amount | Effective, posted CV/DV amount attributable to this CA. |
| Liquidated amount | Net amount from posted liquidation batches and, for the supported legacy route, attributable posted JVs. |
| Refund | Unused advance returned to the company through an AR, CR, or OR. The UI calls this **For Refund**; the original proposal calls it **Return Due**. |
| Reimbursement | Expense in excess of the advance, paid to the employee through a CV/DV. |
| Final liquidation | The batch declaring that liquidation is complete. Interim batches can precede it. |
| Release commitment | Requested amount less any explicitly cancelled unreleased remainder. |

## 2. End-to-end workflow

```mermaid
flowchart TD
    A[Create CA draft] --> B[Submit and approve CA]
    B --> C[Create CV or DV from CA]
    C --> D[Post payment and journal]
    D --> E[Create interim or final liquidation batches]
    E --> F[Approve and post liquidation journal]
    F --> G{Net liquidation versus released amount}
    G -->|Equal| H[Exact]
    G -->|Less| I[Post refund AR, CR, or OR]
    G -->|Greater| J[Post reimbursement CV or DV]
    H --> K[Verify all balances and documents]
    I --> K
    J --> K
    K --> L[Close CA]
```

1. **Request:** Save a draft CA with employee, purpose, amount, branch, account, currency, and any detail allocation. Drafts do not release money or recognize expense.
2. **Approval:** Submit through the existing CA approval workflow. Depending on approval configuration, submission either enters `FOR_APPROVAL` or becomes `POSTED`. **Approval of Amount** in Cash Advance Module Settings is disabled by default. When disabled, approval authorizes the requested row amounts, amount-entry controls are hidden, and Approved Amount is omitted from Release and Settlement Summary. When enabled, the current eligible approver enters an **Approved Amount per employee row**, from zero up to that row's requested amount, with a positive approved total. The View page shows the amounts read-only for other users. Approving from the list page or Approval Transactions opens the employee amount table. Original requests and amount-based routing remain unchanged. Disabling the setting does not change release limits already stored on approved requests. For the CA request, `POSTED` means approved/eligible for release; it does **not** mean payment was made.

   The approved total is calculated from explicit employee amounts. For example, Sherwin's 5,000 request can be approved for 5,000 while Jason's 10,000 request is approved for 5,000, giving an approved total of 10,000. Each row's release is limited to its own approved amount; a partial release leaves the remainder of that authorization available. Later approvers start from the amounts saved by earlier approvers. The approval audit records employee names and requested/approved row amounts as well as totals. Returning to draft or resubmitting clears the previous approved amounts. Existing approved requests without stored approved amounts, and requests submitted with approval disabled, authorize the full requested amounts.
3. **Release:** Copy the approved CA into one or more CVs/DVs. Draft and pending vouchers reserve source allocation. Only a posted voucher with valid posting evidence counts as released. Partial releases are supported.
4. **Liquidation:** Record actual expense/accounting lines in one or more batches. Interim batches cannot exceed funds available to liquidate. A final batch requires the release commitment to be completed or the unreleased remainder to be cancelled. Review, approve, and post the batches.
5. **Settlement:** The backend derives Exact, For Refund, or For Reimbursement after final posting. A refund AR/CR/OR credits the employee advance; a reimbursement CV/DV debits the employee payable. Partial settlement is supported by successive posted documents.
6. **Closure:** Close only after final liquidation, completed release commitment, zero settlement balance, no pending liquidation or cash documents, and valid source/posting links. A closed CA that later fails reconciliation is shown as requiring reconciliation and can be reopened through the existing action.

### Accounting examples

For a ₱5,000 release:

```text
Dr Employee Advance       5,000
   Cr Cash / Bank                5,000
```

For ₱4,500 valid liquidation and ₱500 returned:

```text
Dr Expense                4,500
   Cr Employee Advance          4,500
Dr Cash / Bank              500
   Cr Employee Advance            500
```

For ₱5,500 valid liquidation and ₱500 reimbursement:

```text
Dr Expense                5,500
   Cr Employee Advance          5,000
   Cr Employee Payable            500
Dr Employee Payable         500
   Cr Cash / Bank                  500
```

These are conceptual entries. Account selection, tax lines, and cash/bank accounts must follow configured posting accounts and the actual voucher or receipt journal.

## 3. Current backend design

### 3.1 Ownership and persistent data

The backend uses NestJS, Prisma, and PostgreSQL. The CA source is under `gr8bookslite-backend/src/books/cash-disbursement/cash-advance/`; the schema is in `prisma/books/models/accounting.prisma`.

| Existing record | Responsibility |
| --- | --- |
| `CashAdvance` | Request header, employee snapshots, branch, responsibility center, project, currency/rate, requested amount, CA status, due date, and cancelled release amount. |
| `CashAdvanceDetail` | Requested/detail allocation and source for CV/DV Copy From. These are estimates/authorization, not final expenses. |
| CV/DV source allocations | Attribute voucher detail amounts to CA details; permit partial and multiple releases. |
| `CashAdvanceLiquidationBatch` | One interim or final liquidation submission, its status, employee payable account, approver/poster and timestamps. |
| `CashAdvanceLiquidationLine` | Posting account, amount, debit/credit side, particulars, and evidence reference. |
| `CashAdvanceSettlementDocument` | Links a CV, DV, AR, CR, or OR to a CA with purpose `ADVANCE_RELEASE`, `REIMBURSEMENT`, or `REFUND`; document type and ID are unique together. |
| `JournalEntryHeader` and lines | Authoritative accounting evidence for release, liquidation, refund, and reimbursement. |
| `JournalVoucher` | Existing CV/DV-to-JV workflow; the settlement service recognizes supported posted JV liquidation where attribution is reliable. |

Do not replace these relationships with a generic document-link table solely to implement the proposed workflow. Add links or columns only for a demonstrated missing relationship.

### 3.2 Request and liquidation states

The stored CA status enum is `DRAFT`, `FOR_APPROVAL`, `POSTED`, `DISAPPROVED`, `CANCELLED`, and `CLOSED`. The settlement summary maps `POSTED` to **Approved** and `DISAPPROVED` to **Rejected** for display. Release status is derived as **Not Released**, **Partially Released**, or **Fully Released**. Settlement status is derived as **Not Ready**, **For Refund**, **Partially Refunded**, **For Reimbursement**, **Partially Reimbursed**, or **Settled**. The page also derives **For Release**, **Closed**, and **Reconciliation Required** display states.

Liquidation batches use `DRAFT → FOR_REVIEW → FOR_APPROVAL → APPROVED → POSTED`, with correction/rejection branches and `POSTED → REVERSED`. Approval and posting are separate actions. A preparer cannot approve their own batch unless the existing reserved-role rule allows it. Posting and reversal create journal evidence inside the CA transaction.

The proposed document's separate request, release, liquidation, settlement, and accounting status concepts are useful for explanation. They are **not** instructions to replace the current persisted enum. The current implementation derives most of these views from documents and journals.

### 3.3 Status architecture and crosswalk

The additional **Cash Advance Status & Liquidation Status Flow** specification describes five independent questions. Use them as a status *view* across the API, UI, reports, and audit history. Do not collapse them into one manually editable status, and do not infer them from remarks or badge colors.

| Status axis | Proposed business meaning | Current source of truth | Persistence decision |
| --- | --- | --- | --- |
| Primary CA lifecycle | `OPEN`, `LIQUIDATED`, `CLOSED`, `CANCELLED` | Stored CA status plus settlement `canClose` and reconciliation state | The settlement response now exposes a derived `financialStatus`. Do not replace the stored CA enum for a display change. |
| Approval | Draft, for approval, approved, rejected, returned, cancelled | Stored CA status, approval workflow/history, and `returnedForCorrectionAt` | Preserve current CA status and approval workflow contract. `PARTIALLY_APPROVED` is not a current CA status. |
| Release | Not released, partially released, fully released | Effective posted CV/DV allocations and release commitment | Derived by the settlement service; draft/pending vouchers reserve copy capacity but do not count as cash released. |
| Liquidation progress | Not started, for liquidation, partially liquidated, for settlement, fully liquidated | Liquidation batches, `isFinal`, posted journals, release/refund/reimbursement balances | The settlement response now derives `liquidationProgress`. Keep the existing persisted **batch** status enum separate. |
| Settlement | None/not ready, exact, refund due, partial refund, reimbursement due, partial reimbursement, settled | Posted final liquidation, effective AR/CR/OR/CV/DV and journals, calculated balances | Derived. The current UI labels `RETURN_DUE` as **For Refund** and `PARTIALLY_RETURNED` as **Partially Refunded**. |

`LIQUIDATED` is **not a stored CA status**. The settlement response now derives **Liquidated** as *ready for administrative closure*: final liquidation posted, release commitment completed, financial balances zero, and no unresolved pending or unlinked documents. This follows the backend `canClose` rule. The stored CA remains `POSTED` until the user performs the separate Close action. If any evidence is reversed or a closed CA stops reconciling, the financial status is recalculated.

The two meanings of “liquidation status” must stay distinct:

| Level | Existing values | What they answer |
| --- | --- | --- |
| Individual batch | `DRAFT`, `FOR_REVIEW`, `FOR_APPROVAL`, `RETURNED_FOR_CORRECTION`, `APPROVED`, `POSTED`, `REJECTED`, `REVERSED` | What happened to one submitted set of liquidation lines? |
| Aggregate CA progress, derived display | `NOT_STARTED`, `FOR_LIQUIDATION`, `PARTIALLY_LIQUIDATED`, `FOR_SETTLEMENT`, `FULLY_LIQUIDATED` | What remains to be done for the whole advance? |

### 3.4 Status transition rules

The table is the business status map for the three outcomes. “Final posted” means an eligible final batch **and** its posted journal, or the supported attributable posted JV completion path. Compare **released money**, not the requested CA amount, with cumulative valid liquidation. Cancelled unreleased commitment is not cash available to liquidate.

| Event or condition | Request/primary view | Release view | Aggregate liquidation view | Settlement view and next action |
| --- | --- | --- | --- | --- |
| New draft | Draft / open request | Not Released | Not Started | None; submit for approval. |
| Submitted | For Approval / open request | Not Released | Not Started | None; wait for approval decision. |
| Approved, no payment | Approved / Open | Not Released | Not Started | Not Ready; create a release CV/DV. |
| Some effective release | Approved / Open | Partially Released | For Liquidation | Not Ready; release remainder or cancel it before final liquidation. |
| Original requested amount fully released | Approved / Open | Fully Released | For Liquidation | Not Ready; submit actual expenses. |
| Release plus cancelled remainder completes commitment | Approved / Open | Partially Released if less than original request was paid | For Liquidation | Not Ready; final liquidation is now allowed. |
| Interim batches posted, no final posting | Approved / Open | Derived from effective release | Partially Liquidated | Not Ready. **Do not classify the unliquidated balance as Return Due yet.** |
| Final posted; liquidated = released | Approved / ready to close if all other checks pass | Derived | Fully Liquidated when closeable | Exact / Settled; no refund or reimbursement document. |
| Final posted; liquidated < released | Approved / Open | Derived | For Settlement | For Refund (`RETURN_DUE`); post AR, CR, or OR for the difference. |
| Some valid refund posted | Approved / Open | Derived | For Settlement | Partially Refunded; collect the remaining amount. |
| Final posted; liquidated > released | Approved / Open | Derived | For Settlement | For Reimbursement; post CV/DV for the excess. |
| Some valid reimbursement posted | Approved / Open | Derived | For Settlement | Partially Reimbursed; pay the remaining amount. |
| Settlement and all close checks complete | Approved / conceptually Liquidated | Derived | Fully Liquidated | Settled; Close becomes available. |
| Close action succeeds | Closed | Historical released total | Fully Liquidated | Settled; retain document and approval history. |
| Reversal or invalidated posting | Open or Reconciliation Required if still stored Closed | Recompute | Recompute | Recompute from valid evidence; reopen the CA when required. |
| Safe pre-release cancellation | Cancelled | Not Released | Not Started | No financial settlement. |

For example, a ₱10,000 release with two interim posted batches of ₱3,000 and ₱4,000 is **Partially Liquidated / Not Ready**, with ₱3,000 still available for liquidation. It is not “For Refund” until the final liquidation is posted. If a final batch adds ₱2,000, the **cumulative** liquidation is ₱9,000 and creates a ₱1,000 refund due; a posted ₱600 AR changes it to Partially Refunded with ₱400 outstanding. If the final batch instead adds ₱4,000, cumulative liquidation is ₱11,000 and creates a ₱1,000 reimbursement due; a posted ₱600 CV/DV leaves ₱400 to reimburse.

Statuses must change through validated business events: CA submission/approval, CV/DV posting, liquidation batch transitions, AR/CR/OR refund posting, reimbursement posting, reversal, and closure. Recompute the financial view whenever an effective document or its journal changes. Users may invoke allowed transitions through the existing status API; they must not be offered a free-form `OPEN`/`LIQUIDATED`/`CLOSED` selector. Record the action and actor in the existing approval/audit facilities, while deriving the current financial state from transactions.

### 3.5 Financial calculations and close rule

The backend uses Prisma `Decimal` for settlement calculations. Conceptually, from effective documents only:

```text
release commitment completed = released + cancelled unreleased remainder = requested
advance outstanding          = released - min(liquidated, released) - refunded
reimbursement outstanding    = max(liquidated - released, 0) - reimbursed
```

`liquidated` is the net of eligible posted liquidation lines: debit amounts less credit amounts. The release, refund, and reimbursement totals require posted document and journal evidence; a draft or approved document alone does not move the balance. A final posted liquidation is required before the settlement outcome is shown. The final outcome is Exact when liquidated equals released, For Refund when lower, and For Reimbursement when higher.

Closure also requires no pending batches, no pending release voucher or other settlement document, no unmatched posted CA source voucher, and a completed release commitment. The `canClose` decision is computed by the backend and exposed to the frontend. Reversals or later discrepancies can require reopening and reconciliation.

### 3.6 Validation, access, and transaction integrity

- CA and settlement reads/writes are scoped to the active company, module permissions, and applicable branch access.
- A normal liquidation requires one employee party matching the sole CA detail, a branch, an approved CA, valid posting accounts, and evidence references unique within the CA's active batches. Legacy multi-employee/unmatched CAs are flagged rather than silently treated as a single employee advance.
- Liquidation debit lines may use expense or asset accounts; credit lines use liability accounts for tax/withholding. Employee advance/payable accounts are system-controlled balancing entries and cannot be entered as expense lines.
- An interim liquidation may not exceed remaining released funds. Excess expense on a final liquidation requires an employee payable account.
- Linked cash documents must match company, branch, employee, currency, and exchange rate; the backend validates their reference and posted journal sides. Refunds use AR, CR, or OR; release and reimbursement require CV or DV.
- Copy From validates source allocation and locks the source during voucher validation. Refund receipt reservations acquire the CA-level advisory lock before checking the remaining balance. CA settlement mutations run in serializable transactions with the same lock; posting and status updates share a transaction.
- Submitted or used CAs cannot be silently removed. The existing service permits an unused unposted draft to be soft-deleted with an audit event.

### 3.7 Existing API surface

All routes below are under the versioned controller path `/cash-disbursement/cash-advance` (API version `1`). CV, DV, AR, CR, and OR creation/posting remain in their owning controllers.

| Route | Current purpose |
| --- | --- |
| `GET /`, `GET /:id` | List and load CA requests; responses include derived display status. |
| `POST /`, `PUT /:id` | Create a CA or update a draft. |
| `PATCH /:id/status`, `POST /:id/submit-approval` | Existing request status and approval submission actions. |
| `DELETE /:id` | Soft-delete an eligible unused draft. |
| `GET /:id/approval-history`, `GET /:id/audit-trail` | Approval and audit history. |
| `GET /:id/settlement` | Derived balances, documents, batches, permissions, outcome, and closure eligibility. |
| `GET /settlement/candidates` | Refund/reimbursement Copy From candidates. |
| `GET /copy-from/candidates` | Available CA detail amounts for voucher release Copy From. |
| `POST /:id/liquidations` | Create interim or final liquidation draft. |
| `PUT /:id/liquidations/:batchId` | Edit a draft batch. |
| `PATCH /:id/liquidations/:batchId/status` | Review, approve, post, reject, return, or reverse through allowed transitions. |
| `POST /:id/settlement/documents` | Link a separately prepared posted CV/DV/AR/CR/OR after validation. |
| `POST /:id/settlement/cancel-release` | Cancel an unreleased remainder. |
| `POST /:id/settlement/close` | Close a fully reconciled CA. |
| `POST /:id/settlement/reopen` | Reopen a CA for reconciliation. |

Do not add the proposed `/cash-advances/:id/releases`, `/returns`, or `/reimbursements` routes merely as alternate ways to create documents. The owning CV, DV, AR, CR, and OR modules already create and post those documents.

### 3.8 Settings and due dates

**Final closure:** A Cash Advance may show **Liquidated / Fully Liquidated** while its request is still open. Its approved commitment continues to count toward Total Cash Advances and the concurrent-request restriction until closure. On the Cash Advance View page, the Release and Settlement Summary shows **Close Cash Advance** once the backend confirms complete liquidation, zero settlement balances, completed release commitment, and no pending documents. Confirming closure uses the existing settlement close endpoint and refreshes the CA, employee availability, and audit queries. The list distinguishes **Closure: Pending** from **Closure: Closed**. Closing the only active CA restores the employee's full available limit; it does not create another accounting entry.

Module Settings → Cash Advance includes **Allowed receipt modules for unused advance returns**. Select one, two, or all three of Acknowledgement Receipt (AR), Collection Receipt (CR), and Official Receipt (OR); at least one is required. Company defaults and branch overrides use the existing settings scope. Existing settings default to all three. The Cash Advance return actions and receipt Copy From candidates show only allowed modules, and the backend rejects new reservations or manual links through disabled modules. Already reserved receipts may finish after a settings change; historical refunds remain included in settlement totals.

The separate **Allow partial unused advance returns across the selected receipt modules** setting controls splitting returns across modules. When off, subsequent partial returns use the first refund's receipt module, which must also remain allowed for new receipts. When on, partial returns may use any allowed module. Post or cancel a pending return receipt before creating the next one.

Existing module settings support a due offset in hours/days, a default advance limit, employee limit override, and concurrent-request policy, with company and optional branch settings. The CA service uses these during request validation/due-date handling. The summary marks an open CA overdue when its liquidation due date has passed. A proposed three-way `YES / NO / WITH_APPROVAL` restriction is not the current setting; `allowConcurrentRequests` is boolean.

## 4. Current frontend design

The Next.js route files are thin wrappers. The CA pages are `/books/cash-disbursement/cash-advance`, `/add`, `/edit/[recordId]`, and `/view/[recordId]`. Product UI lives in `gr8bookslite-frontend/packages/src/products/books/`, grouped into `ui`, `hooks`, `services`, `types`, `constants`, `data`, and `validations`.

| Screen or layer | Current behavior |
| --- | --- |
| CA overview | Search/list, derived status and liquidation progress display, settlement amount due, record actions, and navigation to add/view/edit. |
| CA action page | Request header and detail entries, approval/audit/attachments, CV/DV workflow links, report preview, and the liquidation/settlement section. |
| Settlement section | Shows request, release, aggregate liquidation, settlement, and financial lifecycle states; eight financial totals; outcome guidance; linked cash documents; liquidation batches; and permitted actions. |
| Liquidation entry | Editable accounting grid with debit/credit side, account, amount, evidence reference, and particulars; interim/final toggle and draft edit. |
| Document actions | Create release CV/DV; create refund AR/CR/OR; create reimbursement CV/DV; link a separately prepared posted document; cancel unreleased remainder; close/reopen. |
| Service/hook/type | `CashAdvanceSettlementApi` calls existing routes; `useCashAdvanceSettlement` fetches the summary and posting-account options, runs mutations, invalidates the settlement query, and shows feedback; `CashAdvanceSettlementTypes` defines the response used by the UI. |

The frontend displays backend-derived settlement amounts and eligibility. It must not treat its `Number(...)` checks as authorization or accounting validation. The backend remains authoritative. Current liquidation entry is an accounting-line workflow, not receipt-level supplier/VAT/EWT capture. The existing credit line is intended for a tax or withholding liability, and its account classification is enforced by the backend.

## 5. Proposed changes to reach the broader specification

This section is a **change plan**, not a description of completed features. Preserve the current schema and contracts unless a change below explicitly calls for migration.

### 5.1 Functional and data changes

| Area | Current baseline | Proposed change |
| --- | --- | --- |
| Status presentation | The settlement response exposes stored request status and derived release, liquidation progress, settlement, and financial lifecycle labels; the list also shows progress and amount due. Batch status is separate. | Reuse these fields in future reports. Keep stored CA and batch enums compatible. |
| Request/approval | Requested amounts are preserved; eligible approvers authorize amounts per employee row. Voucher Copy From and settlement use those approved amounts. | Further amendments after final approval require the existing return/resubmission flow and a new approval. |
| Liquidation evidence | Evidence reference text per line; general attachments on CA. | Define receipt-level evidence/attachments only if business users need one attachment, supplier, invoice number, and date per expense line. Keep existing CA attachment flow for request documents. |
| VAT/EWT | Manual debit asset/expense and credit liability lines; no dedicated liquidation tax fields. | If automated tax capture is required, reuse existing VAT/EWT policy and account mapping. Specify gross/net basis, tax rounding, supplier details, and journal derivation before changing DTO/schema/UI. Do not reintroduce a VAT Type metadata contract simply from the proposed document. |
| Returned money | Posted refund AR, CR, or OR. | Employee refunds use the existing receipt modules. Copy From passes an explicit CA refund marker; each receipt must credit the employee advance account and debit a cash or bank posting asset account. A reference number alone does not reserve a refund. |
| Request restriction | Configurable boolean for concurrent requests plus limits. | Add an additional-approval mode only with a defined approval workflow rule; otherwise retain the boolean setting. |
| Currency | CA, voucher, and settlement documents must match currency and exchange rate. | A policy for settlement at a different rate requires explicit FX accounting and base-currency balancing; do not silently relax the match. |
| Reporting | List and settlement summary expose existing status and balances. | Add register/aging/employee history and counters from authoritative effective transactions, with company/branch filters and export only where existing reporting patterns support it. |

### 5.2 Backend implementation sequence

1. **Contract and rules:** Confirm any future approved-versus-requested amount and FX policy changes. Retain the confirmed accounting-line liquidation and AR/CR/OR refund scope. Record one authoritative definition for each amount and status. Distinguish stored request/batch states from aggregate derived progress.
2. **Small schema/DTO changes:** Add only fields required by confirmed gaps. Extend existing liquidation batch/line, voucher allocations, or settings rather than creating parallel CA release/settlement tables. Prepare migrations and backfill/default handling for any new required field.
3. **Accounting and transitions:** Keep posting with the operation that creates financial effect. Validate journals and reversals inside the existing transaction. Reuse the settlement summary's aggregate liquidation progress and financial lifecycle calculations; do not create a second independent status calculator. Maintain CA-level locking and source allocation checks for concurrent copies.
4. **Security and compatibility:** Reuse active-company, branch, permission, approval, and audit helpers. Preserve existing routes/statuses for saved records and current frontend clients; add versioned fields/endpoints only where the owning module lacks a necessary operation.
5. **Reporting:** Query derived outstanding and overdue values from the same rules as the settlement summary. Avoid a second independent balance formula in a report or dashboard.

### 5.3 Frontend implementation sequence

1. Extend the existing CA overview/action and settlement section, using the shared transaction entry and list patterns. Keep request estimates visually separate from actual liquidation lines.
2. If receipt-level expenses are approved, add date, supplier, invoice/receipt, gross/tax/net, responsibility center/project, and evidence controls in the liquidation UI; use shared party/account/tax lookups and existing validation layout. Do not put validation or business calculations inside the UI component.
3. Display backend-provided availability, pending-document reservations, request/approval, release, aggregate liquidation, settlement, and lifecycle states, plus outcome, warnings, and closure reasons. Show the amount due beside For Refund or For Reimbursement. Link each related CV/DV/AR/CR/OR/JV to its owning page and refresh CA and settlement queries after mutations.
4. Present exact, refund, and reimbursement guidance only after final posting. Keep draft/pending cash documents visible but distinguish them from effective posted amounts. Show partial settlement and historical reconciliation warnings clearly.
5. Update frontend types and generated API contracts alongside any backend DTO changes; add form validation in the CA validation layer and keep backend checks authoritative.

## 6. Required verification and acceptance

### Backend scenarios

- Draft, submit, approve/reject/return, and approval-disabled submission; no release recorded from CA approval alone.
- One full release and two partial CV/DV releases; draft/pending reservations prevent another copy from exceeding the approved commitment, including concurrent requests.
- Exact, under, and over liquidation; interim and final batches; duplicate evidence prevention; posting journal balance; reversal; no duplicate posting.
- Status resolver: draft/submitted/approved, partial/full release, interim liquidation without premature refund, final exact/refund/reimbursement, partial settlement, fully settled, closed, and reversal-driven reconciliation.
- Partial and complete AR/CR/OR refund; partial and complete CV/DV reimbursement; no double settlement; no cross-company/branch/employee/currency linking.
- Final batch blocked while release commitment remains open; explicit cancellation of unreleased remainder; closure blocked by pending/unlinked/reversed documents or nonzero balance; reopen after reconciliation drift.
- Role/permission and preparer-approval checks; legacy multi-employee warning; audit events; company and branch settings; due/overdue behavior.

### Frontend scenarios

- Request page, overview, and workflow tracker show the correct saved and derived statuses.
- CA list and detail show the separate request, release, liquidation progress, and settlement labels consistently; a refund or reimbursement amount accompanies its status. Badges convey state visually but never determine business logic.
- Copy From populates CA reference, employee, amount, and posting accounts; partial availability updates after a draft, cancellation, posting, or reversal.
- Liquidation grid supports draft edit, review/approval/posting, evidence feedback, and readable accounting errors.
- Exact shows no settlement action; refund links to AR/CR/OR; reimbursement links to CV/DV; totals and related-document links refresh after posting.
- Actions are disabled with useful reasons when permissions or state disallow them. The backend rejects forged requests independently of button state.

### Verification gates

Run focused backend unit/service tests for settlement math, source allocation, status transitions, voucher and AR integration, and journal posting. Run backend type/build checks and frontend type/lint/build checks under each package's scripts. Verify the three complete flows in a connected browser against a test database before calling the workflow production-ready. A source-only check does not prove posted accounting, approval configuration, or browser behavior.

## 7. Confirmed scope and remaining decisions

1. **Approved amount (confirmed):** Approval is per employee row. For example, requests of 5,000 and 10,000 can be explicitly approved for 5,000 each. Request amounts remain unchanged; each employee's release uses their approved amount, while release completion and settlement use the summed approved total.
2. **Liquidation detail (confirmed):** Keep balanced accounting lines with evidence references; receipt-level supplier/VAT/EWT automation is outside this rollout.
3. **Cash return document (confirmed):** Support AR, CR, and OR for employee refunds. The CA Copy From flow fills the reference, employee, amount, and employee advance account. The backend reserves the refund and counts it only after posting with a valid journal.
4. **Foreign currency:** Must release, liquidation, and settlement use the original rate, or can they post FX differences under a defined policy?
5. **Additional approval for existing advances:** Is the current allow/block setting sufficient, or is a distinct exception workflow required?

The remaining exception-approval and currency policy questions do not change the current requested/approved amount and same-rate settlement contracts.

## 8. Source map

Paths below are relative to the named repository root, except the schema path, which includes its repository name.

- Backend: `src/books/cash-disbursement/cash-advance/cash-advance.controller.ts`, `cash-advance.service.ts`, `cash-advance-settlement.service.ts`, `cash-advance-settlement.util.ts`, `copy-from/cash-advance-copy-source.service.ts`, and `dto/cash-advance-liquidation.dto.ts`.
- Backend integrations: `src/books/cash-disbursement/cash-voucher/`, `src/books/cash-disbursement/disbursement-voucher/`, `src/books/cash-receipt/acknowledgement-receipt/`, `src/books/cash-receipt/collection-receipt/`, `src/books/cash-receipt/official-receipt/`, and `src/books/system-administration/module-settings/`.
- Schema: `gr8bookslite-backend/prisma/books/models/accounting.prisma` (`CashAdvance`, detail, liquidation, settlement document, voucher allocations, JV, and journal models) and `prisma/books/models/sales.prisma` (CR/OR receipt models).
- Frontend: `packages/src/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionPage.tsx` and `CashAdvanceSettlementSection.tsx`; the AR, CR, and OR action pages under `ui/cash-receipt/`; `hooks/cash-disbursement/cash-advance/useCashAdvanceSettlement.ts`; `services/cash-disbursement/cash-advance/CashAdvanceSettlementApi.ts`; and `types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes.ts`.

## Cash Advance header and detail notes

Cash Advance stores **Remarks** on the header and **Particulars** on each detail row. Detail Remarks has been removed from the model, API, entry state, and report rows. Migration `20261106140000_remove_cash_advance_detail_remarks` moves existing detail Remarks into blank Particulars before dropping the detail Remarks column; populated Particulars takes precedence. Apply this migration before running the updated backend.

## Employee payment and liquidation terms

Party Management → Accounting Information keeps **Payment Terms** and **Liquidation Terms** separate. Payment Terms is the existing payment default, including employee reimbursements. Liquidation Terms is an optional employee-only default describing the period for accounting for cash advances, submitting supporting expenses, and returning unused funds. Both selections reuse the active Terms Maintenance catalog and are saved independently.

Existing Payment Terms are preserved. Liquidation Terms starts blank; no payment term is copied into it. Saving a non-employee party clears its liquidation term. Clearing the employee selection removes the saved liquidation term.

The Cash Advance **Liquidation Due Date** remains the explicit deadline. This change stores the employee default; it does not automatically calculate or change transaction dates. Before automating deadlines, define the starting event (for example, release date or trip completion date).

Deployment requires the Books migration `20261031090000_party_liquidation_terms` before running the updated backend.
