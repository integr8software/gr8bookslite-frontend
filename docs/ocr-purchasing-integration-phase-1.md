# Gr8Books Neo — OCR Transaction Integration (Phase 1: PR & PO)

Last Updated: 2026-09-22  
Target Environment: Gr8Books Neo Frontend (`gr8bookslite-frontend`) & Backend (`gr8bookslite-backend`)  
Status: **Phase 1 Implemented & Verified (PR & PO)**

---

## 1. Overview & Architecture

Gr8Books Neo OCR Transaction Integration Phase 1 introduces automated receipt/quote/document scanning and field-mapping capabilities to **Purchase Request (PR)** and **Purchase Order (PO)** without modifying any existing central OCR backend infrastructure or touching any subsequent purchasing/accounting modules (e.g., Canvass, Accounts Payable Voucher, Cash Disbursements, Cash Receipts, General Journal, Sales).

### 1.1 Architecture Flow

```
Uploaded Document (PDF / Image)
    ↓
Image Preprocessor Service (Auto-orient, grayscale, contrast normalization, sharpen)
    ↓
AWS Textract AnalyzeExpense API
    ↓
Central OCR Normalizer (PR & PO summary field resolvers)
    ↓
OCR Result Validator (Tax, arithmetic consistency, date sanity)
    ↓
OCR Policy Evaluator / OCR Maintenance (Company-scoped thresholds, autoFillEligible flags)
    ↓
Normalized OCR Result (Returned to Frontend)
    ↓
OcrReviewDialog (Visual side-by-side inspection, confidence badges, field editability)
    ↓
Module-Specific OCR Mapper (PurchaseRequestOcrMapper / PurchaseOrderOcrMapper)
    ↓
Form State Updates & Financial Recalculation (Vat, EWT, Gross/Net)
```

---

## 2. Core Business Rules & Guarantees

### 2.1 Master-Data Safety Guarantee
- **Zero Raw String Pollution**: Never maps arbitrary unvalidated strings from OCR into master-data foreign key ID fields (`partyId`, `itemId`, `uomId`, `responsibilityCenterId`, etc.).
- **TIN & Name Matching**: The mapper attempts to look up existing active Vendor parties by clean normalized Tax Identification Number (TIN) or fuzzy name match.
- **Unmatched Fallback**: If no party matches in the system's master data, `partyId` and `vceCode` remain blank. For PR, `vceName` is set to the raw vendor name for human inspection. For PO, `partyId` and `vceCode` are left empty so that human accountants can safely select or create the vendor through existing master-data dialogs.

### 2.2 Single OCR Document Rule
When exactly **1 OCR Document** is processed:
1. **Header Mapping**: Eligible header fields (`autoFillEligible === true` per company OCR policy) are mapped to form header inputs.
2. **Existing User Protection**: Fields that already contain user-entered or pre-existing values are **never overwritten**.
3. **Detail Rows**: The document's line items are mapped to transaction detail rows.

### 2.3 Multiple OCR Documents Rule
When **2 or more OCR Documents** are processed simultaneously:
1. **Header Untouched**: The transaction header is kept completely intact to prevent conflicting header fields (e.g., different vendors, dates, or terms) across multiple receipts.
2. **Detail Appending**: Each OCR document appends its own line items as detail rows.

### 2.4 Supporting Documents Rule
- Documents marked with category/type "Supporting Document" or without OCR results are **excluded from the OCR document count**.
- Supporting documents never trigger Textract, never alter header fields, and never generate detail line items.

### 2.5 Source Traceability & Selective Removal
- Every OCR-generated item row is tagged with:
  - `sourceDocumentId`: ID of the source attachment
  - `sourceDocumentName`: Filename of the source document
  - `isOcrGenerated`: `true`
- When an attachment is removed from the file attachments tab, **only** the unsaved OCR-generated line items associated with that specific document ID are removed. Manually entered lines and lines from other documents are strictly preserved.

### 2.6 Financial Engine Integration
- OCR only inputs raw numerical quantities and unit costs into form entries.
- All derived financial computations (VAT inclusive/exclusive, EWT, Gross Amount, Net Amount, payment schedules) are executed through the module's native calculation engine (`recalculatePurchaseOrderItem`, `getPurchaseOrderTotals`).

---

## 3. PR & PO Field Mappings

### 3.1 Purchase Request (PR)
| OCR Field | Form Target | Behavior |
| :--- | :--- | :--- |
| `prDate` / `invoiceDate` | `prDate` | Single doc only; protected if already set |
| `supplierName` / `vendorName` | `vceName` (and `vceCode` if matched) | Single doc only; matches active Vendor by TIN/Name |
| `remarks` / `memo` | `remarks` | Single doc only; protected if already set |
| Line item `itemDescription` | Detail `description` | Mapped per line item |
| Line item `quantity` | Detail `quantity` | Parsed numeric (> 0, defaults to 1) |
| Line item `unitPrice` | Detail `cost` | Parsed numeric (>= 0) |
| Line item `uom` | Detail `uom` | Defaults to "PC" if unspecified |

