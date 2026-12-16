import type { CustomizeReportField, CustomizeReportLayout, CustomizeReportLine, CustomizeReportPageSetup, CustomizeReportTableSetup } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#12305f";
const ink = "#111827";
const border = "#b9cde0";
const endOffset = 614;

function field(
  id: string,
  label: string,
  binding: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: Partial<CustomizeReportField> = {},
): CustomizeReportField {
  return {
    id,
    label,
    binding,
    type: "text",
    x,
    y: options.atEndOfReport ? y + endOffset : y,
    width,
    height,
    fontSize: 10,
    align: "left",
    bold: false,
    color: ink,
    visible: true,
    ...options,
    ...(options.atEndOfReport ? { y: y + endOffset } : {}),
  };
}

function line(id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine {
  return {
    id,
    label: id,
    x,
    y: atEndOfReport ? y + endOffset : y,
    length,
    thickness: 1,
    orientation: vertical ? "vertical" : "horizontal",
    color: border,
    visible: true,
    atEndOfReport,
    zIndex: 2,
  };
}

const fields: CustomizeReportField[] = [
  field("cv-logo", "Company Logo", "companyLogo", 28, 28, 225, 50, { type: "image" }),
  field("cv-company", "Company Name", "companyName", 286, 28, 460, 18, { fontSize: 14, bold: true }),
  field("cv-address", "Company Address", "companyAddress", 286, 49, 460, 14, { fontSize: 9 }),
  field("cv-contact", "Company Contact", "telephoneNo", 286, 64, 460, 14, { fontSize: 9 }),
  field("cv-tin", "Company TIN", "vatRegTin", 286, 79, 460, 14, { fontSize: 9 }),
  field("cv-title", "Document Title", "reportTitle", 28, 126, 510, 36, { fontSize: 27, bold: true, color: navy }),
  field("cv-subtitle", "Document Subtitle", "documentSubtitle", 29, 164, 480, 16, { fontSize: 11 }),
  field("cv-card-background", "Document Information Background", "", 540, 118, 226, 82, { value: "", backgroundColor: "#edf3fb", zIndex: 0 }),
  field("cv-number-label", "CV Number Label", "", 552, 126, 50, 17, { value: "CV No.", fontSize: 10, bold: true }),
  field("cv-number", "CV Number", "documentNo", 608, 123, 146, 23, { fontSize: 16, bold: true, color: navy }),
  field("cv-date-label", "Date Label", "", 552, 153, 50, 17, { value: "Date", fontSize: 10, bold: true }),
  field("cv-date", "Voucher Date", "documentDate", 608, 152, 146, 18, { fontSize: 10 }),
  field("cv-status-label", "Status Label", "", 552, 178, 50, 17, { value: "Status", fontSize: 10, bold: true }),
  field("cv-status", "Status", "status", 608, 175, 146, 22, { fontSize: 11, color: "#1786d1", backgroundColor: "#d8ecff", align: "center", bold: true }),
  field("cv-payee-panel", "Payee Information Background", "", 28, 205, 362, 23, { value: "", fontSize: 1, backgroundColor: "#e2effb", zIndex: 0 }),
  field("cv-payee-heading", "Payee Information Heading", "", 38, 211, 342, 14, { value: "PAYEE INFORMATION", fontSize: 11, color: navy, bold: true }),
  field("cv-payment-panel", "Payment Information Background", "", 403, 205, 363, 23, { value: "", fontSize: 1, backgroundColor: "#e2effb", zIndex: 0 }),
  field("cv-payment-heading", "Payment Information Heading", "", 413, 211, 343, 14, { value: "PAYMENT INFORMATION", fontSize: 11, color: navy, bold: true }),
  field("cv-payee-label", "Payee Label", "", 38, 233, 125, 16, { value: "Payee", fontSize: 11, bold: true }),
  field("cv-payee", "Payee", "partyName", 173, 233, 207, 18, { fontSize: 11 }),
  field("cv-module-label", "Reference Module Label", "", 38, 257, 125, 16, { value: "Reference Module", fontSize: 11, bold: true }),
  field("cv-module", "Reference Module", "referenceModule", 173, 257, 207, 18, { fontSize: 11 }),
  field("cv-invoice-label", "Invoice Reference Label", "", 38, 281, 125, 16, { value: "Invoice Ref.", fontSize: 11, bold: true }),
  field("cv-invoice", "Invoice Reference", "invoiceReferenceNo", 173, 281, 207, 18, { fontSize: 11 }),
  field("cv-cost-center-label", "Cost Center Label", "", 38, 305, 125, 16, { value: "Cost Center", fontSize: 11, bold: true }),
  field("cv-cost-center", "Cost Center", "costCenter", 173, 305, 207, 18, { fontSize: 11 }),
  field("cv-payment-method-label", "Payment Method Label", "", 413, 233, 125, 16, { value: "Payment Method", fontSize: 11, bold: true }),
  field("cv-payment-method", "Payment Method", "paymentMethod", 548, 233, 207, 18, { fontSize: 11 }),
  field("cv-due-date-label", "Due Date Label", "", 413, 257, 125, 16, { value: "Due Date", fontSize: 11, bold: true }),
  field("cv-due-date", "Due Date", "paymentDueDate", 548, 257, 207, 18, { fontSize: 11 }),
  field("cv-currency-label", "Currency Label", "", 413, 281, 125, 16, { value: "Currency", fontSize: 11, bold: true }),
  field("cv-currency", "Currency", "currency", 548, 281, 207, 18, { fontSize: 11 }),
  field("cv-rate-label", "Exchange Rate Label", "", 413, 305, 125, 16, { value: "Exchange Rate", fontSize: 11, bold: true }),
  field("cv-rate", "Exchange Rate", "exchangeRate", 548, 305, 207, 18, { fontSize: 11 }),
  field("cv-purpose-label", "Purpose Label", "", 38, 0, 190, 16, { value: "Purpose / Remarks:", fontSize: 10, bold: true, atEndOfReport: true }),
  field("cv-purpose-background", "Purpose Background", "", 29, 18, 737, 45, { value: "", backgroundColor: "#f6f8fb", atEndOfReport: true, zIndex: 0 }),
  field("cv-purpose", "Purpose", "remarks", 38, 24, 719, 33, { fontSize: 10, atEndOfReport: true }),
  field("cv-prepared-label", "Prepared By Label", "", 29, 75, 173, 24, { value: "Prepared by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("cv-verified-label", "Verified By Label", "", 202, 75, 175, 24, { value: "Verified by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("cv-approved-label", "Approved By Label", "", 377, 75, 175, 24, { value: "Approved by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("cv-pr-reference-label", "PR Reference Label", "", 552, 75, 214, 24, { value: "PR Reference No.:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("cv-prepared", "Prepared By", "preparedBy", 38, 143, 155, 17, { fontSize: 10, bold: true, atEndOfReport: true }),
  field("cv-verified", "Verified By", "verifiedBy", 213, 143, 155, 17, { value: "-", fontSize: 10, bold: true, atEndOfReport: true }),
  field("cv-approved", "Approved By", "approvedBy", 388, 143, 155, 17, { value: "-", fontSize: 10, bold: true, atEndOfReport: true }),
  field("cv-pr-reference", "PR Reference Number", "purchaseRequestReferenceNo", 574, 104, 170, 28, { fontSize: 18, color: navy, align: "center", bold: true, atEndOfReport: true }),
  field("cv-footer-company", "Footer Company", "companyName", 29, 231, 220, 38, { fontSize: 15, color: navy, bold: true, atEndOfReport: true }),
  field("cv-footer-contact", "Footer Contact", "telephoneNo", 286, 237, 250, 18, { fontSize: 11, color: navy, align: "center", atEndOfReport: true }),
  field("cv-footer-site", "Footer Website", "companyWebsite", 604, 237, 162, 18, { fontSize: 10, color: navy, align: "right", atEndOfReport: true }),
];

const lines: CustomizeReportLine[] = [
  ...[28, 403].flatMap((x, index) => {
    const width = index === 0 ? 362 : 363;
    const divider = index === 0 ? 166 : 541;
    const prefix = index === 0 ? "cv-payee-panel" : "cv-payment-panel";
    return [
      line(prefix + "-top", x, 205, width),
      line(prefix + "-bottom", x, 324, width),
      line(prefix + "-left", x, 205, 120, true),
      line(prefix + "-right", x + width - 1, 205, 120, true),
      ...[0, 1, 2, 3].map((row) => line(prefix + "-row-" + row, x, 228 + row * 24, width)),
      line(prefix + "-divider", divider, 228, 96, true),
    ];
  }),
  line("cv-document-box-top", 540, 118, 226),
  line("cv-document-box-bottom", 540, 199, 226),
  line("cv-document-box-left", 540, 118, 82, true),
  line("cv-document-box-right", 765, 118, 82, true),
  line("cv-purpose-box-top", 29, 18, 737, false, true),
  line("cv-purpose-box-bottom", 29, 62, 737, false, true),
  line("cv-purpose-box-left", 29, 18, 45, true, true),
  line("cv-purpose-box-right", 765, 18, 45, true, true),
  line("cv-signatures-top", 29, 75, 737, false, true),
  line("cv-signatures-bottom", 29, 206, 737, false, true),
  line("cv-signatures-left", 29, 75, 132, true, true),
  line("cv-signatures-one", 202, 75, 132, true, true),
  line("cv-signatures-two", 377, 75, 132, true, true),
  line("cv-signatures-three", 552, 75, 132, true, true),
  line("cv-signatures-right", 765, 75, 132, true, true),
  line("cv-signatures-heading-divider", 29, 99, 737, false, true),
  line("cv-signature-rule-one", 40, 135, 150, false, true),
  line("cv-signature-rule-two", 215, 135, 150, false, true),
  line("cv-signature-rule-three", 390, 135, 150, false, true),
  line("cv-footer-rule", 29, 221, 737, false, true),
];

export const CashVoucherStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: {
    format: "A4",
    orientation: "portrait",
    width: 794,
    height: 1123,
    headerHeight: 104,
    footerHeight: 92,
    showSectionGuides: false,
  } satisfies CustomizeReportPageSetup,
  tableSetup: {
    x: 29,
    y: 340,
    width: 737,
    fontSize: 12,
    headerAlign: "center",
    headerBottomBorder: true,
    cellPadding: 6,
    verticalAlign: "middle",
    fontFamily: "Arial, Helvetica, sans-serif",
    color: ink,
    headerBackgroundColor: "#e2effb",
    headerColor: navy,
    borderColor: border,
    previewRows: 5,
    rowHeight: 39,
    showBorders: true,
    showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "account", label: "Account", width: 145, visible: true, align: "left" },
      { key: "payee", label: "Payee", width: 120, visible: true, align: "left" },
      { key: "particulars", label: "Particulars", width: 180, visible: true, align: "left" },
      { key: "costCenter", label: "Cost Center", width: 110, visible: true, align: "left" },
      { key: "debit", label: "Debit", width: 91, visible: true, align: "right" },
      { key: "credit", label: "Credit", width: 91, visible: true, align: "right" },
    ],
  } satisfies CustomizeReportTableSetup,
  marginSetup: { visible: true, top: 20, right: 28, bottom: 28, left: 28 },
};

