# Petty Cash Voucher architecture

| Layer | Owner and responsibility |
| --- | --- |
| Routes | `app/books/cash-disbursements/petty-cash-voucher/`: list/add/edit/view |
| Screens | `packages/src/products/books/ui/cash-disbursements/petty-cash-voucher/`: overview/action/entry/history/report components |
| State | `packages/src/products/books/hooks/cash-disbursements/petty-cash-voucher/`: usePettyCashVoucherActionPage.ts and usePettyCashVoucherActionHandlers.ts; form loading, local drafts, derived rows/totals, save/status orchestration and query refresh |
| Data | `packages/src/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData.ts`: defaults, normalizers, calculations and accounting/report rows |
| Validation | `packages/src/products/books/validations/cash-disbursements/petty-cash-voucher/PettyCashVoucherValidation.ts`: Zod header and per-row submission checks |
| API | `packages/src/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi.ts`: generated client calls, status aliases, payload/response mapping and query keys |
| Backend | `gr8bookslite-backend/src/books/cash-disbursements/petty-cash-voucher/`: controller, service, DTOs, mapper, includes and specs |
| Database | `gr8bookslite-backend/prisma/books/models/accounting.prisma`: PettyCashVoucher and PettyCashVoucherDetail |

## Processing and integrations

The action hook derives expense/VAT/EWT/cash and accounting preview rows from supplier details. The API adapter converts form strings and statuses. The service resolves references and writes header, details, numbering and audit in a Prisma transaction. Saved records feed Petty Cash Replenishment. Candidate availability and protected source usage are different queries; inspect both when changing status behavior.

Approval Management resolves pending approvers and synchronizes PCV to Saved. Core services supply company/branch and numbering reference data; no distributed transaction with Core is implied. Maintenance supplies parties, Default Account types, linked Chart Accounts, taxes, RC and projects. Shared editable grids render entries; hooks own row operations, pure data helpers own calculations.

Attachments exist in form state, but inspected write DTOs/schema do not persist them and the response adapter initializes an empty array. Browser-local drafts are distinct from server Draft records. Save failure remains an error/toast, not a successful posting. Readonly and history/report UI must follow saved state.

See [API](api.md), [accounting](accounting.md), and [known issues](known-issues.md) for the source-contract boundaries.
