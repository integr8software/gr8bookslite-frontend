import assert from "node:assert/strict";
import test from "node:test";
import { applyCashVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/CashVoucherOcrMapper";
import {
  createBlankCashVoucherLineEntry,
  createCashVoucherFormValues,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherData";
import { TRANSACTION_ATTACHMENT_PURPOSE, TRANSACTION_ATTACHMENT_STATUS, type TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { OcrExtractionResultDto } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrResultTypes";

const TEST_FILE_NBS = "nbs_receipt.pdf";
const TEST_FILE_RECEIPT_2 = "receipt_2.pdf";
const TEST_ATT_ID_1 = "att-1";
const TEST_PURPOSE_OCR = TRANSACTION_ATTACHMENT_PURPOSE.OCR;
const TEST_STATUS_SCANNED = TRANSACTION_ATTACHMENT_STATUS.SCANNED;

function createMockOcrResult(overrides: Partial<OcrExtractionResultDto> = {}): OcrExtractionResultDto {
  return {
    success: true,
    moduleCode: "CV",
    companyId: 1,
    documentType: "Receipt",
    overallConfidence: 96,
    reviewRequired: false,
    reviewPolicy: "Standard Review",
    status: "SUCCESS",
    fields: {
      merchantName: {
        fieldKey: "merchantName",
        label: "Merchant / Payee Name",
        value: "National Bookstore Inc.",
        confidence: 98,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 85,
        dataType: "text",
        required: true,
      },
      receiptNumber: {
        fieldKey: "receiptNumber",
        label: "Receipt / Reference Number",
        value: "OR-2026-9988",
        confidence: 95,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 85,
        dataType: "text",
        required: true,
      },
      receiptDate: {
        fieldKey: "receiptDate",
        label: "Receipt Date",
        value: "2026-09-12",
        confidence: 94,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 85,
        dataType: "date",
        required: true,
      },
      totalAmount: {
        fieldKey: "totalAmount",
        label: "Total Amount Paid",
        value: 1250.75,
        confidence: 99,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 95,
        dataType: "currency",
        required: true,
      },
      description: {
        fieldKey: "description",
        label: "Expense Description",
        value: "Office pens, binders, and paper clips",
        confidence: 88,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 75,
        dataType: "text",
        required: false,
      },
    },
    lineItems: [],
    metadata: {
      fileName: TEST_FILE_NBS,
      fileSizeBytes: 120000,
      mimeType: "application/pdf",
      extractedFieldCount: 5,
      lowConfidenceFieldCount: 0,
      missingRequiredFieldCount: 0,
    },
    warnings: [],
    ...overrides,
  };
}

test("Single OCR Document Rule: populates header fields and single entry row", () => {
  const initial = createCashVoucherFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_NBS,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult(),
    },
  ];

  const result = applyCashVoucherOcr(initial, attachments);

  assert.equal(result.partyName, "National Bookstore Inc.");
  assert.equal(result.voucherDate, "2026-09-12");
  assert.equal(result.amount, "1250.75");
  assert.equal(result.remarks, "Office pens, binders, and paper clips");
  assert.equal(result.lineEntries.length, 1);
  assert.equal(result.lineEntries[0].debit, 1250.75);
});

test("Single OCR Document Rule with Line Items: maps extracted items into line entries", () => {
  const initial = createCashVoucherFormValues();
  initial.lineEntries = [
    createBlankCashVoucherLineEntry({
      id: "manual-cv-line",
      particulars: "Manually entered bank fee",
      debit: 25,
    }),
  ];
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_NBS,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult({
        lineItems: [
          { lineNumber: 1, itemDescription: "Sign Pens 12pk", totalAmount: 450, confidence: 95 },
          { lineNumber: 2, itemDescription: "Ring Binders 3pk", totalAmount: 800.75, confidence: 96 },
        ],
      }),
    },
  ];

  const result = applyCashVoucherOcr(initial, attachments);

  assert.equal(result.lineEntries.length, 3);
  assert.equal(result.lineEntries[0].id, "manual-cv-line");
  assert.equal(result.lineEntries[0].particulars, "Manually entered bank fee");
  assert.equal(result.lineEntries[1].particulars, "Sign Pens 12pk");
  assert.equal(result.lineEntries[1].debit, 450);
  assert.equal(result.lineEntries[1].sourceDocumentId, TEST_ATT_ID_1);
  assert.equal(result.lineEntries[2].particulars, "Ring Binders 3pk");
  assert.equal(result.lineEntries[2].debit, 800.75);
});

