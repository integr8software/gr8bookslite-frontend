import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const pale = "#e5f2fd";
const border = "#c7d7e7";
const endOffset = 650;

function field(
  id: string,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  options: Partial<CustomizeReportField> = {},
): CustomizeReportField {
  return {
    id: `pcv-standard-${id}`,
    label,
    binding: "",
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
    id: `pcv-standard-${id}`,
    label: id,
    x,
    y: atEndOfReport ? y + endOffset : y,
    length,
    thickness: 1,
    orientation: vertical ? "vertical" : "horizontal",
    color: border,
    visible: true,
    atEndOfReport,
  };
}

const fields: CustomizeReportField[] = [
  field("logo", "Company Logo", 30, 20, 220, 72, { type: "image", binding: "logoImageUrl" }),
  field("company", "Company Name", 284, 20, 290, 25, { binding: "companyName", fontSize: 16, bold: true, color: navy }),
  field("address", "Company Address", 284, 48, 290, 31, { binding: "companyAddress", fontSize: 9, verticalAlign: "top" }),
  field("tin", "Company TIN", 284, 82, 290, 17, { binding: "companyTinLine", fontSize: 9 }),
  field("contact", "Company Contact", 284, 101, 290, 20, { binding: "companyContactLine", fontSize: 9 }),
  field("slogan", "Company Slogan", 606, 27, 156, 68, { binding: "companySlogan", fontSize: 11, bold: true, color: navy }),
  field("title", "Document Title", 30, 151, 471, 48, { binding: "reportTitle", fontSize: 29, bold: true, color: navy }),
  field("meta-background", "Voucher Information Background", 523, 139, 241, 120, { value: "", backgroundColor: pale, zIndex: 0 }),
  field("no-label", "PCV Number Label", 535, 150, 79, 20, { value: "PCV No.", bold: true }),
  field("no", "PCV Number", 617, 149, 137, 25, { binding: "documentNo", fontSize: 15, bold: true, color: navy }),
  field("date-label", "PCV Date Label", 535, 179, 79, 20, { value: "PCV Date", bold: true }),
  field("date", "PCV Date", 617, 179, 137, 22, { binding: "documentDate" }),
  field("status-label", "Status Label", 535, 208, 79, 20, { value: "Status", bold: true }),
  field("status", "Status", 617, 208, 137, 22, { binding: "status" }),
  field("reference-label", "Reference Label", 535, 235, 79, 20, { value: "Reference", bold: true }),
  field("reference", "Reference", 617, 235, 137, 21, { binding: "reference" }),
  field("payee-heading", "Payee / Claimant Section", 30, 285, 355, 29, { value: "PAYEE / CLAIMANT INFORMATION", backgroundColor: pale, bold: true, zIndex: 0 }),
  field("fund-heading", "Petty Cash Fund Section", 400, 285, 364, 29, { value: "PETTY CASH FUND INFORMATION", backgroundColor: pale, bold: true, zIndex: 0 }),
];

const payeeRows = [
  ["Name", "partyName", 322, 23],
  ["Responsibility Center", "responsibilityCenter", 352, 23],
  ["Project", "projectName", 382, 23],
  ["Particulars", "particulars", 412, 28],
  ["Remarks", "remarks", 446, 38],
] as const;
for (const [label, binding, y, height] of payeeRows) {
  fields.push(field(`${binding}-label`, `${label} Label`, 40, y, 138, 21, { value: label, bold: true }));
  fields.push(field(binding, label, 181, y, 194, height, { binding, verticalAlign: "top" }));
}

const fundRows = [
  ["Petty Cash Fund", "pettyCashFund", 322],
  ["Currency", "currency", 352],
  ["Exchange Rate", "exchangeRate", 382],
] as const;
for (const [label, binding, y] of fundRows) {
  fields.push(field(`${binding}-label`, `${label} Label`, 411, y, 125, 21, { value: label, bold: true }));
  fields.push(field(binding, label, 541, y, 213, 23, { binding }));
}

