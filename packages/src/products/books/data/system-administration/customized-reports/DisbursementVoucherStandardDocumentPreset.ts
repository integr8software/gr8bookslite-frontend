import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#12305f";
const ink = "#111827";
const pale = "#e2effb";
const border = "#b9cde0";
const endOffset = 614;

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
    color: border, visible: true, atEndOfReport, zIndex: 2,
  };
}

const fields: CustomizeReportField[] = [
  field("dv-standard-logo", "Company Logo", 28, 28, 225, 50, { type: "image", binding: "logoImageUrl" }),
  field("dv-standard-company", "Company Name", 286, 28, 460, 18, { binding: "companyName", fontSize: 14, bold: true }),
  field("dv-standard-address", "Company Address", 286, 49, 460, 30, { binding: "companyAddress", fontSize: 9 }),
  field("dv-standard-contact", "Company Contact", 286, 79, 460, 14, { binding: "companyContactLine", fontSize: 9 }),
  field("dv-standard-tin", "Company TIN", 286, 94, 460, 14, { binding: "companyTinLine", fontSize: 9 }),
  field("dv-standard-title", "Document Title", 28, 126, 510, 36, { binding: "reportTitle", fontSize: 27, bold: true, color: navy }),
  field("dv-standard-subtitle", "Document Subtitle", 29, 164, 480, 16, { binding: "documentSubtitle", fontSize: 11 }),

  field("dv-standard-meta-bg", "Document Information Background", 540, 118, 226, 82, { value: "", backgroundColor: "#edf3fb", zIndex: 0 }),
  field("dv-standard-no-label", "DV Number Label", 552, 126, 50, 17, { value: "DV No.", fontSize: 10, bold: true }),
  field("dv-standard-no", "DV Number", 608, 123, 146, 23, { binding: "documentNo", fontSize: 16, bold: true, color: navy }),
  field("dv-standard-date-label", "DV Date Label", 552, 153, 50, 17, { value: "Date", fontSize: 10, bold: true }),
  field("dv-standard-date", "DV Date", 608, 152, 146, 18, { binding: "documentDate", fontSize: 10 }),
  field("dv-standard-status-label", "Status Label", 552, 178, 50, 17, { value: "Status", fontSize: 10, bold: true }),
  field("dv-standard-status", "Status", 608, 175, 146, 22, { binding: "status", align: "center", bold: true, color: "#1786d1", backgroundColor: "#d8ecff", fontSize: 11 }),

  field("dv-standard-payee-bg", "Payee Information Background", 28, 205, 362, 23, { value: "", fontSize: 1, backgroundColor: pale, zIndex: 0 }),
  field("dv-standard-payee-heading", "Payee Information Heading", 38, 211, 342, 14, { value: "PAYEE INFORMATION", color: navy, bold: true, fontSize: 11 }),
  field("dv-standard-payment-bg", "Payment Information Background", 403, 205, 363, 23, { value: "", fontSize: 1, backgroundColor: pale, zIndex: 0 }),
  field("dv-standard-payment-heading", "Payment Information Heading", 413, 211, 343, 14, { value: "PAYMENT INFORMATION", color: navy, bold: true, fontSize: 11 }),
  field("dv-standard-project-center", "Project / Center", 29, 327, 510, 11, { binding: "projectAndCostCenterLine", fontSize: 8 }),
  field("dv-standard-balance", "Balance Status", 574, 327, 192, 11, { binding: "balanceStatus", fontSize: 8, align: "right", bold: true, color: navy }),
];

const payeeRows = [
  ["Payee", "partyName"],
  ["Reference Module", "referenceModule"],
  ["Reference No.", "refNo"],
  ["Invoice No.", "invoiceReferenceNo"],
] as const;
for (const [index, [label, binding]] of payeeRows.entries()) {
  const y = 233 + index * 24;
  fields.push(field(`dv-standard-${binding}-label`, `${label} Label`, 38, y, 125, 16, { value: label, fontSize: 11, bold: true }));
  fields.push(field(`dv-standard-${binding}`, label, 173, y, 207, 18, { binding, fontSize: 11 }));
}

const paymentRows = [
  ["Payment Type", "paymentType"],
  ["Payment From", "paymentFrom"],
  ["Check/DM No. / Date", "checkDmDetails"],
  ["Currency / Rate", "currencyDetails"],
] as const;
for (const [index, [label, binding]] of paymentRows.entries()) {
  const y = 233 + index * 24;
  fields.push(field(`dv-standard-${binding}-label`, `${label} Label`, 413, y, 125, 16, { value: label, fontSize: 11, bold: true }));
  fields.push(field(`dv-standard-${binding}`, label, 548, y, 207, 18, { binding, fontSize: 11 }));
}

