import assert from "node:assert/strict";
import test from "node:test";
import { applyAccountsPayableVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/AccountsPayableVoucherOcrMapper";
import {
  createAccountsPayableVoucherExpenseLine,
  createAccountsPayableVoucherInitialFormValues,
  normalizeAccountsPayableVoucherFormValues,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import { formatAccountsPayableVoucherReportDate } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";
import type { AccountsPayableVoucherLookupParty } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import { TRANSACTION_ATTACHMENT_PURPOSE, TRANSACTION_ATTACHMENT_STATUS, type TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { OcrExtractionResultDto } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrResultTypes";

const TEST_INVOICE_NUM = "INV-2026-00456";
const TEST_FILE_APEX = "apex_invoice.pdf";
const TEST_FILE_INV2 = "inv_2.pdf";
const TEST_ATT_ID_1 = "att-1";
const TEST_ATT_ID_2 = "att-2";
const TEST_EXPECTED_ISO_DATE = "2026-09-17";
const TEST_PURPOSE_OCR = TRANSACTION_ATTACHMENT_PURPOSE.OCR;
const TEST_STATUS_SCANNED = TRANSACTION_ATTACHMENT_STATUS.SCANNED;

function createMockApvOcrResult(overrides: Partial<OcrExtractionResultDto> = {}): OcrExtractionResultDto {
  return {
    success: true,
    moduleCode: "APV",
    companyId: 1,
    documentType: "Supplier Invoice",
    overallConfidence: 97,
    reviewRequired: true,
    reviewPolicy: "Always Require Review",
    status: "SUCCESS",
    fields: {
      supplierName: {
        fieldKey: "supplierName",
        label: "Supplier Name",
        value: "Apex Office Supplies Corp.",
        confidence: 99,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 90,
        dataType: "text",
        required: true,
      },
      tin: {
        fieldKey: "tin",
        label: "Tax Identification Number (TIN)",
        value: "123-456-789-000",
        confidence: 96,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 95,
        dataType: "tin",
        required: true,
      },
      invoiceNumber: {
        fieldKey: "invoiceNumber",
        label: "Supplier Invoice Number",
        value: TEST_INVOICE_NUM,
        confidence: 98,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 95,
        dataType: "text",
        required: true,
      },
      invoiceDate: {
        fieldKey: "invoiceDate",
        label: "Invoice Date",
        value: "2026-09-10",
        confidence: 95,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 90,
        dataType: "date",
        required: true,
      },
      subtotal: {
        fieldKey: "subtotal",
        label: "Subtotal Amount",
        value: 10000,
        confidence: 97,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 95,
        dataType: "currency",
        required: true,
      },
      vatAmount: {
        fieldKey: "vatAmount",
        label: "VAT Amount",
        value: 1200,
        confidence: 98,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 98,
        dataType: "currency",
        required: true,
      },
      totalAmount: {
        fieldKey: "totalAmount",
        label: "Total Amount",
        value: 11200,
        confidence: 99,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 98,
        dataType: "currency",
        required: true,
      },
    },
    lineItems: [],
    metadata: {
      fileName: TEST_FILE_APEX,
      fileSizeBytes: 245000,
      mimeType: "application/pdf",
      extractedFieldCount: 7,
      lowConfidenceFieldCount: 0,
      missingRequiredFieldCount: 0,
    },
    warnings: ["Always Require Review policy applied"],
    ...overrides,
  };
}

const mockAddress = {
  id: "addr-1",
  addressName: "Main",
  addressLine1: "123 Business Hub",
  addressLine2: "",
  barangay: "",
  barangayCode: "",
  cityMunicipality: "Taguig City",
  cityMunicipalityCode: "",
  isBilling: true,
  isDefault: true,
  isDelivery: true,
  province: "",
  provinceCode: "",
  region: "",
  regionCode: "",
};

const mockParties: AccountsPayableVoucherLookupParty[] = [
  {
    id: "party-apex-1",
    partyCodeNo: "SUP-APEX",
    name: "Apex Office Supplies Corp.",
    classification: "NON_INDIVIDUAL",
    partyTypes: ["VENDOR"],
    tin: "123-456-789-000",
    address: mockAddress,
    contactPerson: "Jane Smith",
    contactNo: "+639171234567",
    addresses: [mockAddress],
    status: "Active",
    defaultPayableAccount: "",
    termId: "",
    termName: "",
    defaultPurchaseInputVatTaxSourceKey: "",
    defaultPurchaseEwtTaxSourceKey: "",
    defaultPurchaseFwtTaxSourceKey: "",
    defaultPurchaseWvatTaxSourceKey: "",
    email: "apex@example.com",
  },
];

test("Single OCR Document Rule: matches existing party, populates header and default expense line", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_APEX,
      purpose: TEST_PURPOSE_OCR,
      status: TRANSACTION_ATTACHMENT_STATUS.NEEDS_REVIEW,
      ocrResult: createMockApvOcrResult(),
    },
  ];

  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);

  // Matched party should populate master data IDs and address
  assert.equal(result.partyId, "party-apex-1");
  assert.equal(result.partyCode, "SUP-APEX");
  assert.equal(result.partyName, "Apex Office Supplies Corp.");
  assert.equal(result.address, "123 Business Hub, Taguig City");
  assert.equal(result.contactPerson, "Jane Smith");
  // Header transaction info
  assert.equal(result.referenceNo, TEST_INVOICE_NUM);
  assert.equal(result.documentDate, "2026-09-10");
  assert.equal(result.amount, 11200);
  // Single expense line populated
  assert.equal(result.expenseLines.length, 1);
  assert.equal(result.expenseLines[0].amount, 11200);
  assert.equal(result.expenseLines[0].netAmount, 10000);
  assert.equal(result.expenseLines[0].vatAmount, 1200);
});

