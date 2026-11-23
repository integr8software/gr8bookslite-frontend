# PCF/RF Count Sheet testing

Automated (backend Jest):
- `gr8bookslite-backend/src/books/cash-disbursement/pcf-rf-count-sheet/pcf-rf-count-sheet.service.spec.ts`: numbering, custodian pull and server totals, foreign custodian rejected, Submitted snapshot kept, Draft re-pull, whole-number quantities, formula.
- `gr8bookslite-backend/src/books/cash-disbursement/pcf-rf-count-sheet/services/pcf-rf-count-sheet-sources.service.spec.ts`: unreleased-check filter (POSTED/CLOSED, custodian, RELEASED excluded) and outstanding-voucher filter (Draft/Disapproved/Cancelled replenishments do not exclude; RF variant).
- `gr8bookslite-backend/src/books/cash-disbursement/pcf-rf-count-sheet/mappers/pcf-rf-count-sheet.mapper.spec.ts`: new and legacy rows.
- `gr8bookslite-backend/src/books/cash-disbursement/disbursement-voucher/utils/disbursement-voucher-checks.util.spec.ts`: single and multi-check DVs.
- `gr8bookslite-backend/src/books/cash-disbursement/disbursement-voucher/services/disbursement-voucher-check-release.service.spec.ts`: release, correction reason, audit, no journal, invalid states.
- `gr8bookslite-backend/src/books/system-administration/customized-reports/customized-reports.service.spec.ts`: `PCCS` and `RFCS` layout codes accepted, `PRCS` rejected as a layout code, unsaved layouts return none (module falls back to the default).

Not automated (manual/browser): New menu, custodian default, keyboard entry at desktop/tablet/mobile widths, Refresh after a replenishment changes status, DV Release Check dialog and audit trail, print preview, legacy URL redirects, Customized Reports: editing one fund type's report leaves the other on the default, and the module prints the saved layout. The default layout was compared by screenshot with sample data on 2026-11-23.