### 3.2 Purchase Order (PO)
| OCR Field | Form Target | Behavior |
| :--- | :--- | :--- |
| `documentDate` / `invoiceDate` | `documentDate` | Single doc only; protected if already set |
| `deliveryDate` | `deliveryDate` | Single doc only; protected if already set |
| `supplierName` / `vendorName` | `partyId`, `vceCode`, `vceName`, `address` | Single doc only; matches active Vendor; sets terms & tax |
| `remarks` / `memo` | `remarks` | Single doc only; protected if already set |
| Line item `itemDescription` | Detail `itemName` | Mapped per line item |
| Line item `quantity` | Detail `quantity` & `prQuantity` | Parsed numeric (> 0, defaults to 1) |
| Line item `unitPrice` | Detail `cost` | Parsed numeric (>= 0) |
| Line item `uom` | Detail `uom` | Defaults to "PC" if unspecified |
| Line item calculations | `vatable`, `vatAmount`, `grossAmount`, `netAmount` | Executed via `recalculatePurchaseOrderItem` |

---

## 4. Summary of Changed Files

### Backend (`gr8bookslite-backend`)
1. `src/modules/system-administration/ocr-maintenance/defaults/ocr-maintenance.defaults.ts`: Added default configuration records for modules `PR` and `PO`.
2. `src/modules/ocr/normalizers/ocr.normalizer.ts`: Added field resolvers for `PR` (`prDate`, `supplierName`, `tin`, `totalAmount`, `remarks`) and `PO` (`documentDate`, `deliveryDate`, `supplierName`, `tin`, `subtotal`, `vatAmount`, `discountAmount`, `totalAmount`, `remarks`).
3. `src/modules/system-administration/ocr-maintenance/ocr-maintenance.service.ts`: Updated `findConfigByModuleCode` to self-seed new default module configs on-demand for existing companies.

### Frontend (`gr8bookslite-frontend`)
1. `app/src/products/accounting/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants.ts`: Registered `PR` in `SupportedOcrModules`.
2. `app/src/products/accounting/types/purchasing/purchase-request/PurchaseRequestTypes.ts`: Added `attachments?: TransactionAttachment[]` to `PurchaseRequestRecord`, and traceability metadata (`sourceDocumentId`, `sourceDocumentName`, `isOcrGenerated`) to `PurchaseRequestItem`.
3. `app/src/products/accounting/types/purchasing/purchase-order/PurchaseOrderTypes.ts`: Added `attachments?: TransactionAttachment[]` to `PurchaseOrderRecord`, and traceability metadata to `PurchaseOrderItem`.
4. `app/src/products/accounting/data/purchasing/purchase-request/PurchaseRequestData.ts`: Added `attachments: []` default to `createPurchaseRequestFormValues` and `normalizePurchaseRequestRecordDefaults`.
5. `app/src/products/accounting/data/purchasing/purchase-order/PurchaseOrderData.ts`: Added `attachments: []` default to `createPurchaseOrderFormValues` and `normalizePurchaseOrderRecordDefaults`.
6. `app/src/products/accounting/services/ocr/mappers/PurchaseRequestOcrMapper.ts`: Implemented single/multi doc mapping logic, party matching, manual protection, and removal cleanup for PR.
7. `app/src/products/accounting/services/ocr/mappers/PurchaseRequestOcrMapper.test.ts`: 7 unit tests covering all business requirements.
8. `app/src/products/accounting/services/ocr/mappers/PurchaseOrderOcrMapper.ts`: Implemented single/multi doc mapping logic, financial recalculation, party matching, and removal cleanup for PO.
9. `app/src/products/accounting/services/ocr/mappers/PurchaseOrderOcrMapper.test.ts`: 7 unit tests covering all business requirements.
10. `app/src/products/accounting/ui/purchasing/purchase-request/action/PurchaseRequestFileAttachmentFields.tsx`: Reusable file attachments wrapper component for PR.
11. `app/src/products/accounting/ui/purchasing/purchase-order/action/PurchaseOrderFileAttachmentFields.tsx`: Reusable file attachments wrapper component for PO.
12. `app/src/products/accounting/hooks/purchasing/purchase-request/usePurchaseRequestFormPage.ts`: Added `activeTab`, `setActiveTab`, and `applyOcrValues`.
13. `app/src/products/accounting/hooks/purchasing/purchase-order/usePurchaseOrderFormPage.ts`: Added `activeTab`, `setActiveTab`, and `applyOcrValues`.
14. `app/src/products/accounting/ui/purchasing/purchase-request/form/PurchaseRequestPage.tsx`: Wired `ModuleTabs` and `PurchaseRequestFileAttachmentFields`.
15. `app/src/products/accounting/ui/purchasing/purchase-order/form/PurchaseOrderPage.tsx`: Wired `ModuleTabs` and `PurchaseOrderFileAttachmentFields`.

---

## 5. Verification Results
- **Backend Jest Unit Tests**: 64/64 tests passed across OCR modules (`npm run test -- src/modules/ocr src/modules/system-administration/ocr-maintenance`).
- **Backend TypeScript Compilation**: 0 errors (`npm run typecheck`).
- **Frontend Mapper Unit Tests**: 14/14 tests passed (7 for PR, 7 for PO).
- **Frontend TypeScript Compilation**: 0 errors (`tsc --noEmit`).
