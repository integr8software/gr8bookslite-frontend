# Count Sheet permissions

CS VIEW protects list/detail and RF unreimbursed lookup; CS CREATE protects create, CS UPDATE protects update, CS CANCEL protects soft delete. JWT/company access are additional context checks.

The PCV unreimbursed lookup checks company access but lacks the CS VIEW check present on RF lookup. Auxiliary number/bank endpoints require their own guard verification. Count-source queries are company-wide without explicit branch/fund/custodian restriction. Active branch resolution is not proof of current user membership. Typed counter/custodian/signatory names are snapshots, not authentication or approval authority.

Owner: `gr8bookslite-backend/src/books/cash-disbursement/count-sheet/count-sheet.service.ts`. Test missing CS actions and foreign company/branch/IDs on every auxiliary route through global guards. Runtime exploitability remains unverified. Cross-module permission audit K4 is retained at `packages/src/products/books/agents/cash-disbursement/cash-advance/known-issues.md`.
