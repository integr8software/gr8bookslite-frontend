import type { TransactionUploadCode } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";

export const disbursementVoucherTemplateHeaders = [
  "Party Code", "Party Name", "Project Name", "Payment Method", "Currency", "Exchange Rate", "Remarks",
  "DV No.", "DV Date", "Bank Account Code", "Bank Account No.", "Check No.", "Check Date",
  "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars",
] as const;

export const cashVoucherTemplateHeaders = [
  "Party Code", "Party Name", "Project Name", "Remarks", "CV No.", "CV Date", "Currency", "Exchange Rate",
  "Voucher Reference No", "Invoice Reference No", "Payment Due Date",
  "Line 1 Disbursement Type", "Line 1 Amount", "Line 1 Particulars",
] as const;

export type TransactionUploadProfile = {
  columns: readonly string[];
  required: readonly string[];
  note?: string;
};

const salesDocument = ["documentDate", "dueDate", "customerCode", "customerName", "currency", "exchangeRate", "netAmount", "vatAmount", "wvatAmount", "ewtAmount", "discountAmount", "grossAmount", "receivableAccountCode", "receivableAccountTitle", "details", "journalEntries"];
const receiptDocument = salesDocument;
const simpleCashDocument = ["documentDate", "partyCode", "partyName", "currency", "exchangeRate", "amount", "details"];
const salesForm = ["branchUnitId", "customerName", "quotationDate", "grossAmount", "formValues"];

const profile = (columns: readonly string[], required = columns, note?: string): TransactionUploadProfile => ({ columns, required, note });

// Columns use create-API field names. Array/object fields are JSON cells. These are
// the minimum general fields; target modules enforce conditional business rules.
export const TransactionUploadProfiles: Record<TransactionUploadCode, TransactionUploadProfile> = {
  JV: profile(["documentDate", "currencyCode", "exchangeRate", "lines", "remarks"], ["documentDate", "currencyCode", "exchangeRate", "lines"]),
  DM: profile(["documentDate", "partyCode", "partyName", "debitMemoType", "currencyCode", "exchangeRate", "lines", "remarks"], ["documentDate", "partyCode", "partyName", "debitMemoType", "currencyCode", "exchangeRate", "lines"]),
  CM: profile(["documentDate", "partyCode", "partyName", "creditMemoType", "currencyCode", "exchangeRate", "lines", "remarks"], ["documentDate", "partyCode", "partyName", "creditMemoType", "currencyCode", "exchangeRate", "lines"]),
  DV: profile(disbursementVoucherTemplateHeaders, ["DV Date", "Party Code", "Party Name", "Payment Method", "Line 1 Disbursement Type", "Line 1 Amount"], "Sections 1, 2, and 4. Party Name supplies Payee and Line 1 Party Name. Line N Amount is gross; tax and net payable are calculated."),
  CV: profile(cashVoucherTemplateHeaders, ["CV Date", "Party Code", "Party Name", "Line 1 Disbursement Type", "Line 1 Amount"], "Sections 1, 2, and 4. Party Name supplies Line 1 Party Name. Line N Amount is gross; tax and net payable are calculated."),
  CA: profile(["documentDate", "partyCode", "partyName", "amount", "paymentMethod", "particulars", "remarks"], ["documentDate", "partyCode", "amount"]),
  PCV: profile(simpleCashDocument, ["documentDate", "partyCode", "amount", "details"]),
  PCR: profile(simpleCashDocument, ["documentDate", "amount", "details"]),
  RF: profile(simpleCashDocument, ["documentDate", "amount", "details"]),
  RFR: profile(simpleCashDocument, ["documentDate", "amount", "details"]),
  RFP: profile(["documentDate", "dateNeeded", "partyCode", "partyName", "currencyCode", "exchangeRate", "details", "remarks"], ["documentDate", "dateNeeded", "details"]),
  ATS: profile(["documentDate", "partyCode", "partyName", "amount", "currencyCode", "details", "remarks"], ["documentDate", "amount"]),
  PRCS: profile(["fundType", "countDate", "countTime", "fundId", "denominations"], ["fundType", "countDate", "countTime", "fundId", "denominations"]),
  APV: profile(["documentDate", "partyCode", "partyName", "exchangeRate", "amount", "termId", "dueDate", "creditAccountCode", "creditAccountTitle", "payableType", "details", "journalEntries"], ["documentDate", "partyCode", "partyName", "exchangeRate", "amount", "termId", "dueDate", "creditAccountCode", "creditAccountTitle", "payableType", "details", "journalEntries"]),
  OR: profile(receiptDocument), CR: profile(receiptDocument), AR: profile(receiptDocument), PVR: profile(receiptDocument),
  BD: profile(["branchUnitId", "depositDate", "bankAccountId", "depositSlipNo", "remarks", "sources"], ["branchUnitId", "depositDate", "bankAccountId", "sources"]),
  SQ: profile(salesForm),
  SO: profile(["branchUnitId", "customerName", "orderDate", "grossAmount", "formValues"]),
  SI: profile(["branchUnitId", "customerName", "invoiceDate", "dueDate", "grossAmount", "status", "formValues"], ["branchUnitId", "customerName", "invoiceDate", "dueDate", "grossAmount", "formValues"]),
  B: profile(salesDocument), BS: profile(salesDocument), BI: profile(salesDocument), SVI: profile(salesDocument),
  DR: profile(["branchUnitId", "customerName", "documentDate", "deliveryDate", "totalQuantity", "formValues"], ["branchUnitId", "customerName", "documentDate", "deliveryDate", "totalQuantity", "formValues"]),
  PR: profile(["transNo", "prDate", "purchaseType", "items", "partyCode", "remarks"], ["transNo", "prDate", "purchaseType", "items"]),
  PO: profile(["transNo", "poDate", "purchaseType", "items", "partyCode", "currency", "remarks"], ["transNo", "poDate", "purchaseType", "items"]),
  PJ: profile(["journalDate", "partyCode", "lines", "invoiceNo", "invoiceDate", "remarks"], ["journalDate", "partyCode", "lines"]),
};
