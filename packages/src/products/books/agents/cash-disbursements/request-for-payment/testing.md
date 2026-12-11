# Request for Payment testing

## Automated checks

| Check | Covers |
|---|---|
| `gr8bookslite-backend/src/books/cash-disbursements/request-for-payment/request-for-payment.service.spec.ts` | Line amounts at 12% (Inclusive and Gross Up), 5% and 0% VAT; EWT treatments; Disbursement Type and EWT Code required on submission; copied line uses the header payee; Copy From checks |
| `gr8bookslite-backend/src/books/cash-disbursements/request-for-payment/dto/request-for-payment-detail.dto.spec.ts` | New fields accepted; client VAT/EWT rates and amounts and source snapshots rejected |
| `gr8bookslite-backend/src/books/cash-disbursements/request-for-payment/copy-from/request-for-payment-copy-source.service.spec.ts` | Voucher rule, PCV exemption, partial payments off, line balance with CV/PCV reservations, current voucher excluded, Approved only, lock before reading balances, Closed and reopened |
| `gr8bookslite-backend/src/books/cash-disbursements/request-for-payment/utils/request-for-payment-voucher-rules.util.spec.ts` | Cash only by classification; allowed vouchers per Payment Method and partial flag |
| `gr8bookslite-backend/src/books/cash-disbursements/cash-voucher/payment-voucher-payment-type.util.spec.ts` | CV defaults to the company Cash Payment Type and rejects other classifications |
| `request-for-payment.service.spec.ts` (APV case) | An APV cannot be copied beyond what vouchers, other requests and PCVs left |
| `packages/src/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentPartyDefaults.test.ts` | Header defaults from the Requestor; user-edited Responsibility Center kept |
| `packages/src/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentLineTax.test.ts` | Vendor VAT Type, EWT Code and EWT Treatment on pick and on add |
| `packages/src/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentProcess.test.ts` | Tracker voucher choices and fully paid state |
| `packages/src/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentVoucherCopy.test.ts` | CV/DV lines copy the remaining balance with the RFP line reference |
| `packages/src/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentTotals.test.ts` | Screen preview equals the backend figures, including zero-rated V2; totals; labels and columns; reference rows; payee sync |

The frontend `*.test.ts` files use `node:test`, but the repository has no script to run them: plain Node can't resolve the `@gr8books/frontend` alias. On 25 November 2026 they were run by bundling with esbuild from `node_modules/.pnpm` and then `node --test`.

## Recommended scenarios — not executed

- Apply the migration, then add, edit and view a manual RFP with 12% VAT and Gross Up EWT. The screen totals must equal the saved and reloaded totals.
- Hide and rename an item column and a totals row, then reload. The settings must persist.
- Copy from a PO. Check the Reference Information row (amount and link) and that the supplier cell is locked.
- Open the preview and the PDF; their totals must agree.
- Open a PCV form and check its lines and totals (regression for the shared helpers).
