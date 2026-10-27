import assert from "node:assert/strict";
import test from "node:test";
import { applyPurchaseRequestOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/PurchaseRequestOcrMapper";
import { createPurchaseRequestFormValues } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { TRANSACTION_ATTACHMENT_PURPOSE, TRANSACTION_ATTACHMENT_STATUS, type TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { OcrExtractionResultDto } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrResultTypes";

const TEST_ATTACHMENT_PURPOSE_OCR = TRANSACTION_ATTACHMENT_PURPOSE.OCR;
const TEST_ATTACHMENT_STATUS_SCANNED = TRANSACTION_ATTACHMENT_STATUS.SCANNED;
const TEST_DOC_1 = "doc-1";
const TEST_DOC_2 = "doc-2";

const mockParty = {
  id: "party-123",
  partyCodeNo: "VCE-001",
  partyName: "Acme Industrial Supplies",
  tradeName: "Acme Supplies",
  classification: "Non-Individual",
  partyTypes: ["Vendor"],
  tin: "123-456-789-000",
  status: "Active",
  purchaseType: ["Goods"],
  defaultResponsibilityCenterId: "rc-101",
  defaultResponsibilityCenterName: "Purchasing Department",
  addresses: [
    {
      id: "addr-1",
      addressName: "Main Office",
      addressLine1: "123 Commercial Ave",
      addressLine2: "",
      barangay: "",
      barangayCode: "",
      cityMunicipality: "Mandaluyong",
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

const sampleSingleOcrResult = {
  moduleCode: "PR",
  moduleName: "Purchase Request",
  overallConfidence: 94,
  reviewRequired: false,
  status: "SUCCESS",
  fields: {
    supplierName: {
      value: "Acme Industrial Supplies",
      confidence: 95,
      ruleThreshold: 85,
      autoFillEligible: true,
    },
    tin: {
      value: "123456789000",
      confidence: 98,
      ruleThreshold: 90,
      autoFillEligible: true,
    },
    prDate: {
      value: "2026-09-25",
      confidence: 92,
      ruleThreshold: 85,
      autoFillEligible: true,
    },
    remarks: {
      value: "Requisition for quarterly office replenishment",
      confidence: 88,
      ruleThreshold: 75,
      autoFillEligible: true,
    },
    totalAmount: {
      value: 15000,
      confidence: 96,
      ruleThreshold: 90,
      autoFillEligible: true,
    },
  },
  lineItems: [
    {
      lineNumber: 1,
      confidence: 95,
      itemDescription: "Heavy Duty Stapler",
      quantity: 5,
      unitPrice: 500,
      totalAmount: 2500,
    },
    {
      lineNumber: 2,
      confidence: 93,
      itemDescription: "Copy Paper A4 (Box)",
      quantity: 10,
      unitPrice: 1250,
      totalAmount: 12500,
    },
  ],
} as unknown as OcrExtractionResultDto;

test("single OCR document with matched party maps header and detail rows", () => {
  const initial = createPurchaseRequestFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "requisition.pdf",
      size: 1024,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSingleOcrResult,
    },
  ];

  const result = applyPurchaseRequestOcr(initial, attachments, [mockParty]);

  assert.equal(result.vceCode, "VCE-001");
  assert.equal(result.vceName, "Acme Industrial Supplies");
  assert.equal(result.prDate, "2026-09-25");
  assert.equal(result.remarks, "Requisition for quarterly office replenishment");
  assert.equal(result.responsibilityCenterId, "rc-101");

  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].description, "Heavy Duty Stapler");
  assert.equal(result.items[0].quantity, 5);
  assert.equal(result.items[0].cost, 500);
  assert.equal(result.items[0].itemId, "");
  assert.equal(result.items[0].itemCode, "");
  assert.equal(result.items[0].sourceDocumentId, TEST_DOC_1);
  assert.equal(result.items[0].isOcrGenerated, true);
  assert.equal(result.items[0].uom, "");

  assert.equal(result.items[1].description, "Copy Paper A4 (Box)");
  assert.equal(result.items[1].quantity, 10);
  assert.equal(result.items[1].cost, 1250);
  assert.equal(result.items[1].uom, "");
});

test("master-data safety: unmatched party leaves vceCode blank without fake ID", () => {
  const initial = createPurchaseRequestFormValues();
  const ocrResultUnmatched = {
    ...sampleSingleOcrResult,
    fields: {
      ...sampleSingleOcrResult.fields,
      supplierName: {
        value: "Unknown Local Vendor",
        confidence: 95,
        ruleThreshold: 85,
        autoFillEligible: true,
      },
      tin: {
        value: "999-999-999-000",
        confidence: 95,
        ruleThreshold: 90,
        autoFillEligible: true,
      },
    },
  } as unknown as OcrExtractionResultDto;

  const attachments: TransactionAttachment[] = [
    {
      id: "doc-unknown",
      name: "invoice.pdf",
      size: 2048,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: ocrResultUnmatched,
    },
  ];

  const result = applyPurchaseRequestOcr(initial, attachments, [mockParty]);

  assert.equal(result.vceName, "Unknown Local Vendor");
  assert.equal(result.vceCode, "");
});

test("does not overwrite manually entered header values", () => {
  const initial = createPurchaseRequestFormValues();
  initial.vceCode = "MANUAL-001";
  initial.vceName = "User Pre-selected Supplier";
  initial.remarks = "Manual priority note";

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "receipt.png",
      size: 512,
      type: "image/png",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSingleOcrResult,
    },
  ];

  const result = applyPurchaseRequestOcr(initial, attachments, [mockParty]);

  assert.equal(result.vceCode, "MANUAL-001");
  assert.equal(result.vceName, "User Pre-selected Supplier");
  assert.equal(result.remarks, "Manual priority note");
});

