# Cash Advance architecture

## Frontend and integrations

| Surface | Source and behavior |
| --- | --- |
| List and action routes | `app/books/cash-disbursements/cash-advance/` exposes list, add, edit, and view. `CashAdvanceOverviewPage.tsx` displays filtered records and approval actions. `CashAdvanceActionPage.tsx` owns the form, workflow navigation, references, release and settlement, approvals, audit, and preview. |
| Form and state | `useCashAdvance.ts` owns load, edit, save, local draft handling, query invalidation, and close. `CashAdvanceValidation.ts` validates form input. `CashAdvanceDetailsFields.tsx` and the detail grid consume employee, account, term, project, responsibility center, bank, and currency lookups. |
| Approval | `useCashAdvanceRowApproval.ts` and `useCashAdvanceOverviewApproval.ts` call Approval Management. The optional amount-approval flow uses stable detail IDs and shows the requested and approved amounts separately. |
| Reference and settlement display | `CashAdvanceReferenceData.ts` maps related documents. `CashAdvanceReleaseSection.tsx` renders the server summary. The Journal Voucher action page uses the CA-owned settlement actions for a linked posted JV. The CA list renders the server's `settlementOutstanding`. |
| Requests and reports | `CashAdvanceApi.ts` and `CashAdvanceSettlementApi.ts` map API data and query keys. Preview and PDF use the `reports/` components and CA document presets. The action page has attachment form state. Attachment persistence is a gap noted below. |

Frontend source above lives under the corresponding `packages/src/products/books/{ui,hooks,data,services,validations}/cash-disbursements/cash-advance/` directories. Commit `ba9f54574` removed the `ui/cash-disbursements/shared/` and `hooks/cash-disbursements/shared/` workflow layers. The remaining `data/cash-disbursements/shared/` and `hooks/cash-disbursements/shared/` files, and the backend `cash-disbursements/shared/` files, were later moved into their owner modules (mostly `cash-voucher`, `petty-cash-voucher` and `request-for-payment`). Keep generic UI primitives shared and keep Cash Disbursement workflow, references, and transaction rules in their owning module.

Across the Cash Advance process, keep CV/DV release and reimbursement code in the voucher feature folders, JV liquidation code in Journal Voucher, and AR/CR/OR refund code in each receipt feature folder. Their `ui/` folders contain React screens, tables, drawers, previews, and report PDF builders under `reports/`; `hooks/` own lookups and state; `types/` own contracts; `data/` holds pure row and column helpers; and `services/` holds API operations. The receipt entry UI renders maintenance drawers using state and callbacks from its feature entry support hook.

## Backend ownership

| Owner | Responsibility |
| --- | --- |
| `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/cash-advance.controller.ts` | JWT/version1 request, candidate, settlement and history endpoints |
| `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/cash-advance.service.ts` | Request policy, numbering, header/employee details and active-voucher usage |
| `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/copy-from/cash-advance-copy-source.service.ts` | Release candidates, stable employee detail allocations and CV/DV reservations |
| `gr8bookslite-backend/src/books/cash-disbursements/cash-advance/cash-advance-settlement.service.ts` | Posted release/liquidation/settlement evidence, balances, locks, readiness, close/reopen |
| Approval Management | Amount approval and final destination settlement validation; adjacent module contracts remain separate |

## Integration boundaries

CA owns authorization and settlement reconciliation. CV/DV owns cash release/reimbursement; JV owns liquidation expenses and journal; AR/CR/OR owns refund receipts. Core supplies company/branch/numbering references. Module Settings supplies CA policy. Maintenance supplies employee advance/payable types/accounts, terms, banks, currencies, RC/project.

Books writes use Prisma transactions for relevant numbering/header/detail/audit/journal changes. Source and CA settlement advisory locks protect recognized allocation/settlement operations; mocked tests do not prove real contention. Cross-Core lookups do not establish a distributed transaction.

A release voucher may combine CA allocations; count only the attributed amount, and exclude ambiguous mixed-CA journal sources from automatic liquidation. Attachment state has no inspected persistence contract. Generic UI primitives remain shared; workflow/accounting logic remains with its owning module. See [API](api.md), [database](database.md), [known issues](known-issues.md) and the separate process system flow.
