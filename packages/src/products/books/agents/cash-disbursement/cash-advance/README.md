# Cash Advance

Cash Advance (`CA`) records an employee funding request. Approval authorizes a release. Cash and ledger movement come from linked payment, liquidation, and settlement documents. See [Settlement and regression checks](settlement.md) for the display contract and UI verification.

## Frontend and integrations

| Surface | Source and behavior |
| --- | --- |
| List and action routes | `app/books/cash-disbursement/cash-advance/` exposes list, add, edit, and view. `CashAdvanceOverviewPage.tsx` displays filtered records and approval actions. `CashAdvanceActionPage.tsx` owns the form, workflow navigation, references, release and settlement, approvals, audit, and preview. |
| Form and state | `useCashAdvance.ts` owns load, edit, save, local draft handling, query invalidation, and close. `CashAdvanceValidation.ts` validates form input. `CashAdvanceDetailsFields.tsx` and the detail grid consume employee, account, term, project, responsibility center, bank, and currency lookups. |
| Approval | `useCashAdvanceRowApproval.ts` and `useCashAdvanceOverviewApproval.ts` call Approval Management. The optional amount-approval flow uses stable detail IDs and shows the requested and approved amounts separately. |
| Reference and settlement display | `CashAdvanceReferenceData.ts` maps related documents. `CashAdvanceReleaseSection.tsx` renders the server summary. The Journal Voucher action page uses the CA-owned settlement actions for a linked posted JV. The CA list renders the server's `settlementOutstanding`. |
| Requests and reports | `CashAdvanceApi.ts` and `CashAdvanceSettlementApi.ts` map API data and query keys. Preview and PDF use the `reports/` components and CA document presets. The action page has attachment form state. Attachment persistence is a gap noted below. |

Frontend source above lives under the corresponding `packages/src/products/books/{ui,hooks,data,services,validations}/cash-disbursement/cash-advance/` directories. Commit `ba9f54574` removed the `ui/cash-disbursement/shared/` and `hooks/cash-disbursement/shared/` workflow layers. Keep generic UI primitives shared and keep Cash Disbursement workflow, references, and transaction rules in their owning module.

## Backend integration

The backend owns request approval, numbering, persistence, release eligibility, settlement balances, and posting validation. Consult `gr8bookslite-backend/docs/modules/cash-disbursement/cash-advance/CASH_ADVANCE_DOCUMENTATION.md` for the API, database, statuses, settings, and regression coverage. Use `gr8bookslite-backend/docs/README.md` for system-wide standards.

Preserve the distinction between the displayed transaction number and the stable record ID. For amount approval and Copy From, carry the backend detail ID. Employee-facing validation identifies Party Name. Draft saves, approved amounts, and closure should refresh the relevant request, employee availability, and settlement queries.

When Cash Advance opens a new Disbursement Voucher, apply payment defaults after the bank, payment type, and voucher lookups finish loading. For a single-check payment, use the copied bank's check series and the voucher's existing used-number check. Preserve an entered check number for the same bank.

The CA form has attachment state. Verify the backend contract before treating an attachment as persisted.
