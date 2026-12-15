# Revolving Fund Replenishment architecture

| Layer | Owner and responsibility |
| --- | --- |
| Routes | `app/books/cash-disbursements/revolving-fund-replenishment/`: list/add/edit/view |
| Screens | `packages/src/products/books/ui/cash-disbursements/revolving-fund-replenishment/`: overview/action/entry/history/report components |
| State | `packages/src/products/books/hooks/cash-disbursements/revolving-fund-replenishment/`: useRevolvingFundReplenishmentActionPage.ts; form loading, local drafts, derived rows/totals, save/status orchestration and query refresh |
| Data | `packages/src/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentData.ts`: defaults, normalizers, calculations and accounting/report rows |
| Validation | `packages/src/products/books/validations/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentValidation.ts`: Zod header and per-row submission checks |
| API | `packages/src/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi.ts`: generated client calls, status aliases, payload/response mapping and query keys |
| Backend | `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund-replenishment/`: controller, service, DTOs, mapper, includes and specs |
| Database | `gr8bookslite-backend/prisma/books/models/accounting.prisma`: RevolvingFundReplenishment and RevolvingFundReplenishmentDetail |

## Processing and integrations

The action hook copies source metadata into nested supplier details. The API adapter flattens them into consecutive DTO lines. The service resolves source/custodian/supplier IDs, stores account/tax snapshots, computes the header amount, and persists header/details/audit with numbering in a Prisma transaction. Recognized prefixed source references invoke source locks and available-amount checks; raw frontend numbers can skip that path (known issues). Saved records feed CV/DV through `gr8bookslite-backend/src/books/cash-disbursements/revolving-fund-replenishment/copy-from/revolving-fund-replenishment-copy-source.service.ts`. This payment source service counts active CV and DV consumption together, excludes the edited target and ignores generated tax/cash counterpart rows.

Approval Management resolves pending approvers and synchronizes RFR to Saved. Core services supply company/branch and numbering reference data; no distributed transaction with Core is implied. Maintenance supplies parties, Default Account types, linked Chart Accounts, taxes, RC and projects. Shared editable grids render entries; hooks own row operations, pure data helpers own calculations.

Attachments exist in form state, but inspected write DTOs/schema do not persist them and the response adapter initializes an empty array. Browser-local drafts are distinct from server Draft records. Save failure remains an error/toast, not a successful posting. Readonly and history/report UI must follow saved state.

See [API](api.md), [accounting](accounting.md), and [known issues](known-issues.md) for the source-contract boundaries.