test("Multiple OCR Documents Rule: leaves header intact and appends a line entry per document", () => {
  const initial = createCashVoucherFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "receipt_1.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult({
        fields: {
          ...createMockOcrResult().fields,
          merchantName: { ...createMockOcrResult().fields.merchantName, value: "Store A" },
          totalAmount: { ...createMockOcrResult().fields.totalAmount, value: 500 },
        },
      }),
    },
    {
      id: "att-2",
      name: TEST_FILE_RECEIPT_2,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult({
        fields: {
          ...createMockOcrResult().fields,
          merchantName: { ...createMockOcrResult().fields.merchantName, value: "Store B" },
          totalAmount: { ...createMockOcrResult().fields.totalAmount, value: 750 },
        },
      }),
    },
  ];

  const result = applyCashVoucherOcr(initial, attachments);

  // Header partyName should remain untouched (empty in initial)
  assert.equal(result.partyName, "");
  // Line entries should have 2 entries
  assert.equal(result.lineEntries.length, 2);
  assert.ok(result.lineEntries[0].particulars.includes("Store A"));
  assert.equal(result.lineEntries[0].debit, 500);
  assert.ok(result.lineEntries[1].particulars.includes("Store B"));
  assert.equal(result.lineEntries[1].debit, 750);
  // Header amount becomes sum (1250.00)
  assert.equal(result.amount, "1250.00");
});

test("Multiple OCR Documents Rule when 1 document finishes first and 2nd document is still scanning in CV", () => {
  const initial = createCashVoucherFormValues();
  const attachmentsProgressive: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "receipt_1.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult({
        fields: {
          ...createMockOcrResult().fields,
          merchantName: { ...createMockOcrResult().fields.merchantName, value: "Store A" },
          totalAmount: { ...createMockOcrResult().fields.totalAmount, value: 500 },
        },
      }),
    },
    {
      id: "att-2",
      name: TEST_FILE_RECEIPT_2,
      purpose: TEST_PURPOSE_OCR,
      status: "scanning",
    },
  ];

  // While att-2 is still scanning, multi-document rule must apply because 2 OCR docs are attached!
  const intermediateResult = applyCashVoucherOcr(initial, attachmentsProgressive);
  // Header partyName should remain untouched
  assert.equal(intermediateResult.partyName, "");
  // Line entries should have 1 entry for the completed doc
  assert.equal(intermediateResult.lineEntries.length, 1);
  assert.equal(intermediateResult.lineEntries[0].debit, 500);
  assert.equal(intermediateResult.amount, "500.00");

  // Now att-2 finishes scanning
  const completedAttachments: TransactionAttachment[] = [
    attachmentsProgressive[0],
    {
      id: "att-2",
      name: TEST_FILE_RECEIPT_2,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult({
        fields: {
          ...createMockOcrResult().fields,
          merchantName: { ...createMockOcrResult().fields.merchantName, value: "Store B" },
          totalAmount: { ...createMockOcrResult().fields.totalAmount, value: 750 },
        },
      }),
    },
  ];

  const finalResult = applyCashVoucherOcr(intermediateResult, completedAttachments);
  assert.equal(finalResult.partyName, "");
  // Both line entries generated
  assert.equal(finalResult.lineEntries.length, 2);
  assert.equal(finalResult.lineEntries[0].debit, 500);
  assert.equal(finalResult.lineEntries[1].debit, 750);
  // Header amount updated to sum of both
  assert.equal(finalResult.amount, "1250.00");
});

test("Supporting documents do NOT count toward OCR document rule", () => {
  const initial = createCashVoucherFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "ocr_receipt.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult(),
    },
    {
      id: "att-2",
      name: "supporting_evidence_1.pdf",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
    {
      id: "att-3",
      name: "supporting_evidence_2.pdf",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
  ];

  // 1 OCR doc + 2 supporting docs MUST follow single OCR document rule!
  const result = applyCashVoucherOcr(initial, attachments);

  assert.equal(result.partyName, "National Bookstore Inc.");
  assert.equal(result.lineEntries.length, 1);
});

test("Overwrite Protection: does NOT overwrite non-empty user entered fields", () => {
  const initial = createCashVoucherFormValues();
  initial.partyName = "User Pre-entered Vendor";
  initial.remarks = "User Pre-entered Purpose";
  initial.amount = "9999.00";

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "ocr_receipt.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockOcrResult(),
    },
  ];

  const result = applyCashVoucherOcr(initial, attachments);

  assert.equal(result.partyName, "User Pre-entered Vendor");
  assert.equal(result.remarks, "User Pre-entered Purpose");
  assert.equal(result.amount, "9999.00");
});