test("low confidence fields (autoFillEligible === false) do not auto-fill", () => {
  const initial = createPurchaseRequestFormValues();
  const lowConfidenceResult = {
    ...sampleSingleOcrResult,
    fields: {
      ...sampleSingleOcrResult.fields,
      remarks: {
        value: "Low confidence notes",
        confidence: 60,
        ruleThreshold: 75,
        autoFillEligible: false,
      },
    },
  } as unknown as OcrExtractionResultDto;

  const attachments: TransactionAttachment[] = [
    {
      id: "doc-low",
      name: "faded.jpg",
      size: 500,
      type: "image/jpeg",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TRANSACTION_ATTACHMENT_STATUS.NEEDS_REVIEW,
      ocrResult: lowConfidenceResult,
    },
  ];

  const result = applyPurchaseRequestOcr(initial, attachments, [mockParty]);

  assert.equal(result.remarks, "");
});

test("Multiple OCR Documents Rule: header untouched, rows appended per document", () => {
  const initial = createPurchaseRequestFormValues();
  initial.remarks = "Initial header remarks";

  const doc1Result: OcrExtractionResultDto = {
    ...sampleSingleOcrResult,
    lineItems: [{ lineNumber: 1, confidence: 95, itemDescription: "Doc 1 Item A", quantity: 2, unitPrice: 100, totalAmount: 200 }],
  };

  const doc2Result = {
    ...sampleSingleOcrResult,
    fields: {
      supplierName: { value: "Second Supplier", confidence: 90, ruleThreshold: 85, autoFillEligible: true },
      totalAmount: { value: 750, confidence: 95, ruleThreshold: 90, autoFillEligible: true },
    },
    lineItems: [{ lineNumber: 1, confidence: 90, itemDescription: "Doc 2 Item B", quantity: 3, unitPrice: 250, totalAmount: 750 }],
  } as unknown as OcrExtractionResultDto;

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "invoice1.pdf",
      size: 1000,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: doc1Result,
    },
    {
      id: TEST_DOC_2,
      name: "invoice2.pdf",
      size: 2000,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: doc2Result,
    },
  ];

  const result = applyPurchaseRequestOcr(initial, attachments, [mockParty]);

  // Header untouched
  assert.equal(result.vceName, "");
  assert.equal(result.vceCode, "");
  assert.equal(result.remarks, "Initial header remarks");

  // Detail rows from both documents
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].description, "Doc 1 Item A");
  assert.equal(result.items[0].sourceDocumentId, TEST_DOC_1);
  assert.equal(result.items[1].description, "Doc 2 Item B");
  assert.equal(result.items[1].sourceDocumentId, TEST_DOC_2);
});

test("Supporting Documents are ignored and excluded from OCR doc count", () => {
  const initial = createPurchaseRequestFormValues();

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "requisition.pdf",
      size: 1024,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSingleOcrResult,
    },
    {
      id: "doc-supporting-1",
      name: "specifications.docx",
      size: 2048,
      type: "application/msword",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
    {
      id: "doc-supporting-2",
      name: "photo.jpg",
      size: 3000,
      type: "image/jpeg",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
  ];

  // Exactly 1 OCR + 2 Supporting -> Treated as SINGLE OCR DOCUMENT!
  const result = applyPurchaseRequestOcr(initial, attachments, [mockParty]);

  assert.equal(result.vceName, "Acme Industrial Supplies");
  assert.equal(result.items.length, 2);
});

test("removes only rows associated with deleted OCR doc and preserves manual rows", () => {
  const initial = createPurchaseRequestFormValues();
  initial.items = [
    {
      id: "manual-row-1",
      itemId: "ITEM-999",
      itemCode: "ITM-999",
      barcode: "",
      serviceMaintenanceId: "",
      description: "Manually entered custom item",
      uom: "BOX",
      quantity: 2,
      cost: 450,
      lotNo: "",
      expiryDate: "",
      responsibilityCenterId: "",
      responsibilityCenter: "",
      vatInclusive: false,
      isOcrGenerated: false,
    },
  ];

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_DOC_1,
      name: "requisition.pdf",
      size: 1024,
      type: "application/pdf",
      purpose: TEST_ATTACHMENT_PURPOSE_OCR,
      status: TEST_ATTACHMENT_STATUS_SCANNED,
      ocrResult: sampleSingleOcrResult,
    },
  ];

  const intermediate = applyPurchaseRequestOcr(initial, attachments, [mockParty]);
  assert.equal(intermediate.items.length, 3); // 1 manual + 2 OCR

  // Remove doc-1 from attachments
  const afterRemoval = applyPurchaseRequestOcr(intermediate, [], [mockParty]);

  // Only manual row remains
  assert.equal(afterRemoval.items.length, 1);
  assert.equal(afterRemoval.items[0].id, "manual-row-1");
  assert.equal(afterRemoval.items[0].description, "Manually entered custom item");
});
