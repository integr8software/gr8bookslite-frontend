# Count Sheet architecture

## Implementation and UI

| Layer | Source |
| --- | --- |
| UI | `packages/src/products/books/ui/cash-disbursement/count-sheet/`: overview/report detail, form/edit, denomination/check grids, unreimbursed picker, summary and print view |
| API | `packages/src/products/books/services/cash-disbursement/count-sheet/CountSheetApi.ts` and generated count-sheet client |
| Types/constants | `packages/src/products/books/{types,constants}/cash-disbursement/count-sheet/`; country denomination defaults and form state |
| Report | `packages/src/products/books/hooks/cash-disbursement/count-sheet/useCountSheetReport.ts`; print view and customized reports |
| Backend | `gr8bookslite-backend/src/books/cash-disbursement/count-sheet/`: controller/service, DTOs, include/mapper and specs |
| Persistence | `PettyCashCountSheet`, `PettyCashCountDenomination`, `PettyCashCountCheck`, `PettyCashCountVoucher` in `gr8bookslite-backend/prisma/books/models/accounting.prisma` |

Normal user flow: select fund type and descriptor, custodian/counter/location/date/time, enter denominations and quantities, checks, optional unreimbursed voucher evidence, authorized fund amount and findings/signatories. Save Draft or submit. Server recalculates monetary totals. Review/print the persisted report and investigate variance. Names entered for signatories are snapshots, not Approval Management actions.

The controller is JWT guarded, service uses company context/Core branch numbering, Prisma persists header and ordered evidence rows, mapper returns totals and report data. Form/component state handles denominations/checks/voucher selection; generated API adapter maps field aliases. Count evidence is not a source allocation or automatic fund ledger.
