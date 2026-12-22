# Payment voucher source links (CV/DV Copy From)

Verified decision (2026-11-26): Cash and Disbursement Voucher lines link the document they copy through one typed id. Generic text references are not used for linking.

## Contract

| Copy From | Line `source` key | Set from |
| --- | --- | --- |
| Accounts Payable Voucher | `accountsPayableVoucherId` | APV candidate `id` |
| Request for Payment | `requestForPaymentDetailId` | RFP candidate line `id` |
| Employee Advance (release) | `cashAdvanceId` | Cash Advance candidate `id` |
| Advances to Suppliers | `advancesToSupplierId` | ATS candidate `id` |
| Petty Cash Replenishment | `pettyCashReplenishmentId` | PCR candidate `id` |
| Revolving Fund Replenishment | `revolvingFundReplenishmentId` | RFR candidate `id` |
| Journal Voucher | `journalEntryDetailId` | JV candidate `journalEntryDetailId` |
| Cash Advance reimbursement | none (voucher `cashAdvanceReimbursementId`) | settlement candidate `id` |

- Shared helpers: `packages/src/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource.ts`.
- Lines keep the link in `source` (`CashVoucherLineEntry.source`, `DisbursementLineEntry.source`). The API client sends it as typed fields and reads it back.
- Form and record state hold `sourceModule`, a typed enum derived by the backend and never sent. Labels for screens and reports come from `getPaymentVoucherSourceModuleLabel`.
- `refId` is client display only and is not sent. On load it is the API's derived `sourceReferenceNo` (the linked document's number); on Copy From it is set from the candidate. The Ref ID column is read-only. Manual references go on the header (Voucher Ref No, Other/Invoice Ref No). Never parse it.
- Row locking and "already added" checks use `source` and the client-only `copiedFrom` marker. Reimbursement rows are marked `copiedFrom: "Cash Advance Reimbursement"`, restored on load from `cashAdvanceReimbursementId`. See `CashVoucherCopyFromData.ts` and `DisbursementVoucherCopyFromData.ts`.
- Backend contract: `gr8bookslite-backend` `docs/architecture/copy-from-workflow-contract.md` (section "Amount Balance").
- Fully used APVs stay in the CV/DV Copy From list as disabled rows (2026-12-21), so users can still find them.
- The CV and DV Reference Information rows link to the copied APV through the line's `accountsPayableVoucherId`.
- The DV save payload has no `referenceId`. The API rejects unknown fields, so a DV created from an APV failed to save while that field was sent.

## Tests

- `data/cash-disbursements/request-for-payment/RequestForPaymentVoucherCopy.test.ts` asserts that the RFP line id travels as `requestForPaymentDetailId` and that `refId` is display text. Backend CV/DV service specs assert that no line reference text is stored.
- Backend: `src/books/cash-disbursements/cash-voucher/payment-voucher-source.spec.ts` and `voucher-line-consumption.util.spec.ts`.
