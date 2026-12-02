# Cash Advance

Reviewed against source on **10 November 2026**.

[Architecture](architecture.md) · [Database](database.md) · [API](api.md) · [Business rules](business-rules.md) · [Workflows](workflows.md) · [Statuses](statuses.md) · [Permissions](permissions.md) · [Accounting](accounting.md) · [Configuration](configuration.md) · [Testing](testing.md) · [Decisions](decisions.md) · [Known issues](known-issues.md) · [Settlement regressions](settlement.md)

The actual business procedure is `packages/src/products/books/agents/cash-disbursement/processes/cash-advance/process.md`. The cross-module system flow is `packages/src/products/books/agents/cash-disbursement/processes/cash-advance/workflows.md`. [Module workflow](workflows.md) describes CA request and settlement events/state. Existing verified corrections below are preserved.

JV detail storage is relational; see [database](database.md). Historical liquidation-batch terminology and the single-employee settlement restriction remain documented in [known issues](known-issues.md).

Cash Advance (`CA`) records an employee funding request. Approval authorizes a release. Cash and ledger movement come from linked payment, liquidation, and settlement documents. See [Settlement and regression checks](settlement.md) for the display contract and UI verification.

## Frontend and integrations

| Surface | Source and behavior |
| --- | --- |
| List and action routes | `app/books/cash-disbursement/cash-advance/` exposes list, add, edit, and view. `CashAdvanceOverviewPage.tsx` displays filtered records and approval actions. `CashAdvanceActionPage.tsx` owns the form, workflow navigation, references, release and settlement, approvals, audit, and preview. |
| Form and state | `useCashAdvance.ts` owns load, edit, save, local draft handling, query invalidation, and close. `CashAdvanceValidation.ts` validates form input. `CashAdvanceDetailsFields.tsx` and the detail grid consume employee, account, term, project, responsibility center, bank, and currency lookups. |
| Approval | `useCashAdvanceRowApproval.ts` and `useCashAdvanceOverviewApproval.ts` call Approval Management. The optional amount-approval flow uses stable detail IDs and shows the requested and approved amounts separately. |
| Reference and settlement display | `CashAdvanceReferenceData.ts` maps related documents. `CashAdvanceReleaseSection.tsx` renders the server summary. The Journal Voucher action page uses the CA-owned settlement actions for a linked posted JV. The CA list renders the server's `settlementOutstanding`. |
| Requests and reports | `CashAdvanceApi.ts` and `CashAdvanceSettlementApi.ts` map API data and query keys. Preview and PDF use the `reports/` components and CA document presets. The action page has attachment form state. Attachment persistence is a gap noted below. |

CV, DV, JV, AR, CR, and OR pages use the CA-owned process tracker for Cash Advance sources, including copied Add/Edit forms. Saved relationships resolve through `settlement/process-sources`; a Cash Advance selector handles multiple owners. Single-document stages link directly to View; multiple-document stages expose a reference dropdown. Each document module retains its own Petty Cash, Revolving Fund, Purchase, Sales Invoice, or ordinary-document fallback. See [Arrival timestamps and process display](arrival-and-process-display.md).

Frontend source above lives under the corresponding `packages/src/products/books/{ui,hooks,data,services,validations}/cash-disbursement/cash-advance/` directories. Commit `ba9f54574` removed the `ui/cash-disbursement/shared/` and `hooks/cash-disbursement/shared/` workflow layers. The remaining `data/cash-disbursement/shared/` and `hooks/cash-disbursement/shared/` files, and the backend `cash-disbursement/shared/` files, were later moved into their owner modules (mostly `cash-voucher`, `petty-cash-voucher` and `request-for-payment`). Keep generic UI primitives shared and keep Cash Disbursement workflow, references, and transaction rules in their owning module.

Across the Cash Advance process, keep CV/DV release and reimbursement code in the voucher feature folders, JV liquidation code in Journal Voucher, and AR/CR/OR refund code in each receipt feature folder. Their `ui/` folders contain React screens, tables, drawers, previews, and report PDF builders under `reports/`; `hooks/` own lookups and state; `types/` own contracts; `data/` holds pure row and column helpers; and `services/` holds API operations. The receipt entry UI renders maintenance drawers using state and callbacks from its feature entry support hook.

