# PCF/RF Count Sheet testing

Automated (backend Jest):
- `gr8bookslite-backend/src/books/cash-disbursements/pcf-rf-count-sheet/pcf-rf-count-sheet.service.spec.ts`: PCCS/RFCS numbering and the cross-type issued check, custodian default and foreign custodian rejected, responsibility center rules, authorized amount required on submit, attachments, audit events, Submitted snapshot kept, Draft re-pull, legacy sheet update, whole-number quantities, formula.
- `gr8bookslite-backend/src/books/cash-disbursements/pcf-rf-count-sheet/services/pcf-rf-count-sheet-sources.service.spec.ts`: unreleased-check filter (POSTED/CLOSED, custodian, RELEASED excluded) and outstanding-voucher filter (Draft/Disapproved/Cancelled replenishments do not exclude; RF variant).
- `gr8bookslite-backend/src/books/cash-disbursements/pcf-rf-count-sheet/mappers/pcf-rf-count-sheet.mapper.spec.ts`: new and legacy rows.
- `gr8bookslite-backend/src/books/cash-disbursements/disbursement-voucher/utils/disbursement-voucher-checks.util.spec.ts`: single and multi-check DVs.
- `gr8bookslite-backend/src/books/cash-disbursements/disbursement-voucher/services/disbursement-voucher-check-release.service.spec.ts`: release, correction reason, audit, no journal, invalid states.
- `gr8bookslite-backend/src/books/system-administration/customized-reports/customized-reports.service.spec.ts`: `PCCS` and `RFCS` layout codes accepted, `PRCS` rejected as a layout code, unsaved layouts return none (module falls back to the default), header bindings use the responsibility center and no longer bind the fund fields.
- `gr8bookslite-backend/src/common/access/sidebar/module-system-sidebar-catalog.spec.ts`: `PCCS`/`RFCS` are numbering-only, kept out of plans and navigation; `PRFM` is gone.

Not automated (manual/browser): New menu and fund type switch, custodian default, responsibility center Add (with and without permission), attachments/OCR, single-scroller preview, keyboard entry at desktop/tablet/mobile widths, Refresh after a replenishment changes status, DV Release Check dialog and audit trail, print preview, legacy URL redirects, Customized Reports: editing one fund type's report leaves the other on the default, and the module prints the saved layout. The default layout was compared by screenshot with sample data on 2026-11-23.
