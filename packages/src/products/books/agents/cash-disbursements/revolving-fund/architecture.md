# Revolving Fund architecture

| Layer | Owner and responsibility |
| --- | --- |
| Routes | `app/books/cash-disbursements/revolving-fund/`: list/add/edit/view |
| Screens | `packages/src/products/books/ui/cash-disbursements/revolving-fund/`: overview/action/entry/history/report components |
| State | `packages/src/products/books/hooks/cash-disbursements/revolving-fund/`: useRevolvingFundActionPage.ts; form loading, local drafts, derived rows/totals, save/status orchestration and query refresh |
| Data | `packages/src/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData.ts`: defaults, normalizers, calculations and accounting/report rows |
| Validation | `packages/src/products/books/validations/cash-disbursements/revolving-fund/RevolvingFundValidation.ts`: Zod header and per-row submission checks |
| API | `packages/src/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi.ts`: generated client calls, status aliases, payload/response mapping and query keys |
| Backend | `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund/`: controller, service, DTOs, mapper, includes and specs |
| Database | `gr8bookslite-backend/prisma/books/models/accounting.prisma`: RevolvingFund and RevolvingFundDetail |

## Processing and integrations

The action hook derives expense/VAT/EWT/cash and accounting preview rows from supplier details. The API adapter converts form strings and statuses. The service resolves references and writes header, details, numbering and audit in a Prisma transaction. Saved records feed Revolving Fund Replenishment. Candidate availability and protected source usage are different queries; inspect both when changing status behavior.

Approval Management resolves pending approvers and synchronizes RF to Saved. Core services supply company/branch and numbering reference data; no distributed transaction with Core is implied. Maintenance supplies parties, Default Account types, linked Chart Accounts, taxes, RC and projects. Shared editable grids render entries; hooks own row operations, pure data helpers own calculations.

Attachments exist in form state, but inspected write DTOs/schema do not persist them and the response adapter initializes an empty array. Browser-local drafts are distinct from server Draft records. Save failure remains an error/toast, not a successful posting. Readonly and history/report UI must follow saved state.

See [API](api.md), [accounting](accounting.md), and [known issues](known-issues.md) for the source-contract boundaries.