## Backend integration

The backend owns request approval, numbering, persistence, release eligibility, settlement balances, and posting validation. Consult `gr8bookslite-backend/docs/modules/cash-disbursement/cash-advance/CASH_ADVANCE_DOCUMENTATION.md` for the API, database, statuses, settings, and regression coverage. Use `gr8bookslite-backend/docs/README.md` for system-wide standards.

When Auto Close Cash Advance is off, the list shows a Close Cash Advance button for rows the backend marks `canManuallyClose`. The action uses the same confirmation and close endpoint as the View page, then refreshes Cash Advance, employee availability, and audit queries. The backend flag includes branch settings, close eligibility, and CA Update permission. The list status cell shows only the status badge; hover or focus it to see available liquidation, closure, and settlement details.

After a partial posted release, the CA View page's release step menu offers eligible CV/DV release actions for the approved amount still available after pending release reservations and the user's release permissions. These actions do not appear as extra workflow stages. The Release and Settlement Summary displays amounts without duplicate release controls. A posted release voucher's JV shortcut continues from its source voucher; JV Add resolves the owning CA and, in Combined mode, copies all currently eligible releases. Separate mode copies that one source. The JV form rechecks availability before applying either path.

CA Copy From candidates carry each employee detail's account and, for Cash Advances saved before 2026-11-23, its Disbursement Type ID and name. In the Cash Advance flow (2026-11-23) the CV/DV Details grid shows Party Name, Disbursement Type, Amount, Particulars and Reference No with wider Cash Advance defaults (preference keys `...:cash-advance:v4`). On copied rows Disbursement Type is read-only and displays the row's Account Title; Account Code and Account Title columns appear in Accounting Entries only. Add Entry and Clear are hidden, and the row menu stays hidden on copied rows. On copied release and reimbursement rows only Amount and Particulars are editable (`isCashAdvanceSettlementEntry`). The Amount may be lowered but never raised above the available amount captured at copy (`cashAdvanceAvailableAmount`, checked by `getCashAdvanceCopiedAmountError`), so reimbursements can be partial until fully reimbursed. DV reimbursement Particulars follow the header Remarks only until edited on the row. Reimbursement candidates with `blockedReason` show that message instead of copying.

Preserve the distinction between the displayed transaction number and the stable record ID. For amount approval and Copy From, carry the backend detail ID. Employee-facing validation identifies Party Name. Draft saves, approved amounts, and closure should refresh the relevant request, employee availability, and settlement queries.

Hide CA list and View page status actions when the record's `hasActiveVoucherUsage` is true. The flag follows active CV/DV source usage and prevents offering Cancel, return/undo, approval changes, or Delete Draft when the backend would reject a status change. A cancelled or disapproved source voucher restores action availability after the CA query refreshes. Keep server-side transition and usage checks authoritative.

When Cash Advance opens a new Disbursement Voucher, apply payment defaults after the bank, payment type, and voucher lookups finish loading. For a single-check payment, use the copied bank's check series and the voucher's existing used-number check. Preserve an entered check number for the same bank.

The CA form has attachment state. Verify the backend contract before treating an attachment as persisted.

AR/CR/OR Cash Advance refund copies use the source detail's Disbursement Type name as an optional Collection Type (blank when none) and carry `accountId`. The receipt collection grids show Account Code and Account Title; lines with their own saved account may leave Collection Type blank, clearing it keeps the account, and choosing one replaces the account. Detail lines save and reload `accountId`/`accountCode`/`accountTitle`. All four receipt forms (AR, CR, OR, PR) opt in to the receipt Collection Type lookup, which includes Collection Types, Sale of Service records, and Disbursement Types with their posting accounts. PR remains outside the supported Cash Advance refund destinations. Earlier documentation cited `packages/src/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi.test.ts`, but that file is absent in this checkout at the 10 November 2026 review; current frontend automated coverage for this behavior is unverified. Live browser and database verification remains separate.
