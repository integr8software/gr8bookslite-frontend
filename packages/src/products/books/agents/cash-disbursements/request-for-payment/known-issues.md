# Request for Payment known issues

## K1 — VAT handling (fixed 25 November 2026)

The shared line calculation read the digit in a VAT code's name as its rate whenever the catalog rate was 0. Zero-rated purchase codes `V2` and `V6` were charged 2% and 6% VAT, and `V3` showed 3% until tax codes loaded. Only 12% VAT was treated as included in the amount.

Now rates come only from the Tax catalog, and VAT is included at any rate above zero, on the screen (`calculateDisbursementLineTaxFields`) and on the server (`calculateRequestForPaymentLineAmounts`). Both test files cover V2 at 0%, 5% and 12%.

**Suspected Bug, outside this module.** Cash Voucher, Disbursement Voucher and Revolving Fund still treat only 12% as VAT-included (`calculateAtcTreatmentAmounts(..., vatPercent === 12 ? vatPercent : 0, ...)` in their data files). Revolving Fund's own `getRevolvingFundVatPercent` (`packages/src/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData.ts`) also has the same code-digit fallback, so V2 and V6 get 2% and 6% VAT there too. These modules were not changed in this task.

## K7 — Balances need the 26 November 2026 migrations

**Current Implementation.** `20261126090000_payment_type_cash_classification` and `20261126090100_request_for_payment_payment_flow` add the CASH classification, the Cash Payment Type per company, the partial-payment flag and the CV/DV links. They were written but not run; the backend Prisma client was generated offline.

## K8 — Name-based "cash" checks outside RFP/CV/DV

**Documentation Mismatch.** Receipts (AR, OR, PR, CR) and Cash Sales Invoice still compare the payment type text with "cash". Out of scope by the user's choice (25 November 2026).

## K4 — The full API client is still out of sync

**Current Implementation.** Running `pnpm api:generate` also changes unrelated modules and breaks Warehouse Inventory Stock. Only the RFP interfaces were taken. The warehouse migration is still needed before a full regeneration.

## K5 — Dead PCV constants

**Documentation Mismatch.** `packages/src/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherDataEntryConstants.ts` is not imported anywhere. It holds an older column order and labels and reuses the detail-table storage key name without `-v4`. The live PCV config is `PettyCashVoucherDetailColumns` in `PettyCashVoucherConstants.ts`.

## K6 — Frontend tests have no runner

**Current Implementation.** See testing. The repository has no command for `*.test.ts` files.

## Verification limits

No migration, live API call, browser session or report render was run for this change. The dev app needs a login, so the reload check for column and totals settings was not run in a browser; it rests on code review of the save and load paths.

K2 (mock header Responsibility Center) and K3 (lines saved before the change) were removed on 25 November 2026: the header now uses backend lookups, and RFP has no saved data.
