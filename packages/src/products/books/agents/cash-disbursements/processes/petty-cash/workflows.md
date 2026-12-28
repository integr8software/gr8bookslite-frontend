# Petty Cash system flow across modules

Read the separate business procedure in [process.md](process.md). This flow describes application events and module handoffs.

## Evidence to payment

```mermaid
flowchart TD
  A[PCV Draft - header custodian and supplier details] --> B[Submit]
  B --> C{Approval configured}
  C -->|Yes| D[PCV For Approval]
  C -->|No| E[PCV Saved]
  D -->|Approve| E
  E --> F[PCR Copy From remaining PCV amounts]
  F --> G[PCR Draft reserves gross and net]
  G --> H[PCR approval or direct Save]
  H --> I[PCR Saved]
  I --> J[Copy PCR into CV or DV]
  J --> K[Payment Draft reserves across CV and DV]
  K --> L[Post payment and matching journal]
  E --> M[PCF/RF Count Sheet evidence lookup]
  M --> N[Count denominations checks and voucher amounts]
  N --> O[Submit count and review variance]
```

Count lookup has known filters different from replenishment and no allocation effect. The diagram is not a statement that all Saved PCVs appear in the count picker.

## Action contract

| Step / actor | How and when | Result and recovery |
| --- | --- | --- |
| Encode / PCV creator | Add PCV; choose party/requestor, branch, date, currency/rate, optional project/RC and remarks. Enter supplier, disbursement type, amount, tax treatment and particulars per row | Derived net/VAT/EWT/cash and accounting preview appear. Draft permits incomplete work; invalid references/DTO values fail |
| Submit / PCV encoder | Save submitted status; frontend validates every item; backend verifies header, positive amount and at least one qualifying supplier row | Workflow -> For Approval; no workflow -> Saved. Failed write rolls back. Do not treat preview as a posted PCV journal |
| Approve / configured approver | Approval Management and PCV approval hooks | Saved evidence becomes replenishment source; disapproval/correction retains separate lifecycle |
| Start replenishment / PCR creator | PCR Copy From loads saved PCVs and active consumed supplier amounts. UI calculates per-supplier remaining gross/net, prevents adding the same source twice in one selection | Copied source ID/number, source custodian, supplier identities, taxes/accounts and particulars retained. Different source custodians allowed; mixed currencies rejected |
| Save PCR / PCR encoder | Nested details flatten with repeated raw PCV number; detail creation resolves the FK. Recognized `PCV:<number>` requests lock/recheck source and exclude current edited PCR; raw numbers skip allocation validation (K1) | Persisted Draft PCR counts as reserved. Complete submission needs header party, positive total and a supplier row. Recognized prefixed requests reject changed availability; raw-reference bypass remains |
| Approve PCR / approver | Configured flow or direct Saved when no workflow | PCR eligible for CV/DV; still not bank payment or PCR journal posting |
| Pay / CV or DV preparer | Copy Saved PCR; same source party/branch/currency, available gross and net, correct reference module/ID | Draft and For Approval reserve across both voucher types; posted destination journal supplies payment. Missing account, unbalanced journal or exhausted source rejects |
| Verify / reviewer | Open references, preview/report, approval history and audit; compare PCR net amount with paid voucher and posted journal | Reconcile actual disbursement; report preview alone proves neither posting nor supplier payment |
| Count / PRCS user | PCF/RF Count Sheet for PETTY_CASH: enter physical money; unreleased DV checks and outstanding vouchers are pulled for the custodian; authorized amount and signatories | Draft/Submitted record and variance only; no automatic fund or ledger adjustment |

## Example

Maria's PCV has two supplier lines: gross PHP 1,120, no EWT, net cash 1,120; and gross 500, no VAT/EWT, net cash 500. PCV gross/cash both total 1,620. PCR Copy From shows one source with both details. Saving sends two detail rows referencing that PCV. The server must preserve both supplier identities; its repeated-PCV guard is deliberately disabled and tested.

A DV copied from the Saved PCR pays 1,620 using configured expense/VAT/bank accounts. A second active CV/DV cannot reserve that same net amount again. A cancelled payment releases consumption, but the PCR remains a separate source record; cancellation is not an automatic reversal journal.

For EWT, the net cash/replenishment amount is lower than gross; use the owning module accounting guide's dual-cap example rather than paying gross.

## Corrections and cancellation order

A PCV used by a noncancelled replenishment is protected from relevant status changes. A PCR used by a noncancelled CV/DV is protected. Work from the last downstream document backward using each destination's supported cancellation/return controls. Posted documents require their own accounting controls; do not silently edit or delete evidence behind a posted payment.

