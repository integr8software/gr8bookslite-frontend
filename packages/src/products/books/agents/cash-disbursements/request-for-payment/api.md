# Request for Payment API

Base path `/v1/cash-disbursements/request-for-payment`: list, `copy-from/candidates`, `:id`, `:id/approval-history`, `:id/audit-trail`, `:id/view`, create (`POST`), update (`PUT`/`PATCH`), `:id/status`, delete.

## Detail payload (`RequestForPaymentDetailDto`)

| Field | Purpose |
|---|---|
| `amount` | Entered amount |
| `particulars`, `date`, `remarks`, responsibility center fields | As before |
| `partyId` or `supplierCode`, `supplierName` | Line supplier/payee. If omitted, the line uses the header payee. Ignored on copied lines |
| `disbursementTypeId` or `disbursementType` | Disbursement Type (EXPENSE default account), resolved by ID or name |
| `vatTypeId` or `vatType` | Input VAT tax, resolved by ID or code |
| `atcTreatment`, `atcId` or `atcCode` | EWT treatment and EWT tax, resolved by ID or code |
| `purchaseOrderEntryId` or `accountsPayableVoucherDetailId` (request); plus `purchaseOrderId` / `accountsPayableVoucherId` (response) | Copy From identity: typed source line ids (2026-11-26). The form keeps a client view `sourceModule` / `sourceRecordId` / `sourceDetailId`, mapped in `RequestForPaymentService.ts`. |

**Current Implementation.** Requests are validated with `forbidNonWhitelisted`. Any client-sent `vatPercent`, `atcPercent`, `vatAmount`, `netOfVatAmount` or source snapshot is rejected, because rates come only from the Tax catalog (`gr8bookslite-backend/src/books/cash-disbursements/request-for-payment/dto/request-for-payment-detail.dto.spec.ts`). Any client-sent `atcAmount`, `grossAmount` or `totalAmount` is ignored.

## Response (`RequestForPaymentDetailResponseDto`)

The response returns the request fields plus the resolved `supplierCode`/`supplierName`, `disbursementType`, `accountCode`/`accountTitle`, `vatType`, `vatPercent`, `vatAmount`, `netOfVatAmount`, `atcCode`, `atcPercent`, `atcAmount`, `grossAmount` and `totalAmount`.

## Errors

- "Disbursement Type does not belong to this company."
- "Line N VAT was not found or is inactive." and the matching EWT message, from `resolveTaxId`.
- "Select a Disbursement Type on line N before submitting this Request for Payment."
- "Select an EWT Code on line N before submitting this Request for Payment." Raised when a line has an EWT treatment but no EWT code.

Both checks run whenever a request is submitted or its status changes to a submitted status.
- All existing Copy From errors (payee/currency mismatch, amount above the source) are unchanged.

## Generated client

**Current Implementation.** Only the two RFP detail interfaces in `packages/src/shared/generated/api/gR8BooksNeoAPI.schemas.ts` were regenerated. Unrelated generator output (warehouse stock, purchase journal and others) was reverted, because the full client is still out of sync with the backend (see known issues).