fields.push(
  field("dv-standard-remarks-label", "Purpose Label", 38, 3, 200, 16, { value: "Purpose / Justification:", fontSize: 10, bold: true, atEndOfReport: true }),
  field("dv-standard-remarks-bg", "Purpose Background", 29, 21, 737, 45, { value: "", backgroundColor: "#f6f8fb", atEndOfReport: true, zIndex: 0 }),
  field("dv-standard-remarks", "Purpose / Justification", 38, 27, 719, 33, { binding: "remarks", fontSize: 10, verticalAlign: "top", atEndOfReport: true }),
  field("dv-standard-words-label", "Amount in Words Label", 38, 69, 140, 16, { value: "Amount in Words:", fontSize: 10, bold: true, atEndOfReport: true }),
  field("dv-standard-words", "Amount in Words", 182, 69, 575, 18, { binding: "amountInWords", fontSize: 10, atEndOfReport: true }),
  field("dv-standard-prepared-label", "Prepared By Label", 29, 95, 173, 24, { value: "Prepared by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("dv-standard-reviewed-label", "Reviewed By Label", 202, 95, 175, 24, { value: "Reviewed by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("dv-standard-approved-label", "Approved By Label", 377, 95, 175, 24, { value: "Approved by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("dv-standard-reference-label", "PR Reference Label", 552, 95, 214, 24, { value: "PR Reference No.:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("dv-standard-prepared", "Prepared By", 38, 163, 155, 17, { binding: "preparedBy", fontSize: 10, bold: true, atEndOfReport: true }),
  field("dv-standard-reviewed", "Reviewed By", 213, 163, 155, 17, { binding: "verifiedBy", fontSize: 10, bold: true, atEndOfReport: true }),
  field("dv-standard-approved", "Approved By", 388, 163, 155, 17, { binding: "approvedBy", fontSize: 10, bold: true, atEndOfReport: true }),
  field("dv-standard-reference-number", "PR Reference Number", 574, 123, 170, 28, { binding: "purchaseRequestReferenceNo", align: "center", bold: true, color: navy, fontSize: 18, atEndOfReport: true }),
  field("dv-standard-footer-brand", "Footer Company", 29, 251, 220, 38, { binding: "companyName", fontSize: 15, color: navy, bold: true, atEndOfReport: true }),
  field("dv-standard-footer-contact", "Footer Contact", 286, 257, 250, 18, { binding: "companyContactNumber", fontSize: 11, color: navy, align: "center", atEndOfReport: true }),
  field("dv-standard-footer-site", "Footer Website", 604, 257, 162, 18, { binding: "companyWebsite", fontSize: 10, color: navy, align: "right", atEndOfReport: true }),
);

const lines: CustomizeReportLine[] = [
  ...[28, 403].flatMap((x, index) => {
    const width = index === 0 ? 362 : 363;
    const divider = index === 0 ? 166 : 541;
    const prefix = index === 0 ? "dv-payee-panel" : "dv-payment-panel";
    return [
      line(`${prefix}-top`, x, 205, width),
      line(`${prefix}-bottom`, x, 324, width),
      line(`${prefix}-left`, x, 205, 120, true),
      line(`${prefix}-right`, x + width - 1, 205, 120, true),
      ...[0, 1, 2, 3].map((row) => line(`${prefix}-row-${row}`, x, 228 + row * 24, width)),
      line(`${prefix}-divider`, divider, 228, 96, true),
    ];
  }),
  line("dv-document-box-top", 540, 118, 226),
  line("dv-document-box-bottom", 540, 199, 226),
  line("dv-document-box-left", 540, 118, 82, true),
  line("dv-document-box-right", 765, 118, 82, true),
  line("dv-purpose-box-top", 29, 0, 737, false, true),
  line("dv-purpose-box-bottom", 29, 65, 737, false, true),
  line("dv-purpose-box-left", 29, 0, 66, true, true),
  line("dv-purpose-box-right", 765, 0, 66, true, true),
  line("dv-signatures-top", 29, 95, 737, false, true),
  line("dv-signatures-bottom", 29, 226, 737, false, true),
  line("dv-signatures-left", 29, 95, 132, true, true),
  line("dv-signatures-one", 202, 95, 132, true, true),
  line("dv-signatures-two", 377, 95, 132, true, true),
  line("dv-signatures-three", 552, 95, 132, true, true),
  line("dv-signatures-right", 765, 95, 132, true, true),
  line("dv-signatures-heading-divider", 29, 119, 737, false, true),
  line("dv-prepared-signature", 40, 155, 150, false, true),
  line("dv-reviewed-signature", 215, 155, 150, false, true),
  line("dv-approved-signature", 390, 155, 150, false, true),
  line("dv-footer-rule", 29, 241, 737, false, true),
];

export const DisbursementVoucherStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: { format: "A4", orientation: "portrait", width: 794, height: 1123, headerHeight: 104, footerHeight: 92, showSectionGuides: false },
  tableSetup: {
    x: 29, y: 340, width: 737, fontSize: 12, headerAlign: "center", headerBottomBorder: true,
    cellPadding: 6, verticalAlign: "middle", fontFamily: "Arial, Helvetica, sans-serif", color: ink,
    headerBackgroundColor: pale, headerColor: navy, borderColor: border,
    previewRows: 5, rowHeight: 39, showBorders: true, showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    footerRow: { label: "*** Nothing Follows ***", labelColSpan: 4, cells: { costCenter: "tableTotalLabel", debit: "totalDebit", credit: "totalCredit" }, backgroundColor: "#eef3fb" },
    columns: [
      { key: "lineNo", label: "No.", width: 36, visible: true, align: "center" },
      { key: "accountCode", label: "Account Code", width: 98, visible: true, align: "left" },
      { key: "accountName", label: "Account Name", width: 132, visible: true, align: "left" },
      { key: "particulars", label: "Particulars", width: 192, visible: true, align: "left" },
      { key: "costCenter", label: "Cost Center / Project", width: 112, visible: true, align: "left" },
      { key: "debit", label: "Debit", width: 84, visible: true, align: "right" },
      { key: "credit", label: "Credit", width: 83, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 28, bottom: 28, left: 28 },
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
