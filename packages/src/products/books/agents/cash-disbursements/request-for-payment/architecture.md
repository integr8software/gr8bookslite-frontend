# Request for Payment architecture

## Screen sections

| # | Section | Source |
|---|---|---|
| 1-2 | Header and details | `packages/src/products/books/ui/cash-disbursements/request-for-payment/action/RequestForPaymentActionHeader.tsx`, `RequestForPaymentDetailsFields.tsx` |
| 3 | Reference Information | `ModuleReferenceTable` with rows from `createRequestForPaymentReferenceRows` |
| 4 | Payment Request Items | `packages/src/products/books/ui/cash-disbursements/request-for-payment/entries/RequestForPaymentDetailEntryTable.tsx` |
| 5 | Request for Payment Totals | `TransactionTotalsSummary` in `RequestForPaymentActionPage.tsx` |
| 6 | Attachments, Approval & Audit | `ModuleApprovalAuditPanel` |

## Shared with Petty Cash Voucher

**Current Implementation.** Both modules use the same line helpers. They are not copies:

- `packages/src/products/books/data/cash-disbursements/petty-cash-voucher/DisbursementLineTaxData.ts` holds the line tax preview (`calculateDisbursementLineTaxFields`), supplier auto-fill (`getDisbursementLineSupplierAutoFill`) and the party responsibility center default. These were moved out of `PettyCashVoucherData.ts` unchanged. PCV re-exports them under its old names.
- `packages/src/products/books/hooks/cash-disbursements/petty-cash-voucher/useDisbursementLineLookups.ts` loads suppliers, disbursement types, responsibility centers and tax codes. `usePettyCashVoucherEntryLookups` wraps it.
- `useDataEntryTablePreferences` (`packages/src/shared/hooks/module/useDataEntryTablePreferences.ts`) saves the item table's column settings. On 25 November 2026 its move, width and label handlers were fixed to update the saved state before writing it, so back-to-back changes no longer save stale values. All data-entry tables that use the hook get this fix.

## RFP-owned files

- Columns: `packages/src/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants.ts` (`RequestForPaymentDetailColumns`, frozen and protected sets, storage keys, totals labels).
- Cells: `packages/src/products/books/ui/cash-disbursements/request-for-payment/entries/RequestForPaymentEntryColumns.tsx`.
- Row state and handlers (add, insert, duplicate, move, clear, remove, payee sync): `packages/src/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentActionPage.ts`.
- "Add ..." drawers opened from a row: `packages/src/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentEntryDrawers.ts`.
- Header lookups: `RequestForPaymentDetailsFields.tsx` loads Requestor Name (`usePartyLookup`), Responsibility Center (`useResponsibilityCenterLookup`) and Project (`useProjectMaintenanceLookup`) from the backend. No mock option lists remain. The built-in Cash payment type is kept on purpose (user decision, 25 November 2026), as in the receipt modules.
- Mappers, totals, reference rows and payee sync: `packages/src/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData.ts`.
- API mapping: `packages/src/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService.ts`.

## Processing and integrations

- Copy From PO/APV: `useRequestForPaymentCopyFrom.ts` and `RequestForPaymentCopyFromData.ts`. Copied lines keep `sourceModule`, `sourceRecordId`, `sourceDetailId` and the source snapshots.
- No downstream module reads RFP detail lines (**Current Implementation**, checked by search on 25 November 2026). The only other reader is the customized report mapping in `gr8bookslite-backend/src/books/system-administration/customized-reports/customized-reports.service.ts`.
