# PCF/RF Count Sheet API

Base `/api/v1/cash-disbursements/pcf-rf-count-sheet`, JWT guarded, module code `PRCS`.

| Endpoint | Contract |
| --- | --- |
| GET `/` , `/:id` | PRCS VIEW; list filters search/status/date/branch; `sortBy` limited to known columns |
| POST `/` | PRCS CREATE; `fundType` (required, fixed afterwards), `custodianPartyId` (required), header fields, `denominations[{denomination, kind?, quantity}]`. Checks and vouchers are **not** accepted from the client |
| PUT `/:id` | PRCS UPDATE; Draft saves re-pull checks/vouchers; Submitted sheets keep their snapshot and custodian |
| DELETE `/:id` | PRCS CANCEL; soft delete |
| GET `/sheet-number` | Temporary/final number preview |
| GET `/custodian-default` | Employee party linked to the logged-in user (`Party.userId`) |
| GET `/unreleased-checks?custodianPartyId=` | PRCS VIEW; checks on POSTED/CLOSED DVs whose payee is the custodian and that have no RELEASED record |
| GET `/outstanding-vouchers?fundType=&custodianPartyId=` | PRCS VIEW; approved PCVs or RFs of the custodian not held by a For Approval/Saved/Closed replenishment |

Related: GET `/api/v1/maintenance/currency-denominations?currencyCode=` (defaults to the company base currency); GET `/api/v1/cash-disbursements/disbursement-voucher/:id/checks`; PATCH `/api/v1/cash-disbursements/disbursement-voucher/:id/checks/release`.