Returning a Saved PCV/PCR to Draft or restoring Cancelled to Saved requires approval disabled and applicable usage guards. Delete Draft is a separate action and requires unposted Draft. Disapproved children can still block protected changes because usage guards are broader than consumption filters. No automatic `CLOSED` path was found.

## UI behavior to preserve

PCV form state/handlers and PCR action hook own row editing, insert/duplicate/move/clear and derived totals. Data helpers own defaults/tax/accounting/report rows. Preview and customized report entries flatten supplier details and preserve source particulars with remarks fallback. PCR display gross total and report replenishment cash total have different purposes.

After source/payment cancellation or status mutation, refresh source candidates and relevant module/approval/audit queries. Local draft attachments do not survive a server reload through the inspected API. Test reload, not just a successful local preview.

## AI assistance

The AI Assistant chat (`packages/src/shared/hooks/ai-assistant/useAiAssistantChat.ts`) guides the whole Petty Cash process with the same pattern as the Cash Advance flows. It only opens prefilled add pages or existing records. The user reviews and saves, and the server enforces every rule.

| Chat choice | Steps | Result |
| --- | --- | --- |
| Petty Cash Voucher | Active PETTY_CASH fund, amount, particulars, confirm | PCV add form with the fund (custodian, Responsibility Center, Project), the first line's amount and the particulars |
| Petty Cash Replenishment | Released PCV from the PCV Copy From candidates | PCR add form with `sourcePcvId`/`sourcePcvNo` |
| Petty Cash Process | Any open PETTY_CASH fund (or "Set up a new fund" → Funds) | Explanation and next steps from `describeFundProcess` with `PettyCashFundProcess` (`packages/src/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashAssistantFundData.ts`); see the table below |

The Petty Cash Process flow builds its explanation from the fresh `GET funds/:id/balance` and the fund's PCV/PCR documents. Each stage opens the page below.

| Stage | Next step opened |
| --- | --- |
| Pending fund | CV/DV add with `?sourceFundId=` (Copy From Fund preselected), or Funds for an existing-fund opening |
| PCV approval / Release Cash | PCV view of each For Approval voucher, or of each approved voucher not yet released |
| Replenish | PCR add copying a replenishable PCV of the fund |
| PCR approval / payment | PCR view, or CV/DV add with `?sourcePcrId=&sourcePcrNo=` for an approved PCR that is not closed |
| Count | Count Sheet add with `?fundType=PETTY_CASH&fundId=` (`&countPurpose=CLOSURE` while the fund is For Closure) |
| Increase / return (decrease, closure) | CV/DV add with `?sourceFundId=`; OR/AR/CR add with `?sourceFundId=`, which copies the Fund Return (`useFundReturnDeepLink`) |
| Close | Funds, after the closure checklist is met |

Next steps are hidden when the user lacks the module's `create` permission (PCV, PCR, CV, DV, PRCS, OR, AR, CR). Admin roles see all of them.

Known limits:
- The PCV and PCR lists have no fund filter, so the chat filters the latest 100 per status on the client.
- A fund in a non-base currency needs the PCV currency set on the form.

## Workflow save dialog: Save and Release Cash (2026-12-04)

- Clicking the replenishment step (PCV → PCR, RF → RFR) on an unsaved voucher opens the workflow save dialog. When the user may release cash (PCV/RF update access, or Admin/Super Admin), the dialog also offers **Save and Release Cash** (`useWorkflowSaveConfirmation().confirmChoice({ allowRelease })`).
- Release dialog layout (2026-12-23): title "Save Petty Cash Voucher?" / "Save Revolving Fund Voucher?", text "Would you like to release cash now or save the voucher for later?" plus the approval sentence when approval is needed. Actions (`AppDialog` `actionsLayout="stacked"`): **Save and Release Cash** (default focus) and **Save Only** in one row, same filled style, no icons, text **Cancel** on the row below. Dialogs without release keep "Save and continue?".
- Save and Release Cash saves the voucher. If it is Approved, it releases the cash (`releaseCashForSaved`) and continues to the replenishment. If it still needs approval, the approval toast shows as before.
- A voucher that is saved but not released stops on its view page with a message naming it and saying to Release Cash (or to ask a user with Release Cash access). The replenishment page no longer shows "no longer available": it names the voucher and states that only approved, released and not yet replenished vouchers can be replenished.
- Revolving Fund mirrors Petty Cash here: `hasRevolvingFundReleaseAccess` (RF:update) matches `hasPettyCashVoucherReleaseAccess` (PCV:update).
