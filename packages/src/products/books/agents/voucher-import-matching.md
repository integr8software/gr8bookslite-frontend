# Voucher detail import matching

Cash Voucher, Disbursement Voucher, and Petty Cash Voucher share `VoucherDetailImportPanel` for Disbursement Type validation. Accounts Payable Voucher uses the same panel in account mode, where the mapped column and maintenance choice are Account Title or Code. The panel receives active maintenance options from each caller.

An exact maintenance name, ID, or code, or a unique multiword leading shortening, resolves without a dropdown. Similar, ambiguous, blank, and unknown values require an explicit active maintenance selection in the preview. Close words and shortened words are compared across the title, with stronger word matches ranked before generic shared words. No unresolved row is imported. The preview shows both the uploaded value and the resolved maintenance value. Suggestions are derived from active options only; when no related candidate is found, the selector offers the full active list. PCV uses the lookup hook's default `ACTIVE` query; sending `Active` can leave its import type list empty.

Regression coverage: `packages/src/products/books/data/transactions/imports/VoucherImportTypeMatchData.test.mjs`. Frontend TypeScript and targeted ESLint cover the shared panel integration.
