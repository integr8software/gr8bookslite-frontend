import assert from "node:assert/strict";
import test from "node:test";
import { applyAccountsPayableVoucherOcr } from "@/app/src/services/ocr/mappers/AccountsPayableVoucherOcrMapper";
import { createAccountsPayableVoucherInitialFormValues } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import type { AccountsPayableVoucherLookupParty } from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";
import type { OcrExtractionResultDto } from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrResultTypes";

const TEST_INVOICE_NUM = "INV-2026-00456";
const TEST_FILE_APEX = "apex_invoice.pdf";
const TEST_FILE_INV2 = "inv_2.pdf";
const TEST_ATT_ID_1 = "att-1";
const TEST_PURPOSE_OCR = "ocr";
const TEST_STATUS_SCANNED = "scanned";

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
      status: "needs_review",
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

  assert.equal(result.expenseLines.length, 2);
  assert.equal(result.expenseLines[0].particulars, "Ergonomic Office Chair");
  assert.equal(result.expenseLines[0].amount, 7000);
  assert.equal(result.expenseLines[1].particulars, "Standing Desk Riser");
  assert.equal(result.expenseLines[1].amount, 4200);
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
      id: "att-2",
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
        lineItems: [
          { lineNumber: 1, itemDescription: "CASINO 70% TRICLOSAN 150ML", totalAmount: 116, confidence: 100 },
        ],
      }),
    },
    {
      id: "att-2",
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
        lineItems: [
          { lineNumber: 1, itemDescription: "Xtra Advance", totalAmount: 2300.45, confidence: 87 },
        ],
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
      id: "att-2",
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
      id: "att-2",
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
      id: "att-2",
      name: "delivery_receipt.pdf",
      purpose: "supporting",
    },
    {
      id: "att-3",
      name: "purchase_order_copy.pdf",
      purpose: "supporting",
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