test("Single OCR Document Rule with Line Items: maps extracted line items to expenseLines", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  initial.expenseLines = [
    createAccountsPayableVoucherExpenseLine(1, {
      id: "manual-expense-line",
      particulars: "Manually entered freight",
      amount: 125,
      netAmount: 125,
    }),
  ];
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_APEX,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        lineItems: [
          { lineNumber: 1, itemDescription: "Ergonomic Office Chair", totalAmount: 7000, confidence: 98 },
          { lineNumber: 2, itemDescription: "Standing Desk Riser", totalAmount: 4200, confidence: 97 },
        ],
      }),
    },
  ];

  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);

  assert.equal(result.expenseLines.length, 3);
  assert.equal(result.expenseLines[0].id, "manual-expense-line");
  assert.equal(result.expenseLines[0].particulars, "Manually entered freight");
  assert.equal(result.expenseLines[1].particulars, "Ergonomic Office Chair");
  assert.equal(result.expenseLines[1].amount, 7000);
  assert.equal(result.expenseLines[1].sourceDocumentId, TEST_ATT_ID_1);
  assert.equal(result.expenseLines[2].particulars, "Standing Desk Riser");
  assert.equal(result.expenseLines[2].amount, 4200);
});

test("Multiple OCR Documents Rule: leaves header intact and creates an expense line per document", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "inv_1.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        fields: {
          ...createMockApvOcrResult().fields,
          supplierName: { ...createMockApvOcrResult().fields.supplierName, value: "Supplier Alpha" },
          invoiceNumber: { ...createMockApvOcrResult().fields.invoiceNumber, value: "INV-001" },
          totalAmount: { ...createMockApvOcrResult().fields.totalAmount, value: 5000 },
          subtotal: { ...createMockApvOcrResult().fields.subtotal, value: 4464.29 },
          vatAmount: { ...createMockApvOcrResult().fields.vatAmount, value: 535.71 },
        },
      }),
    },
    {
      id: TEST_ATT_ID_2,
      name: TEST_FILE_INV2,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        fields: {
          ...createMockApvOcrResult().fields,
          supplierName: { ...createMockApvOcrResult().fields.supplierName, value: "Supplier Beta" },
          invoiceNumber: { ...createMockApvOcrResult().fields.invoiceNumber, value: "INV-002" },
          totalAmount: { ...createMockApvOcrResult().fields.totalAmount, value: 3000 },
          subtotal: { ...createMockApvOcrResult().fields.subtotal, value: 2678.57 },
          vatAmount: { ...createMockApvOcrResult().fields.vatAmount, value: 321.43 },
        },
      }),
    },
  ];

  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);

  // Header party remains untouched (empty in initial)
  assert.equal(result.partyName, "");
  assert.equal(result.referenceNo, "");
  // Expense lines generated for both documents
  assert.equal(result.expenseLines.length, 2);
  assert.ok(result.expenseLines[0].particulars.includes("Supplier Alpha"));
  assert.equal(result.expenseLines[0].referenceNo, "INV-001");
  assert.equal(result.expenseLines[0].amount, 5000);
  assert.ok(result.expenseLines[1].particulars.includes("Supplier Beta"));
  assert.equal(result.expenseLines[1].referenceNo, "INV-002");
  assert.equal(result.expenseLines[1].amount, 3000);
  // Total sum
  assert.equal(result.amount, 8000);
});

