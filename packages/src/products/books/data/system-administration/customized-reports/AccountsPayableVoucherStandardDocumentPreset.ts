import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#12305f";
const ink = "#172033";
const pale = "#e9f3fc";
const border = "#d7e0ea";
const endOffset = 820;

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
    id,
    label,
    binding: "",
    type: "text",
    x,
    y: options.atEndOfReport ? y + endOffset : y,
    width,
    height,
    fontSize: 9,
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
  };
}

const fields: CustomizeReportField[] = [
  field("apv-standard-logo", "Company Logo", 30, 20, 220, 76, { type: "image", binding: "logoImageUrl" }),
  field("apv-standard-company", "Company Name", 276, 23, 470, 24, { binding: "companyName", fontSize: 16, bold: true }),
  field("apv-standard-address", "Company Address", 276, 49, 470, 29, { binding: "companyAddress", verticalAlign: "top" }),
  field("apv-standard-tin", "Company TIN", 276, 79, 470, 15, { binding: "companyTin" }),
  field("apv-standard-contact", "Company Contact", 276, 95, 470, 18, { binding: "companyContactLine" }),
  field("apv-standard-title", "Document Title", 30, 130, 502, 43, { binding: "reportTitle", fontSize: 27, bold: true, color: navy }),
  field("apv-standard-subtitle", "Document Subtitle", 30, 180, 500, 31, { binding: "documentSubtitle", fontSize: 10, color: "#526174" }),
  field("apv-standard-card-background", "Document Information Background", 548, 129, 216, 125, { value: "", backgroundColor: pale, zIndex: 0 }),
  field("apv-standard-number-label", "APV Number Label", 558, 141, 78, 18, { value: "APV No.", bold: true }),
  field("apv-standard-number", "APV Number", 636, 139, 119, 23, { binding: "documentNo", fontSize: 15, bold: true, color: navy }),
  field("apv-standard-date-label", "APV Date Label", 558, 169, 78, 18, { value: "APV Date", bold: true }),
  field("apv-standard-date", "APV Date", 636, 169, 119, 18, { binding: "documentDate" }),
  field("apv-standard-due-label", "Due Date Label", 558, 196, 78, 18, { value: "Due Date", bold: true }),
  field("apv-standard-due", "Due Date", 636, 196, 119, 18, { binding: "dueDate" }),
  field("apv-standard-status-label", "Status Label", 558, 224, 78, 18, { value: "Status", bold: true }),
  field("apv-standard-status", "Status", 636, 220, 119, 25, { binding: "status", backgroundColor: "#d3e7fb", align: "center", bold: true, color: navy }),
  field("apv-standard-supplier-heading", "Supplier Section", 30, 269, 357, 27, { value: "SUPPLIER INFORMATION", backgroundColor: pale, bold: true, zIndex: 0 }),
  field("apv-standard-transaction-heading", "Transaction Section", 402, 269, 362, 27, { value: "TRANSACTION DETAILS", backgroundColor: pale, bold: true, zIndex: 0 }),
];

const supplierRows = [
  ["Supplier", "partyName", 301, 23],
  ["Address", "address", 327, 42],
  ["Contact Person", "contactPerson", 372, 21],
  ["Contact No.", "contactNo", 397, 21],
] as const;
for (const [label, binding, y, height] of supplierRows) {
  fields.push(field(`apv-standard-supplier-${binding}-label`, `${label} Label`, 40, y, 111, 19, { value: label, bold: true }));
  fields.push(field(`apv-standard-supplier-${binding}`, label, 155, y, 224, height, { binding, verticalAlign: "top" }));
}

const transactionRows = [
  ["Terms of Payment", "termsOfPayment", 301],
  ["Currency", "currency", 324],
  ["Exchange Rate", "exchangeRate", 347],
  ["Payable Account", "payableAccount", 370],
  ["Project", "projectName", 393],
  ["Cost Center", "costCenter", 416],
] as const;
for (const [label, binding, y] of transactionRows) {
  fields.push(field(`apv-standard-${binding}-label`, `${label} Label`, 413, y, 137, 19, { value: label, bold: true }));
  fields.push(field(`apv-standard-${binding}`, label, 552, y, 201, 21, { binding }));
}