fields.push(
  field("table-total-bg", "Detail Total Background", 30, 0, 734, 30, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("table-total-label", "Detail Total Label", 210, 5, 115, 21, { value: "TOTAL", align: "right", bold: true, atEndOfReport: true }),
  field("table-total-gross", "Total Gross Amount", 326, 5, 80, 21, { binding: "grossAmount", align: "right", bold: true, atEndOfReport: true }),
  field("table-total-vat", "Total VAT Amount", 492, 5, 71, 21, { binding: "vatAmount", align: "right", bold: true, atEndOfReport: true }),
  field("table-total-ewt", "Total EWT Amount", 631, 5, 62, 21, { binding: "ewtAmount", align: "right", bold: true, atEndOfReport: true }),
  field("table-total-net", "Total Net of VAT", 697, 5, 62, 21, { binding: "netOfVat", align: "right", bold: true, atEndOfReport: true }),
  field("words-label", "Amount in Words Label", 30, 52, 250, 20, { value: "Amount in Words:", bold: true, atEndOfReport: true }),
  field("words", "Amount in Words", 30, 75, 430, 41, { binding: "amountInWords", verticalAlign: "top", atEndOfReport: true }),
  field("summary-gross-label", "Gross Summary Label", 481, 43, 171, 22, { value: "Gross Amount", atEndOfReport: true }),
  field("summary-gross", "Gross Summary", 652, 43, 110, 22, { binding: "grossAmount", align: "right", bold: true, atEndOfReport: true }),
  field("summary-vat-label", "VAT Summary Label", 481, 67, 171, 22, { value: "Less: VAT Amount", atEndOfReport: true }),
  field("summary-vat", "VAT Summary", 652, 67, 110, 22, { binding: "vatAmount", align: "right", atEndOfReport: true }),
  field("summary-ewt-label", "EWT Summary Label", 481, 91, 171, 22, { value: "Less: EWT Amount", atEndOfReport: true }),
  field("summary-ewt", "EWT Summary", 652, 91, 110, 22, { binding: "ewtAmount", align: "right", atEndOfReport: true }),
  field("summary-net-bg", "Net Amount Background", 480, 115, 284, 31, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("summary-net-label", "Net Amount Label", 489, 120, 155, 22, { value: "Net Amount", color: navy, bold: true, atEndOfReport: true }),
  field("summary-net", "Net Amount", 645, 119, 110, 23, { binding: "netAmount", color: navy, align: "right", bold: true, fontSize: 13, atEndOfReport: true }),
  field("prepared-label", "Prepared by Label", 41, 171, 161, 20, { value: "Prepared by:", bold: true, atEndOfReport: true }),
  field("checked-label", "Checked by Label", 224, 171, 161, 20, { value: "Checked by:", bold: true, atEndOfReport: true }),
  field("approved-label", "Approved by Label", 407, 171, 161, 20, { value: "Approved by:", bold: true, atEndOfReport: true }),
  field("prepared-signature", "Prepared Signature", 41, 199, 161, 28, { type: "image", binding: "preparedSignature", atEndOfReport: true }),
  field("checked-signature", "Checked Signature", 224, 199, 161, 28, { type: "image", binding: "checkedSignature", atEndOfReport: true }),
  field("approved-signature", "Approved Signature", 407, 199, 161, 28, { type: "image", binding: "approvedSignature", atEndOfReport: true }),
  field("prepared", "Prepared by", 41, 236, 161, 21, { binding: "preparedBy", bold: true, atEndOfReport: true }),
  field("checked", "Checked by", 224, 236, 161, 21, { binding: "checkedBy", bold: true, atEndOfReport: true }),
  field("approved", "Approved by", 407, 236, 161, 21, { binding: "approvedBy", bold: true, atEndOfReport: true }),
  field("prepared-position", "Prepared Position", 41, 258, 161, 20, { binding: "preparedPosition", atEndOfReport: true }),
  field("checked-position", "Checked Position", 224, 258, 161, 20, { binding: "checkedPosition", atEndOfReport: true }),
  field("approved-position", "Approved Position", 407, 258, 161, 20, { binding: "approvedPosition", atEndOfReport: true }),
  field("prepared-at", "Prepared At", 41, 279, 161, 19, { binding: "preparedAt", atEndOfReport: true }),
  field("checked-at", "Checked At", 224, 279, 161, 19, { binding: "checkedAt", atEndOfReport: true }),
  field("approved-at", "Approved At", 407, 279, 161, 19, { binding: "approvedAt", atEndOfReport: true }),
  field("reference-code", "Reference Code", 620, 176, 92, 88, { type: "image", binding: "referenceCodeImage", codeFormat: "qrcode", atEndOfReport: true }),
  field("reference-number", "Reference Number", 594, 270, 148, 23, { binding: "documentNo", align: "center", atEndOfReport: true }),
  field("notes-label", "Notes Label", 42, 325, 110, 20, { value: "Notes:", bold: true, atEndOfReport: true }),
  field("notes", "Notes", 42, 348, 460, 45, { binding: "notes", verticalAlign: "top", atEndOfReport: true }),
  field("generated", "Generated At", 525, 345, 230, 22, { binding: "generatedAt", align: "right", atEndOfReport: true }),
  field("footer-site", "Footer Website", 525, 393, 230, 19, { binding: "companyWebsite", align: "right", color: navy, atEndOfReport: true }),
);

const lines: CustomizeReportLine[] = [
  { ...line("header-rule", 30, 127, 734), thickness: 2, color: navy },
  { ...line("title-rule", 30, 238, 441), thickness: 2, color: "#5c9bc9" },
  line("brand-rule", 593, 20, 95, true),
  line("payee-top", 30, 314, 355),
  line("payee-bottom", 30, 490, 355),
  line("payee-left", 30, 285, 205, true),
  line("payee-right", 385, 285, 205, true),
  line("fund-top", 400, 314, 364),
  line("fund-bottom", 400, 410, 364),
  line("fund-left", 400, 285, 125, true),
  line("fund-right", 764, 285, 125, true),
  line("summary-top", 480, 42, 284, false, true),
  line("signatures-top", 30, 164, 734, false, true),
  line("signatures-bottom", 30, 307, 734, false, true),
  line("signatures-left", 30, 164, 143, true, true),
  line("signatures-one", 213, 164, 143, true, true),
  line("signatures-two", 396, 164, 143, true, true),
  line("signatures-three", 579, 164, 143, true, true),
  line("signatures-right", 764, 164, 143, true, true),
  line("prepared-line", 41, 232, 161, false, true),
  line("checked-line", 224, 232, 161, false, true),
  line("approved-line", 407, 232, 161, false, true),
  line("footer-rule", 525, 385, 230, false, true),
];

export const PettyCashVoucherStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: { format: "A4", orientation: "portrait", width: 794, height: 1123, headerHeight: 127, footerHeight: 22, showSectionGuides: false },
  tableSetup: {
    x: 30,
    y: 500,
    width: 734,
    fontSize: 7,
    headerAlign: "center",
    headerBottomBorder: true,
    cellPadding: 4,
    verticalAlign: "top",
    color: ink,
    headerBackgroundColor: pale,
    headerColor: navy,
    borderColor: border,
    previewRows: 3,
    rowHeight: 38,
    showBorders: true,
    showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "#", width: 22, visible: true, align: "center" },
      { key: "date", label: "Date", width: 58, visible: true, align: "left" },
      { key: "supplierName", label: "Supplier / Payee Name", width: 90, visible: true, align: "left" },
      { key: "particulars", label: "Particulars", width: 92, visible: true, align: "left" },
      { key: "grossAmount", label: "Gross Amount", width: 67, visible: true, align: "right" },
      { key: "vatType", label: "VAT Type", width: 48, visible: true, align: "center" },
      { key: "vatRate", label: "VAT Rate", width: 48, visible: true, align: "right" },
      { key: "vatAmount", label: "VAT Amount", width: 61, visible: true, align: "right" },
      { key: "ewtCode", label: "EWT Code", width: 52, visible: true, align: "center" },
      { key: "ewtRate", label: "EWT Rate", width: 48, visible: true, align: "right" },
      { key: "ewtAmount", label: "EWT Amount", width: 61, visible: true, align: "right" },
      { key: "netOfVat", label: "Net of VAT", width: 87, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 30, bottom: 20, left: 30 },
};