test("Multiple OCR Documents Rule with Line Items: includes extracted item descriptions in particulars", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "receipt_1.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        fields: {
          ...createMockApvOcrResult().fields,
          supplierName: { ...createMockApvOcrResult().fields.supplierName, value: "ZYX Mini Mart" },
          invoiceNumber: { ...createMockApvOcrResult().fields.invoiceNumber, value: "000000000002" },
          totalAmount: { ...createMockApvOcrResult().fields.totalAmount, value: 82.86 },
        },
        lineItems: [{ lineNumber: 1, itemDescription: "CASINO 70% TRICLOSAN 150ML", totalAmount: 116, confidence: 100 }],
      }),
    },
    {
      id: TEST_ATT_ID_2,
      name: "receipt_2.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        fields: {
          ...createMockApvOcrResult().fields,
          supplierName: { ...createMockApvOcrResult().fields.supplierName, value: "SMARTPETRO INC" },
          invoiceNumber: { ...createMockApvOcrResult().fields.invoiceNumber, value: "0002883018" },
          totalAmount: { ...createMockApvOcrResult().fields.totalAmount, value: 2300.45 },
        },
        lineItems: [{ lineNumber: 1, itemDescription: "Xtra Advance", totalAmount: 2300.45, confidence: 87 }],
      }),
    },
  ];

  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);

  assert.equal(result.expenseLines.length, 2);
  assert.ok(result.expenseLines[0].particulars.includes("CASINO 70% TRICLOSAN 150ML"));
  assert.ok(result.expenseLines[0].particulars.includes("ZYX Mini Mart"));
  assert.equal(result.expenseLines[0].amount, 82.86);

  assert.ok(result.expenseLines[1].particulars.includes("Xtra Advance"));
  assert.ok(result.expenseLines[1].particulars.includes("SMARTPETRO INC"));
  assert.equal(result.expenseLines[1].amount, 2300.45);
});

test("Multiple OCR Documents Rule when 1 document finishes first and 2nd document is still scanning", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  const attachmentsProgressive: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: "inv_1.pdf",
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        fields: {
          ...createMockApvOcrResult().fields,
          supplierName: { ...createMockApvOcrResult().fields.supplierName, value: "Supplier Alpha" },
          invoiceNumber: { ...createMockApvOcrResult().fields.invoiceNumber, value: "INV-001" },
          totalAmount: { ...createMockApvOcrResult().fields.totalAmount, value: 5000 },
        },
      }),
    },
    {
      id: TEST_ATT_ID_2,
      name: TEST_FILE_INV2,
      purpose: TEST_PURPOSE_OCR,
      status: "scanning",
    },
  ];

  // While att-2 is still scanning, multi-document rule must apply because 2 OCR docs are attached!
  const intermediateResult = applyAccountsPayableVoucherOcr(initial, attachmentsProgressive, mockParties);
  // Header remains untouched
  assert.equal(intermediateResult.partyName, "");
  assert.equal(intermediateResult.referenceNo, "");
  // Expense line for first scanned doc
  assert.equal(intermediateResult.expenseLines.length, 1);
  assert.equal(intermediateResult.expenseLines[0].amount, 5000);
  assert.equal(intermediateResult.amount, 5000);

  // Now att-2 completes scanning
  const completedAttachments: TransactionAttachment[] = [
    attachmentsProgressive[0],
    {
      id: TEST_ATT_ID_2,
      name: TEST_FILE_INV2,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult({
        fields: {
          ...createMockApvOcrResult().fields,
          supplierName: { ...createMockApvOcrResult().fields.supplierName, value: "Supplier Beta" },
          invoiceNumber: { ...createMockApvOcrResult().fields.invoiceNumber, value: "INV-002" },
          totalAmount: { ...createMockApvOcrResult().fields.totalAmount, value: 3000 },
        },
      }),
    },
  ];

  const finalResult = applyAccountsPayableVoucherOcr(intermediateResult, completedAttachments, mockParties);
  // Header remains untouched
  assert.equal(finalResult.partyName, "");
  assert.equal(finalResult.referenceNo, "");
  // Both documents inserted into expense lines!
  assert.equal(finalResult.expenseLines.length, 2);
  assert.equal(finalResult.expenseLines[0].amount, 5000);
  assert.equal(finalResult.expenseLines[1].amount, 3000);
  // Total sum equals both documents
  assert.equal(finalResult.amount, 8000);
});