fields.push(
  field("apv-standard-prepared-heading", "Prepared by Label", 42, 5, 165, 20, { value: "Prepared by", bold: true, atEndOfReport: true }),
  field("apv-standard-verified-heading", "Verified by Label", 225, 5, 165, 20, { value: "Verified by", bold: true, atEndOfReport: true }),
  field("apv-standard-approved-heading", "Approved by Label", 408, 5, 165, 20, { value: "Approved by", bold: true, atEndOfReport: true }),
  field("apv-standard-prepared", "Prepared by", 42, 68, 165, 20, { binding: "preparedBy", bold: true, atEndOfReport: true }),
  field("apv-standard-verified", "Verified by", 225, 68, 165, 20, { binding: "verifiedBy", bold: true, atEndOfReport: true }),
  field("apv-standard-approved", "Approved by", 408, 68, 165, 20, { binding: "approvedBy", bold: true, atEndOfReport: true }),
  field("apv-standard-reference-number", "Reference Number", 591, 11, 160, 23, { binding: "documentNo", align: "center", bold: true, color: navy, fontSize: 13, atEndOfReport: true }),
  field("apv-standard-reference-code", "Reference Code", 627, 34, 88, 76, { type: "image", binding: "referenceCodeImage", codeFormat: "qrcode", atEndOfReport: true }),
  field("apv-standard-notes-label", "Notes Label", 35, 127, 530, 20, { value: "Remarks / Notes", bold: true, atEndOfReport: true }),
  field("apv-standard-notes-background", "Notes Background", 30, 151, 532, 79, { value: "", backgroundColor: "#f5f8fc", atEndOfReport: true }),
  field("apv-standard-notes", "Remarks", 42, 158, 509, 65, { binding: "remarks", verticalAlign: "top", atEndOfReport: true }),
  field("apv-standard-footer-company", "Footer Company", 593, 140, 170, 21, { binding: "companyName", align: "right", bold: true, atEndOfReport: true }),
  field("apv-standard-generated", "Generated On", 593, 164, 170, 35, { binding: "generatedAt", align: "right", atEndOfReport: true }),
  field("apv-standard-footer-site", "Footer Website", 30, 241, 733, 20, { binding: "companyWebsite", align: "right", color: navy, atEndOfReport: true }),
);

const lines: CustomizeReportLine[] = [
  { ...line("apv-standard-heading-rule", 30, 175, 500), color: "#1683c5", thickness: 2 },
  line("apv-standard-signatures-top", 30, 0, 734, false, true),
  line("apv-standard-signatures-bottom", 30, 117, 734, false, true),
  line("apv-standard-signatures-left", 30, 0, 117, true, true),
  line("apv-standard-signatures-one", 215, 0, 117, true, true),
  line("apv-standard-signatures-two", 398, 0, 117, true, true),
  line("apv-standard-signatures-three", 581, 0, 117, true, true),
  line("apv-standard-signatures-right", 764, 0, 117, true, true),
  line("apv-standard-prepared-signature", 42, 65, 164, false, true),
  line("apv-standard-verified-signature", 225, 65, 164, false, true),
  line("apv-standard-approved-signature", 408, 65, 164, false, true),
];

export const AccountsPayableVoucherStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: {
    format: "A4",
    orientation: "portrait",
    width: 794,
    height: 1123,
    headerHeight: 104,
    footerHeight: 22,
    showSectionGuides: false,
  },
  tableSetup: {
    x: 30,
    y: 453,
    width: 734,
    fontSize: 8,
    headerAlign: "center",
    headerBottomBorder: true,
    cellPadding: 5,
    verticalAlign: "top",
    color: ink,
    headerBackgroundColor: navy,
    headerColor: "#ffffff",
    borderColor: border,
    previewRows: 2,
    rowHeight: 30,
    showBorders: true,
    showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "#", width: 25, visible: true, align: "center" },
      { key: "description", label: "Particulars / Description", width: 156, visible: true, align: "left" },
      { key: "expenseType", label: "Expense Type", width: 104, visible: true, align: "left" },
      { key: "grossAmount", label: "Gross Amount", width: 76, visible: true, align: "right" },
      { key: "netAmount", label: "Net of VAT", width: 73, visible: true, align: "right" },
      { key: "vatPercent", label: "VAT %", width: 45, visible: true, align: "right" },
      { key: "vatAmount", label: "VAT Amount", width: 72, visible: true, align: "right" },
      { key: "ewtPercent", label: "EWT %", width: 45, visible: true, align: "right" },
      { key: "ewtAmount", label: "EWT Amount", width: 70, visible: true, align: "right" },
      { key: "totalAmountDue", label: "Amount to Pay", width: 68, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 30, bottom: 20, left: 30 },
};

