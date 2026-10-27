import assert from "node:assert/strict";
import test from "node:test";
import { TRANSACTION_ATTACHMENT_PURPOSE, TRANSACTION_ATTACHMENT_STATUS } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  formatOcrPartyAddress,
  canApplyOcrDate,
  mergeOcrGeneratedRows,
  parseOcrNumber,
  resolveOcrDocuments,
  roundOcrMoney,
} from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { OcrExtractionResultDto } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrResultTypes";

const mockOcrResult: OcrExtractionResultDto = {
  success: true,
  moduleCode: "APV",
  companyId: 1,
  documentType: "Invoice",
  overallConfidence: 95,
  reviewRequired: false,
  reviewPolicy: "Standard Review",
  status: "SUCCESS",
  fields: {},
  lineItems: [],
  metadata: {
    fileName: "invoice.pdf",
    fileSizeBytes: 100,
    mimeType: "application/pdf",
    extractedFieldCount: 0,
    lowConfidenceFieldCount: 0,
    missingRequiredFieldCount: 0,
  },
  warnings: [],
};

test("resolves only OCR attachments and excludes supporting and unscanned files from the result set", () => {
  const attachments: TransactionAttachment[] = [
    { id: "ocr-1", name: "one.pdf", purpose: TRANSACTION_ATTACHMENT_PURPOSE.OCR, status: TRANSACTION_ATTACHMENT_STATUS.SCANNED, ocrResult: mockOcrResult },
    { id: "ocr-pending", name: "pending.pdf", purpose: TRANSACTION_ATTACHMENT_PURPOSE.OCR, status: TRANSACTION_ATTACHMENT_STATUS.PENDING },
    { id: "supporting", name: "support.pdf", purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING, status: TRANSACTION_ATTACHMENT_STATUS.SCANNED, ocrResult: mockOcrResult },
  ];

  const result = resolveOcrDocuments(attachments);
  assert.deepEqual(
    result.ocrDocuments.map(({ id }) => id),
    ["ocr-1", "ocr-pending"],
  );
  assert.deepEqual(
    result.scannedOcrDocuments.map(({ id }) => id),
    ["ocr-1"],
  );
});

test("parses finite OCR numbers and rounds monetary amounts as numbers", () => {
  assert.equal(parseOcrNumber("1,234.565"), 1234.565);
  assert.equal(parseOcrNumber("invalid"), 0);
  assert.equal(parseOcrNumber(Number.POSITIVE_INFINITY), 0);
  assert.equal(roundOcrMoney(10.235), 10.24);
  assert.equal(typeof roundOcrMoney(10.235), "number");
  assert.equal(canApplyOcrDate(undefined), true);
  assert.equal(canApplyOcrDate("2001-01-01"), false);
});

test("formats the default party address and omits empty components", () => {
  assert.equal(
    formatOcrPartyAddress({
      addresses: [
        { isDefault: false, addressLine1: "Old" },
        { isDefault: true, addressLine1: "  10 Main St ", cityMunicipality: "Quezon City", region: "NCR" },
      ],
    }),
    "10 Main St, Quezon City, NCR",
  );
});

test("replaces prior OCR rows while retaining manual detail rows", () => {
  const rows = mergeOcrGeneratedRows(
    [
      { id: "manual", isOcrGenerated: false },
      { id: "old-ocr", isOcrGenerated: true, sourceDocumentId: "doc-old" },
    ],
    [{ id: "new-ocr", isOcrGenerated: true, sourceDocumentId: "doc-new" }],
  );

  assert.deepEqual(
    rows.map(({ id }) => id),
    ["manual", "new-ocr"],
  );
});
