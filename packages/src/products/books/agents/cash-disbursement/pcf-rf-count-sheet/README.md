# PCF/RF Count Sheet (PRCS)

PCF/RF Count Sheet (formerly Count Sheet, code `CS`, renamed 2026-11-22 while in development) counts a petty cash fund (PCF) or revolving fund (RF) by denomination and reconciles it with the custodian's unreleased Disbursement Voucher checks and outstanding PCVs/RFs. It does not replenish funds, reserve source amounts, release checks or post adjustments.

[Architecture](architecture.md) · [Database](database.md) · [API](api.md) · [Business rules](business-rules.md) · [Workflows](workflows.md) · [Statuses](statuses.md) · [Permissions](permissions.md) · [Accounting](accounting.md) · [Configuration](configuration.md) · [Testing](testing.md) · [Decisions](decisions.md) · [Known issues](known-issues.md)

Business procedures: `packages/src/products/books/agents/cash-disbursement/processes/petty-cash/process.md` and `packages/src/products/books/agents/cash-disbursement/processes/revolving-fund/process.md`. Backend rules: `gr8bookslite-backend/docs/modules/cash-disbursement/pcf-rf-count-sheet/PCF_RF_COUNT_SHEET_DOCUMENTATION.md`.

There is no fund master: the PCF/RF Fund Maintenance module (`PRFM`) was removed on 2026-11-23 before the merge. The sheet keeps its fund type, custodian, optional responsibility center and an entered authorized fund amount. Approval: normal Approval Management setup with module scope `PRCS` (see [Statuses](statuses.md)).

Identity: route `/books/cash-disbursement/pcf-rf-count-sheet`, module code `PRCS`, key `cash-disbursement-pcf-rf-count-sheet`, API `/api/v1/cash-disbursement/pcf-rf-count-sheet`. Legacy `count-sheet` and `petty-cash-count-sheet` URLs map to it (`next.config.ts`). Printing uses the Petty Cash Count Sheet (`PCCS`) and Revolving Fund Count Sheet (`RFCS`) Customized Reports (see [Architecture](architecture.md)). The sidebar no longer aliases the old `CS` code or keys (removed 2026-11-23 while in development); re-seed module data if a stale sidebar still shows them.
