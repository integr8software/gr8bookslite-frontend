# PCF/RF Count Sheet architecture

| Layer | Source |
| --- | --- |
| Routes | `app/books/cash-disbursement/pcf-rf-count-sheet/` (list, `add?fundType=`, `edit/[recordId]`, `view/[recordId]`) |
| UI | `packages/src/products/books/ui/cash-disbursement/pcf-rf-count-sheet/`: `PcfRfCountSheetListPage`, `PcfRfCountSheetNewMenu`, `PcfRfCountSheetFormPage`, `PcfRfCountSheetViewPage`, `PcfRfCountSheetDenominationTable`, `PcfRfCountSheetUnreleasedChecksTable`, `PcfRfCountSheetOutstandingVouchersTable`, `PcfRfCountSheetSummaryCard`, `PcfRfCountSheetPrintView`, table row/actions/toolbar |
| Hooks | `packages/src/products/books/hooks/cash-disbursement/pcf-rf-count-sheet/usePcfRfCountSheetFormPage.ts` (form state, live pulls, totals, save) and `usePcfRfCountSheetListPage.ts` |
| Data / validation | `packages/src/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData.ts` (defaults, mappers, denomination merge, totals); `packages/src/products/books/validations/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetValidation.ts` (Zod) |
| API | `packages/src/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetApi.ts`, `PcfRfCountSheetQueryKeys.ts`; generated `pcf-rf-count-sheet` and `currency-denominations` clients |
| DV check release | `packages/src/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherCheckReleasePanel.tsx`, `hooks/.../disbursement-voucher/useDisbursementVoucherCheckRelease.ts` |
| Report | `PcfRfCountSheetPrintView` and `packages/src/products/books/data/system-administration/customized-reports/PcfRfCountSheetStandardDocumentPreset.ts` |
| Backend | `gr8bookslite-backend/src/books/cash-disbursement/pcf-rf-count-sheet/` (controller, service, `services/pcf-rf-count-sheet-sources.service.ts`, DTOs, mapper, specs); DV release in `gr8bookslite-backend/src/books/cash-disbursement/disbursement-voucher/services/disbursement-voucher-check-release.service.ts`; denominations in `gr8bookslite-backend/src/books/maintenance/currency-denomination/` |

Flow: choose Petty Cash or Revolving Fund from **New PCF/RF Count Sheet** -> custodian defaults to the employee party linked to the logged-in user -> enter whole-number quantities -> unreleased checks and outstanding vouchers load from the server for that custodian (refresh button and window focus refetch) -> Save Draft or Submit. The server pulls checks/vouchers again on every Draft save and freezes them on Submit.
