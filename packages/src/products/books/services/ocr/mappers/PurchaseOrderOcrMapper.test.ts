import assert from "node:assert/strict";
import test from "node:test";
import { applyPurchaseOrderOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/PurchaseOrderOcrMapper";
import { createPurchaseOrderFormValues } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { TRANSACTION_ATTACHMENT_PURPOSE, TRANSACTION_ATTACHMENT_STATUS, type TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { OcrExtractionResultDto } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrResultTypes";

const TEST_ATTACHMENT_PURPOSE_OCR = TRANSACTION_ATTACHMENT_PURPOSE.OCR;
const TEST_ATTACHMENT_STATUS_SCANNED = TRANSACTION_ATTACHMENT_STATUS.SCANNED;
const TEST_DOC_PO_1 = "doc-po-1";
const TEST_DOC_1 = "doc-1";
const TEST_DOC_2 = "doc-2";

const mockVendor = {
  id: "vendor-456",
  partyCodeNo: "VEND-001",
  partyName: "Global Tech Supplies Inc.",
  tradeName: "Global Tech",
  classification: "Non-Individual",
  partyTypes: ["Vendor"],
  tin: "987-654-321-000",
  status: "Active",
  purchaseType: ["Goods"],
  termId: "term-30",
  termName: "Net 30",
  addresses: [
    {
      id: "addr-vendor",
      addressName: "Warehouse",
      addressLine1: "456 Enterprise Blvd",
      addressLine2: "",
      barangay: "",
      barangayCode: "",
      cityMunicipality: "Pasig City",
      cityMunicipalityCode: "",
      province: "Metro Manila",
      region: "",
      postalCode: "",
      isDefault: true,
      isBilling: true,
      isDelivery: true,
    },
  ],
} as unknown as PartyInformationRecord;

const sampleSinglePoOcrResult = {
  moduleCode: "PO",
  moduleName: "Purchase Order",
  overallConfidence: 96,
  reviewRequired: false,
  status: "SUCCESS",
  fields: {
    supplierName: {
      value: "Global Tech Supplies Inc.",
      confidence: 98,
      ruleThreshold: 90,
      autoFillEligible: true,
    },
    tin: {
      value: "987654321000",
      confidence: 97,
      ruleThreshold: 90,
      autoFillEligible: true,
    },
    documentDate: {
      value: "2026-09-22",
      confidence: 95,
      ruleThreshold: 85,
      autoFillEligible: true,
    },
    deliveryDate: {
      value: "2026-10-05",
      confidence: 91,
      ruleThreshold: 85,
      autoFillEligible: true,
    },
    remarks: {
      value: "Urgent procurement of IT hardware per quotation #QT-2026-88",
      confidence: 89,
      ruleThreshold: 75,
      autoFillEligible: true,
    },
    totalAmount: {
      value: 50000,
      confidence: 98,
      ruleThreshold: 95,
      autoFillEligible: true,
    },
  },
  lineItems: [
    {
      lineNumber: 1,
      confidence: 95,
      itemDescription: "Wireless Mechanical Keyboard",
      quantity: 10,
      unitPrice: 2000,
      totalAmount: 20000,
    },
    {
      lineNumber: 2,
      confidence: 94,
      itemDescription: "27-inch 4K Monitor",
      quantity: 2,
      unitPrice: 15000,
      totalAmount: 30000,
    },
  ],
} as unknown as OcrExtractionResultDto;

test("single OCR document with matched party maps PO header, items and runs calculations", () => {
  const initial = createPurchaseOrderFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_PO_1,
      name: "quotation.pdf",
      size: 4096,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSinglePoOcrResult,
    },
  ];

  const result = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);

  assert.equal(result.partyId, "vendor-456");
  assert.equal(result.vceCode, "VEND-001");
  assert.equal(result.vceName, "Global Tech Supplies Inc.");
  assert.equal(result.documentDate, "2026-09-22");
  assert.equal(result.deliveryDate, "2026-10-05");
  assert.equal(result.termsOfPayment, "Net 30");
  assert.equal(result.remarks, "Urgent procurement of IT hardware per quotation #QT-2026-88");

  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].itemName, "Wireless Mechanical Keyboard");
  assert.equal(result.items[0].quantity, 10);
  assert.equal(result.items[0].cost, 2000);
  // Master data safety: never set itemId or itemCode to arbitrary OCR text
  assert.equal(result.items[0].itemId, "");
  assert.equal(result.items[0].itemCode, "");
  assert.equal(result.items[0].sourceDocumentId, TEST_DOC_PO_1);
  assert.equal(result.items[0].isOcrGenerated, true);
  assert.equal(result.items[0].uom, "");
  // Calculation verification: VAT Inclusive calculations run
  assert.ok(result.items[0].vatAmount > 0);

  assert.equal(result.items[1].itemName, "27-inch 4K Monitor");
  assert.equal(result.items[1].quantity, 2);
  assert.equal(result.items[1].cost, 15000);
  assert.equal(result.items[1].uom, "");
});

