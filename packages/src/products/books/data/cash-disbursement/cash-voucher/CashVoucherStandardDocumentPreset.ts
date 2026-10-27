import type { CustomizeReportField, CustomizeReportLayout, CustomizeReportLine, CustomizeReportPageSetup, CustomizeReportTableSetup } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#153b63";
const ink = "#142238";
const pale = "#eef4fb";
const border = "#cbd5e1";
const field = (id: string, label: string, binding: string, x: number, y: number, width: number, options: Partial<CustomizeReportField> = {}): CustomizeReportField => ({
  id, label, binding, type: "text", x, y, width, height: 22, fontSize: 10, align: "left", bold: false, color: ink, visible: true, ...options,
});
const line = (id: string, x: number, y: number, length: number): CustomizeReportLine => ({ id, label: id, x, y, length, thickness: 1, orientation: "horizontal", color: border, visible: true });

const fields: CustomizeReportField[] = [
  field("cv-logo", "Company Logo", "companyLogo", 32, 28, 130, { type: "image", height: 64 }),
  field("cv-company", "Company Name", "companyName", 176, 28, 430, { fontSize: 17, bold: true, align: "center" }),
  field("cv-address", "Company Address", "companyAddress", 176, 54, 430, { fontSize: 9, align: "center" }),
  field("cv-tin", "VAT REG TIN", "vatRegTin", 176, 72, 430, { fontSize: 9, align: "center" }),
  field("cv-contact", "Telephone No.", "telephoneNo", 176, 90, 430, { fontSize: 9, align: "center" }),
  field("cv-title", "Document Title", "reportTitle", 32, 133, 480, { fontSize: 26, bold: true, color: navy }),
  field("cv-number-label", "Voucher No. Label", "", 542, 136, 92, { value: "CV No.", bold: true }),
  field("cv-number", "Voucher No.", "documentNo", 640, 136, 145, { fontSize: 14, bold: true }),
  field("cv-date-label", "Date Label", "", 542, 166, 92, { value: "Date", bold: true }),
  field("cv-date", "Date", "documentDate", 640, 166, 145),
  field("cv-status-label", "Status Label", "", 542, 196, 92, { value: "Status", bold: true }),
  field("cv-status", "Status", "status", 640, 196, 145),
  field("cv-payee-label", "Payee Label", "", 32, 226, 120, { value: "Pay to:", bold: true }),
  field("cv-payee", "Payee", "partyName", 160, 226, 624, { bold: true }),
  field("cv-purpose-label", "Purpose Label", "", 32, 255, 120, { value: "Purpose:", bold: true }),
  field("cv-purpose", "Purpose", "purpose", 160, 255, 624),
  field("cv-words-label", "Amount in Words Label", "", 32, 300, 150, { value: "Amount in words:", bold: true }),
  field("cv-words", "Amount in Words", "amountInWords", 190, 300, 594),
  field("cv-total-label", "Total Label", "", 530, 642, 110, { value: "TOTAL", bold: true, fontSize: 13 }),
  field("cv-total", "Total Amount", "totalAmount", 642, 642, 142, { bold: true, fontSize: 13, align: "right", color: navy }),
  field("cv-prepared", "Prepared By", "preparedBy", 32, 736, 220, { bold: true }),
  field("cv-checked", "Checked By", "verifiedBy", 298, 736, 220, { bold: true }),
  field("cv-approved", "Approved By", "approvedBy", 564, 736, 220, { bold: true }),
];
const lines: CustomizeReportLine[] = [line("cv-header-rule", 32, 119, 752), line("cv-payee-rule", 32, 250, 752), line("cv-purpose-rule", 32, 284, 752), line("cv-signature-rule", 32, 700, 752)];

export const CashVoucherStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: { format: "Letter", orientation: "portrait", width: 816, height: 1056, headerHeight: 104, footerHeight: 48, showSectionGuides: false } satisfies CustomizeReportPageSetup,
  tableSetup: {
    x: 32, y: 342, width: 752, fontSize: 9, previewRows: 5, rowHeight: 36,
    showBorders: true, showHeader: true, headerBackgroundColor: pale, headerColor: navy, borderColor: border,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "No.", width: 34, visible: true, align: "center" },
      { key: "account", label: "Account", width: 142, visible: true, align: "left" },
      { key: "payee", label: "Payee", width: 140, visible: true, align: "left" },
      { key: "particulars", label: "Particulars", width: 220, visible: true, align: "left" },
      { key: "debit", label: "Debit", width: 108, visible: true, align: "right" },
      { key: "credit", label: "Credit", width: 108, visible: true, align: "right" },
    ],
  } satisfies CustomizeReportTableSetup,
  marginSetup: { visible: true, top: 24, right: 24, bottom: 24, left: 24 },
};