test("Supporting documents do NOT count toward OCR document count in APV", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_APEX,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult(),
    },
    {
      id: TEST_ATT_ID_2,
      name: "delivery_receipt.pdf",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
    {
      id: "att-3",
      name: "purchase_order_copy.pdf",
      purpose: TRANSACTION_ATTACHMENT_PURPOSE.SUPPORTING,
    },
  ];

  // 1 OCR doc + 2 supporting docs MUST follow single OCR document rule
  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);

  assert.equal(result.partyName, "Apex Office Supplies Corp.");
  assert.equal(result.referenceNo, TEST_INVOICE_NUM);
  assert.equal(result.expenseLines.length, 1);
});

test("Overwrite Protection in APV: does NOT overwrite user-filled fields", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  initial.partyName = "User Chosen Supplier";
  initial.referenceNo = "USER-MANUAL-REF-999";
  initial.amount = 55000;

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_APEX,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: createMockApvOcrResult(),
    },
  ];

  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);

  assert.equal(result.partyName, "User Chosen Supplier");
  assert.equal(result.referenceNo, "USER-MANUAL-REF-999");
  assert.equal(result.amount, 55000);
});

test("Date normalization handles complex OCR date formats and produces ISO YYYY-MM-DD", () => {
  assert.equal(normalizeDateToIso("09/17/2026 (Thu) 10:39:15 AM"), TEST_EXPECTED_ISO_DATE);
  assert.equal(normalizeDateToIso("08/24/2026 18:49:39"), "2026-08-24");
  assert.equal(normalizeDateToIso(TEST_EXPECTED_ISO_DATE), TEST_EXPECTED_ISO_DATE);
  assert.equal(normalizeDateToIso("24/08/2026"), "2026-08-24");
  assert.equal(normalizeDateToIso("17-Sep-2026"), TEST_EXPECTED_ISO_DATE);
  assert.equal(normalizeDateToIso("September 17, 2026"), TEST_EXPECTED_ISO_DATE);
  assert.equal(normalizeDateToIso("invalid-date-string"), null);
});

test("Single OCR Document Rule normalizes invoiceDate and dueDate to ISO YYYY-MM-DD", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  const mockResult = createMockApvOcrResult({
    fields: {
      ...createMockApvOcrResult().fields,
      invoiceDate: {
        fieldKey: "invoiceDate",
        label: "Invoice Date",
        value: "09/17/2026 (Thu) 10:39:15 AM",
        confidence: 95,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 90,
        dataType: "date",
        required: true,
      },
      dueDate: {
        fieldKey: "dueDate",
        label: "Due Date",
        value: "10/17/2026",
        confidence: 95,
        meetsThreshold: true,
        autoFillEligible: true,
        ruleThreshold: 90,
        dataType: "date",
        required: true,
      },
    },
  });

  const attachments: TransactionAttachment[] = [
    {
      id: TEST_ATT_ID_1,
      name: TEST_FILE_APEX,
      purpose: TEST_PURPOSE_OCR,
      status: TEST_STATUS_SCANNED,
      ocrResult: mockResult,
    },
  ];

  const result = applyAccountsPayableVoucherOcr(initial, attachments, mockParties);
  assert.equal(result.documentDate, TEST_EXPECTED_ISO_DATE);
  assert.equal(result.dueDate, "2026-10-17");
});

test("formatAccountsPayableVoucherReportDate never throws RangeError on invalid or arbitrary date strings", () => {
  // Valid ISO
  assert.equal(formatAccountsPayableVoucherReportDate(TEST_EXPECTED_ISO_DATE), "09/17/2026");
  // Formatted date string with timestamp/day of week
  assert.equal(formatAccountsPayableVoucherReportDate("09/17/2026 (Thu) 10:39:15 AM"), "09/17/2026");
  // Empty
  assert.equal(formatAccountsPayableVoucherReportDate(""), "-");
  // Unparseable arbitrary string - must return trimmed string safely without throwing RangeError
  assert.equal(formatAccountsPayableVoucherReportDate("not a date"), "not a date");
});

test("normalizeAccountsPayableVoucherFormValues preserves expense line particulars", () => {
  const initial = createAccountsPayableVoucherInitialFormValues();
  initial.expenseLines = [
    createAccountsPayableVoucherExpenseLine(1, {
      expenseAccountCode: "EXP-01",
      expenseType: "Supplies",
      partyCode: "SUP-001",
      partyName: "Apex Office Supplies",
      particulars: "Monthly printer paper and ink cartridges",
      responsibilityCenter: "ADMIN",
      referenceNo: "REF-001",
      amount: 5000,
      netAmount: 5000,
      totalAmountDue: 5000,
    }),
  ];

  const normalized = normalizeAccountsPayableVoucherFormValues(initial);
  assert.equal(normalized.expenseLines[0].particulars, "Monthly printer paper and ink cartridges");
});