export function isLegacyAccountsPayableVoucherLayout(layout: CustomizeReportLayout) {
  return layout.fields.some((item) => item.id === "logo-placeholder" || item.id === "checkVoucherDate") &&
    !layout.fields.some((item) => item.id.startsWith("apv-standard-"));
}

export function getAccountsPayableVoucherTableSetup(tableSetup?: CustomizeReportTableSetup): CustomizeReportTableSetup {
  const defaultTable = AccountsPayableVoucherStandardDocumentPreset.tableSetup!;
  if (!tableSetup) return defaultTable;
  return {
    ...defaultTable,
    ...tableSetup,
    borderSetup: { ...defaultTable.borderSetup, ...tableSetup.borderSetup },
    columns: tableSetup.columns?.length ? tableSetup.columns : defaultTable.columns,
  };
}

export function getAccountsPayableVoucherPostTableTemplate(tableSetup: CustomizeReportTableSetup) {
  const tableWidth = tableSetup.width;
  const tableX = tableSetup.x;
  return `<style>
    .report-page img[src=""] { display:none !important; }
    .apv-after-items { width:${tableWidth}px; margin-left:${tableX}px; font:9px Arial,Helvetica,sans-serif; color:${ink}; }
    .apv-summary { display:flex; justify-content:space-between; gap:20px; margin:5px 0 12px; break-inside:avoid; }
    .apv-words { width:55%; padding:12px 4px; line-height:1.5; overflow-wrap:anywhere; }
    .apv-totals { width:40%; border:1px solid ${border}; border-collapse:collapse; }
    .apv-totals td { border-bottom:1px solid ${border}; padding:4px 7px; }
    .apv-totals td:last-child { text-align:right; font-weight:600; }
    .apv-totals tr:last-child { background:${pale}; color:${navy}; font-weight:700; font-size:12px; }
    .apv-accounting-title { background:${pale}; padding:7px 10px; font-weight:700; }
    .apv-accounting { width:100%; border-collapse:collapse; table-layout:fixed; font-size:8px; }
    .apv-accounting th,.apv-accounting td { border:1px solid ${border}; padding:6px; overflow-wrap:anywhere; }
    .apv-accounting th { background:#f2f7fc; text-align:left; }
    .apv-accounting .number { text-align:right; }
    .apv-accounting thead { display:table-header-group; }
    .apv-accounting tr { break-inside:avoid; }
  </style>
  <div class="apv-after-items">
    <div class="apv-summary">
      <div class="apv-words"><strong>Amount in Words:</strong><br>{{amountInWords}}</div>
      <table class="apv-totals"><tbody>
        <tr><td>Gross Amount</td><td>{{totalGrossWithCurrency}}</td></tr>
        <tr><td>Net of VAT</td><td>{{totalNetWithCurrency}}</td></tr>
        <tr><td>VAT Amount</td><td>{{totalVatWithCurrency}}</td></tr>
        <tr><td>Less: EWT</td><td>{{totalEwtWithCurrency}}</td></tr>
        <tr><td>Total Amount</td><td>{{totalAmountWithCurrency}}</td></tr>
      </tbody></table>
    </div>
    <div class="apv-accounting-title">ACCOUNTING ENTRIES</div>
    <table class="apv-accounting">
      <thead><tr><th style="width:4%">#</th><th style="width:14%">Account Code</th><th style="width:25%">Account Name</th><th style="width:13%">Debit</th><th style="width:13%">Credit</th><th style="width:17%">Project</th><th style="width:14%">Cost Center</th></tr></thead>
      <tbody>{{#each accountingEntries}}<tr><td>{{lineNo}}</td><td>{{accountCode}}</td><td>{{accountTitle}}</td><td class="number">{{debit}}</td><td class="number">{{credit}}</td><td>{{projectName}}</td><td>{{costCenter}}</td></tr>{{/each}}</tbody>
    </table>
  </div>`;
}
