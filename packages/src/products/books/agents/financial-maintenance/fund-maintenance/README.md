# Fund Maintenance

Module code `FUND`. Route `/books/financial-maintenance/fund-maintenance`. Each record is one accountable petty cash or revolving fund. It is not a fund type and not a voucher.

## Decisions (confirmed by the user 2026-11-27)

| Decision | Reason |
| --- | --- |
| A fund master is required for new PCV, RF, PCR, RFR and PCF/RF Count Sheet submissions (phases 3 to 5). Legacy rows keep no fund. | Supersedes the 2026-11-23 "no fund master" count sheet decision. Each fund needs its own identity, custodian and history. |
| Fund Type is the fixed classification `PETTY_CASH` / `REVOLVING_FUND`. No Fund Type table. | Workflow (PCV/PCR vs RF/RFR) must not depend on editable names. |
| Exactly one custodian per fund: an ACTIVE `EMPLOYEE` party of the company, checked by the backend. One employee may hold several funds. | Accountability rule; reuses Party Management. |
| The fund Responsibility Center defaults from the custodian's assigned center. The user can change it before funding. It never re-syncs with Party Management later. | Fund ownership and employee assignment are separate concepts. |
| A new fund is `PENDING`. It becomes `ACTIVE` only when its establishment payment is received (phase 2). Active funds can be `SUSPENDED` and reactivated. | Creating a fund record does not put cash in the custodian's hands. |
| After funding, custodian, center, currency and branch cannot be edited directly. | Changes need a controlled turnover or reassignment (later phase). |
| Authorized amount and balances are never stored on the fund. They are derived from fund documents (phase 2). | One source of truth. |

## Files

- UI: `packages/src/products/books/ui/financial-maintenance/fund-maintenance/` (list page, add/edit/view drawer, fields, table row)
- Data and test: `packages/src/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData.ts` (`applyFundCustodian` holds the center default rule)
- Validation: `packages/src/products/books/validations/financial-maintenance/fund-maintenance/FundMaintenanceValidation.ts`
- API: `packages/src/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi.ts`, using the Orval client `packages/src/shared/generated/api/fund-maintenance/`

The list uses fixed column widths with resizing off, to avoid the saved-sizing freeze seen on the count sheet list.

## Testing

`FundMaintenanceData.test.ts` (`node:test`) covers the center default and override rule and the funding lock. The repository has no runner script for these tests. Run them with Node and a resolver hook that maps `@gr8books/frontend/*` to `packages/src/*` and adds `.ts`.
