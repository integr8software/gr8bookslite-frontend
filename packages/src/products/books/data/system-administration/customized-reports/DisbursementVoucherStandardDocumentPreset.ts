import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#10234d";
const ink = "#18233b";
const pale = "#e5f2fc";
const border = "#d5e0e9";
const endOffset = 630;

function field(id: string, label: string, x: number, y: number, width: number, height: number, options: Partial<CustomizeReportField> = {}): CustomizeReportField {
  return {
    id, label, binding: "", type: "text", x,
    y: options.atEndOfReport ? y + endOffset : y,
    width, height, fontSize: 10, align: "left", bold: false,
    color: ink, visible: true, ...options,
    ...(options.atEndOfReport ? { y: y + endOffset } : {}),
  };
}

function line(id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine {
  return {
    id, label: id, x, y: atEndOfReport ? y + endOffset : y,
    length, thickness: 1, orientation: vertical ? "vertical" : "horizontal",
    color: border, visible: true, atEndOfReport,
  };
}

const fields: CustomizeReportField[] = [
  field("dv-standard-logo", "Company Logo", 30, 20, 218, 72, { type: "image", binding: "logoImageUrl" }),
  field("dv-standard-company", "Company Name", 284, 20, 290, 25, { binding: "companyName", fontSize: 16, bold: true, color: navy }),
  field("dv-standard-address", "Company Address", 284, 47, 290, 34, { binding: "companyAddress", fontSize: 9, verticalAlign: "top" }),
  field("dv-standard-tin", "Company TIN", 284, 83, 290, 15, { binding: "companyTin", fontSize: 9 }),
  field("dv-standard-contact", "Company Contact", 284, 100, 290, 18, { binding: "companyContactLine", fontSize: 9 }),
  field("dv-standard-brand", "Company Tagline", 607, 27, 156, 67, { binding: "companyTagline", fontSize: 11, bold: true, color: navy, verticalAlign: "middle" }),
  field("dv-standard-title", "Document Title", 30, 146, 496, 48, { binding: "reportTitle", fontSize: 29, bold: true, color: navy }),
  field("dv-standard-subtitle", "Document Subtitle", 30, 199, 480, 27, { binding: "documentSubtitle", fontSize: 10 }),
  field("dv-standard-meta-bg", "Document Information Background", 540, 139, 224, 120, { value: "", backgroundColor: pale, zIndex: 0 }),
  field("dv-standard-no-label", "DV Number Label", 552, 153, 80, 20, { value: "DV No.", bold: true }),
  field("dv-standard-no", "DV Number", 636, 151, 119, 25, { binding: "documentNo", fontSize: 15, bold: true, color: navy }),
  field("dv-standard-date-label", "DV Date Label", 552, 182, 80, 20, { value: "DV Date", bold: true }),
  field("dv-standard-date", "DV Date", 636, 182, 119, 20, { binding: "documentDate" }),
  field("dv-standard-check-label", "Check/DM Number Label", 552, 210, 80, 20, { value: "Check/DM No.", fontSize: 9, bold: true }),
  field("dv-standard-check", "Check/DM Number", 636, 210, 119, 20, { binding: "checkDmNo" }),
  field("dv-standard-status-label", "Status Label", 552, 237, 80, 18, { value: "Status", bold: true }),
  field("dv-standard-status", "Status", 636, 233, 119, 23, { binding: "status", align: "center", bold: true, color: navy, backgroundColor: "#cde4f8" }),
  field("dv-standard-payee-heading", "Payee Section", 30, 279, 355, 27, { value: "PAYEE INFORMATION", backgroundColor: pale, bold: true, zIndex: 0 }),
  field("dv-standard-payment-heading", "Payment Section", 400, 279, 364, 27, { value: "PAYMENT INFORMATION", backgroundColor: pale, bold: true, zIndex: 0 }),
];

const payeeRows = [
  ["Payee", "partyName", 314, 28],
  ["Reference Module", "referenceModule", 346, 22],
  ["Reference No.", "refNo", 374, 22],
  ["Invoice No.", "invoiceReferenceNo", 402, 22],
] as const;
for (const [label, binding, y, height] of payeeRows) {
  fields.push(field(`dv-standard-${binding}-label`, `${label} Label`, 40, y, 119, 20, { value: label, bold: true }));
  fields.push(field(`dv-standard-${binding}`, label, 161, y, 214, height, { binding, verticalAlign: "top" }));
}

const paymentRows = [
  ["Payment Method", "paymentType", 314],
  ["Payment From", "paymentFrom", 341],
  ["Check/DM Date", "checkDmDate", 368],
  ["Currency / Rate", "currencyDetails", 395],
  ["Project / Center", "projectAndCostCenter", 422],
] as const;
for (const [label, binding, y] of paymentRows) {
  fields.push(field(`dv-standard-${binding}-label`, `${label} Label`, 411, y, 134, 20, { value: label, bold: true }));
  fields.push(field(`dv-standard-${binding}`, label, 548, y, 204, 23, { binding, verticalAlign: "top" }));
}

fields.push(
  field("dv-standard-entries-heading", "Accounting Entries Heading", 30, 459, 734, 27, { value: "ACCOUNTING ENTRIES", backgroundColor: pale, bold: true, zIndex: 0 }),
  field("dv-standard-total-label", "Total Label", 482, 0, 91, 24, { value: "TOTAL", bold: true, align: "right", atEndOfReport: true }),
  field("dv-standard-total-debit", "Total Debit", 577, 0, 86, 24, { binding: "totalDebit", bold: true, align: "right", atEndOfReport: true }),
  field("dv-standard-total-credit", "Total Credit", 669, 0, 86, 24, { binding: "totalCredit", bold: true, align: "right", atEndOfReport: true }),
  field("dv-standard-balance-bg", "Balance Background", 30, 33, 734, 32, { value: "", backgroundColor: "#e3f7ee", atEndOfReport: true, zIndex: 0 }),
  field("dv-standard-balance", "Balance Status", 43, 39, 210, 23, { binding: "balanceStatus", bold: true, color: "#087443", fontSize: 12, atEndOfReport: true }),
  field("dv-standard-variance", "Variance", 270, 40, 210, 22, { binding: "variance", color: "#087443", atEndOfReport: true }),
  field("dv-standard-words-label", "Amount in Words Label", 30, 75, 250, 20, { value: "Amount in Words:", bold: true, atEndOfReport: true }),
  field("dv-standard-words", "Amount in Words", 30, 98, 734, 35, { binding: "amountInWords", verticalAlign: "top", atEndOfReport: true }),
  field("dv-standard-prepared-label", "Prepared by Label", 41, 149, 165, 20, { value: "Prepared by", bold: true, atEndOfReport: true }),
  field("dv-standard-verified-label", "Verified by Label", 224, 149, 165, 20, { value: "Verified by", bold: true, atEndOfReport: true }),
  field("dv-standard-approved-label", "Approved by Label", 407, 149, 165, 20, { value: "Approved by", bold: true, atEndOfReport: true }),
  field("dv-standard-prepared", "Prepared by", 41, 213, 165, 20, { binding: "preparedBy", bold: true, atEndOfReport: true }),
  field("dv-standard-verified", "Verified by", 224, 213, 165, 20, { binding: "verifiedBy", bold: true, atEndOfReport: true }),
  field("dv-standard-approved", "Approved by", 407, 213, 165, 20, { binding: "approvedBy", bold: true, atEndOfReport: true }),
  field("dv-standard-reference-code", "Reference Code", 627, 155, 86, 77, { type: "image", binding: "referenceCodeImage", codeFormat: "qrcode", atEndOfReport: true }),
  field("dv-standard-reference-number", "Reference Number", 591, 235, 159, 20, { binding: "documentNo", align: "center", atEndOfReport: true }),
  field("dv-standard-remarks-label", "Remarks Label", 30, 280, 120, 20, { value: "Remarks", bold: true, atEndOfReport: true }),
  field("dv-standard-remarks", "Remarks", 30, 304, 500, 48, { binding: "remarks", verticalAlign: "top", atEndOfReport: true }),
  field("dv-standard-generated", "Generated At", 545, 306, 219, 28, { binding: "generatedAt", align: "right", atEndOfReport: true }),
  field("dv-standard-footer-site", "Footer Website", 30, 365, 734, 22, { binding: "companyWebsite", align: "right", color: navy, atEndOfReport: true }),
);

const lines: CustomizeReportLine[] = [
  { ...line("dv-standard-header-rule", 30, 127, 734), thickness: 2, color: navy },
  line("dv-standard-brand-rule", 593, 20, 95, true),
  line("dv-standard-payee-top", 30, 306, 355),
  line("dv-standard-payee-bottom", 30, 449, 355),
  line("dv-standard-payee-left", 30, 279, 170, true),
  line("dv-standard-payee-right", 385, 279, 170, true),
  line("dv-standard-payment-top", 400, 306, 364),
  line("dv-standard-payment-bottom", 400, 449, 364),
  line("dv-standard-payment-left", 400, 279, 170, true),
  line("dv-standard-payment-right", 764, 279, 170, true),
  line("dv-standard-signatures-top", 30, 143, 734, false, true),
  line("dv-standard-signatures-bottom", 30, 263, 734, false, true),
  line("dv-standard-signatures-left", 30, 143, 120, true, true),
  line("dv-standard-signatures-one", 213, 143, 120, true, true),
  line("dv-standard-signatures-two", 396, 143, 120, true, true),
  line("dv-standard-signatures-three", 579, 143, 120, true, true),
  line("dv-standard-signatures-right", 764, 143, 120, true, true),
  line("dv-standard-prepared-line", 41, 209, 165, false, true),
  line("dv-standard-verified-line", 224, 209, 165, false, true),
  line("dv-standard-approved-line", 407, 209, 165, false, true),
  line("dv-standard-footer-rule", 30, 357, 734, false, true),
];

export const DisbursementVoucherStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: { format: "A4", orientation: "portrait", width: 794, height: 1123, headerHeight: 127, footerHeight: 22, showSectionGuides: false },
  tableSetup: {
    x: 30, y: 486, width: 734, fontSize: 8, headerAlign: "center", headerBottomBorder: true,
    cellPadding: 5, verticalAlign: "top", color: ink,
    headerBackgroundColor: "#edf5fc", headerColor: navy, borderColor: border,
    previewRows: 3, rowHeight: 35, showBorders: true, showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "#", width: 30, visible: true, align: "center" },
      { key: "accountCode", label: "Account Code", width: 104, visible: true, align: "left" },
      { key: "accountName", label: "Account Name", width: 133, visible: true, align: "left" },
      { key: "particulars", label: "Particulars", width: 177, visible: true, align: "left" },
      { key: "costCenter", label: "Cost Center / Project", width: 124, visible: true, align: "left" },
      { key: "debit", label: "Debit", width: 83, visible: true, align: "right" },
      { key: "credit", label: "Credit", width: 83, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 30, bottom: 20, left: 30 },
};

export function getDisbursementVoucherTableSetup(tableSetup?: CustomizeReportTableSetup): CustomizeReportTableSetup {
  const defaultTable = DisbursementVoucherStandardDocumentPreset.tableSetup!;
  if (!tableSetup) return defaultTable;
  return {
    ...defaultTable,
    ...tableSetup,
    borderSetup: { ...defaultTable.borderSetup, ...tableSetup.borderSetup },
    columns: tableSetup.columns?.length ? tableSetup.columns : defaultTable.columns,
  };
}