test("master-data safety in PO: unmatched party leaves partyId and vceCode blank", () => {
  const initial = createPurchaseOrderFormValues();
  const ocrResultUnmatched = {
    ...sampleSinglePoOcrResult,
    fields: {
      ...sampleSinglePoOcrResult.fields,
      supplierName: {
        value: "Unregistered Hardware Trader",
        confidence: 95,
        ruleThreshold: 90,
        autoFillEligible: true,
      },
      tin: {
        value: "111-222-333-000",
        confidence: 95,
        ruleThreshold: 90,
        autoFillEligible: true,
      },
    },
  } as unknown as OcrExtractionResultDto;

  const attachments: TransactionAttachment[] = [
    {
      id: "doc-po-unknown",
      name: "quote.pdf",
      size: 1024,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: ocrResultUnmatched,
    },
  ];

  const result = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);

  assert.equal(result.vceName, "Unregistered Hardware Trader");
  assert.equal(result.partyId, ""); // Safe: no fake ID
  assert.equal(result.vceCode, ""); // Safe: no fake code
});

test("PO does not overwrite manually entered header values", () => {
  const initial = createPurchaseOrderFormValues();
  initial.vceCode = "PRE-SELECTED-VCE";
  initial.vceName = "Pre-selected Vendor Name";
  initial.remarks = "Manual purchase notes";

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_PO_1,
      name: "quotation.pdf",
      size: 4096,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSinglePoOcrResult,
    },
  ];

  const result = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);

  assert.equal(result.vceCode, "PRE-SELECTED-VCE");
  assert.equal(result.vceName, "Pre-selected Vendor Name");
  assert.equal(result.remarks, "Manual purchase notes");
});

test("PO low confidence fields (autoFillEligible === false) do not auto-fill", () => {
  const initial = createPurchaseOrderFormValues();
  const lowConfidenceResult = {
    ...sampleSinglePoOcrResult,
    fields: {
      ...sampleSinglePoOcrResult.fields,
      remarks: {
        value: "Low confidence remarks",
        confidence: 55,
        ruleThreshold: 75,
        autoFillEligible: false,
      },
    },
  } as unknown as OcrExtractionResultDto;

  const attachments: TransactionAttachment[] = [
    {
      id: "doc-low",
      name: "photo.jpg",
      size: 600,
      type: "image/jpeg",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TRANSACTION_ATTACHMENT_STATUS.NEEDS_REVIEW,
      ocrResult: lowConfidenceResult,
    },
  ];

  const result = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);

  assert.equal(result.remarks, "");
});

test("PO Multiple OCR Documents Rule: header untouched, rows appended per document", () => {
  const initial = createPurchaseOrderFormValues();
  initial.remarks = "Manual existing remarks";

  const doc1Result = {
    ...sampleSinglePoOcrResult,
    lineItems: [{ lineNumber: 1, confidence: 95, itemDescription: "PO Item 1 from Doc 1", quantity: 5, unitPrice: 100, totalAmount: 500 }],
  } as unknown as OcrExtractionResultDto;

  const doc2Result = {
    ...sampleSinglePoOcrResult,
    fields: {
      supplierName: { value: "Second Supplier", confidence: 90, ruleThreshold: 85, autoFillEligible: true },
      totalAmount: { value: 1200, confidence: 95, ruleThreshold: 90, autoFillEligible: true },
    },
    lineItems: [{ lineNumber: 1, confidence: 90, itemDescription: "PO Item 2 from Doc 2", quantity: 4, unitPrice: 300, totalAmount: 1200 }],
  } as unknown as OcrExtractionResultDto;

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "quote1.pdf",
      size: 1000,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: doc1Result,
    },
    {
      id: TEST_DOC_2,
      name: "quote2.pdf",
      size: 2000,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: doc2Result,
    },
  ];

  const result = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);

  // Header untouched
  assert.equal(result.vceName, "");
  assert.equal(result.vceCode, "");
  assert.equal(result.remarks, "Manual existing remarks");

  // Detail rows from both documents
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].itemName, "PO Item 1 from Doc 1");
  assert.equal(result.items[0].sourceDocumentId, TEST_DOC_1);
  assert.equal(result.items[1].itemName, "PO Item 2 from Doc 2");
  assert.equal(result.items[1].sourceDocumentId, TEST_DOC_2);
});

test("PO Supporting Documents are ignored and excluded from OCR doc count", () => {
  const initial = createPurchaseOrderFormValues();

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "quote.pdf",
      size: 1024,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSinglePoOcrResult,
    },
    {
      id: "doc-supporting-1",
      name: "specs.pdf",
      size: 2048,
      type: "application/pdf",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
  ];

  // 1 OCR + 1 Supporting -> Single OCR document rule
  const result = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);

  assert.equal(result.vceName, "Global Tech Supplies Inc.");
  assert.equal(result.items.length, 2);
});

test("PO removes only rows associated with deleted OCR doc and preserves manual rows", () => {
  const initial = createPurchaseOrderFormValues();
  initial.items = [
    {
      ...initial.items[0],
      id: "manual-po-row-1",
      itemId: "ITEM-777",
      itemCode: "ITM-777",
      itemName: "Manually created PO item",
      quantity: 3,
      cost: 500,
      isOcrGenerated: false,
    },
  ];

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "quote.pdf",
      size: 1024,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSinglePoOcrResult,
    },
  ];

  const intermediate = applyPurchaseOrderOcr(initial, attachments, [mockVendor]);
  assert.equal(intermediate.items.length, 3); // 1 manual + 2 OCR

  // Remove doc-1
  const afterRemoval = applyPurchaseOrderOcr(intermediate, [], [mockVendor]);

  assert.equal(afterRemoval.items.length, 1);
  assert.equal(afterRemoval.items[0].id, "manual-po-row-1");
  assert.equal(afterRemoval.items[0].itemName, "Manually created PO item");
});
