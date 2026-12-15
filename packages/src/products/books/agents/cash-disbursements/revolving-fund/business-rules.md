# Revolving Fund business rules and validation

| Rule | Implemented behavior / source |
| --- | --- |
| Draft | Header number/date and remarks <=500; incomplete supplier rows allowed by form validation |
| Submitted form | Party code/name; every item needs Disbursement Type, supplier name and positive amount |
| Backend readiness | Header party snapshots, computed amount >0 and at least one supplier-name/gross-positive detail; weaker than frontend every-row validation |
| Amount | detail-derived net payable cash; not a persistent fund balance |
| Supplier identity | Detail supplier ID/code/name is separate from header requestor/custodian |
| Posting identity | DefaultAccount type ID differs from linked ChartAccount ID; preserve tax IDs/rates/treatment separately |
| Source eligibility | Saved, nondeleted/company-scoped candidate; downstream reservations reduce gross and cash separately |
| Correction | Downstream noncancelled/nondeleted usage can block changes even when availability excludes Disapproved children |
| Accounting | Derived preview is not a posted RF journal; payment belongs to CV/DV through replenishment |

Owners: `packages/src/products/books/validations/cash-disbursements/revolving-fund/RevolvingFundValidation.ts`, `packages/src/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi.ts`, `packages/src/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData.ts`, and backend `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund/revolving-fund.service.ts`.

RF permits multiple supplier details, but RFR canonical duplicate-reference/party checks conflict with current copying. Those unresolved rules belong to `packages/src/products/books/agents/cash-disbursements/revolving-fund-replenishment/business-rules.md`; do not silently choose a new party/source policy.

No fund-size cap, mandatory count-before-replenishment, rolling fund balance or automatic Closed transition was verified. Numeric DTO optionality and persisted tax fallbacks do not prove server reconciliation of arbitrary amounts. Test invalid/foreign/inactive references, valid plus incomplete submitted rows, zero/negative/inconsistent amounts, renamed suppliers, partial consumption, stale candidate/cancelled children and attachment reload. Proposed fixes remain separate from documented behavior.
