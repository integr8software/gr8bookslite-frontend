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
  field("apv-standard-logo", "Company Logo", 28, 28, 225, 50, { type: "image", binding: "logoImageUrl" }),
  field("apv-standard-company", "Company Name", 286, 28, 460, 18, { binding: "companyName", fontSize: 14, bold: true }),
  field("apv-standard-address", "Company Address", 286, 49, 460, 30, { binding: "companyAddress", fontSize: 9 }),
  field("apv-standard-tin", "Company TIN", 286, 94, 460, 14, { binding: "companyTinLine", fontSize: 9 }),
  field("apv-standard-contact", "Company Contact", 286, 79, 460, 14, { binding: "companyContactLine", fontSize: 9 }),
  field("apv-standard-title", "Document Title", 28, 126, 510, 36, { binding: "reportTitle", fontSize: 27, bold: true, color: navy }),
  field("apv-standard-subtitle", "Document Subtitle", 29, 164, 480, 16, { binding: "documentSubtitle", fontSize: 11, color: ink }),
  field("apv-standard-card-background", "Document Information Background", 540, 118, 226, 82, { value: "", backgroundColor: "#edf3fb", zIndex: 0 }),
  field("apv-standard-number-label", "APV Number Label", 552, 126, 50, 17, { value: "APV No.", fontSize: 10, bold: true }),
  field("apv-standard-number", "APV Number", 608, 123, 146, 23, { binding: "documentNo", fontSize: 16, bold: true, color: navy }),
  field("apv-standard-date-label", "APV Date Label", 552, 153, 50, 17, { value: "Date", fontSize: 10, bold: true }),
  field("apv-standard-date", "APV Date", 608, 152, 146, 18, { binding: "documentDate", fontSize: 10 }),
  field("apv-standard-status-label", "Status Label", 552, 178, 50, 17, { value: "Status", fontSize: 10, bold: true }),
  field("apv-standard-status", "Status", 608, 175, 146, 22, { binding: "status", backgroundColor: "#d8ecff", align: "center", bold: true, color: "#1786d1", fontSize: 11 }),
  field("apv-standard-supplier-heading", "Supplier Section", 28, 205, 362, 23, { value: "", fontSize: 1, backgroundColor: pale, zIndex: 0 }),
  field("apv-standard-supplier-heading-text", "Supplier Section Heading", 38, 211, 342, 14, { value: "SUPPLIER INFORMATION", fontSize: 11, color: navy, bold: true }),
  field("apv-standard-transaction-heading", "Transaction Section", 403, 205, 363, 23, { value: "", fontSize: 1, backgroundColor: pale, zIndex: 0 }),
  field("apv-standard-transaction-heading-text", "Transaction Section Heading", 413, 211, 343, 14, { value: "TRANSACTION DETAILS", fontSize: 11, color: navy, bold: true }),
];

const supplierRows = [
  ["Supplier", "partyName", 233, 18],
  ["Address", "address", 257, 18],
  ["Contact Person", "contactPerson", 281, 18],
  ["Contact No.", "contactNo", 305, 18],
] as const;
for (const [label, binding, y, height] of supplierRows) {
  fields.push(field(`apv-standard-supplier-${binding}-label`, `${label} Label`, 38, y, 125, 16, { value: label, fontSize: 11, bold: true }));
  fields.push(field(`apv-standard-supplier-${binding}`, label, 173, y, 207, height, { binding, fontSize: 11, verticalAlign: "top" }));
}

const transactionRows = [
  ["Supplier Invoice No.", "supplierInvoiceNo", 233],
  ["Invoice Date", "supplierInvoiceDate", 257],
  ["Due Date", "dueDate", 281],
  ["Currency / Rate", "currencyDetails", 305],
] as const;
for (const [label, binding, y] of transactionRows) {
  fields.push(field(`apv-standard-${binding}-label`, `${label} Label`, 413, y, 125, 16, { value: label, fontSize: 11, bold: true }));
  fields.push(field(`apv-standard-${binding}`, label, 548, y, 207, 18, { binding, fontSize: 11 }));
}

fields.push(
  field("apv-standard-notes-label", "Remarks / Notes Label", 38, 0, 200, 16, { value: "Remarks / Notes:", fontSize: 10, bold: true, atEndOfReport: true }),
  field("apv-standard-notes-background", "Notes Background", 29, 18, 737, 45, { value: "", backgroundColor: "#f6f8fb", atEndOfReport: true, zIndex: 0 }),
  field("apv-standard-notes", "Remarks", 38, 24, 719, 33, { binding: "remarks", fontSize: 10, verticalAlign: "top", atEndOfReport: true }),
  field("apv-standard-prepared-heading", "Prepared By Label", 29, 75, 173, 24, { value: "Prepared by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("apv-standard-verified-heading", "Verified By Label", 202, 75, 175, 24, { value: "Verified by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("apv-standard-approved-heading", "Approved By Label", 377, 75, 175, 24, { value: "Approved by:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("apv-standard-reference-heading", "PR Reference Label", 552, 75, 214, 24, { value: "PR Reference No.:", fontSize: 10, backgroundColor: "#eef3fb", bold: true, atEndOfReport: true, zIndex: 0 }),
  field("apv-standard-prepared", "Prepared by", 38, 143, 155, 17, { binding: "preparedBy", fontSize: 10, bold: true, atEndOfReport: true }),
  field("apv-standard-verified", "Verified by", 213, 143, 155, 17, { binding: "verifiedBy", fontSize: 10, bold: true, atEndOfReport: true }),
  field("apv-standard-approved", "Approved by", 388, 143, 155, 17, { binding: "approvedBy", fontSize: 10, bold: true, atEndOfReport: true }),
  field("apv-standard-reference-number", "PR Reference Number", 574, 104, 170, 28, { binding: "referenceNo", align: "center", bold: true, color: navy, fontSize: 18, atEndOfReport: true }),
  field("apv-standard-footer-company", "Footer Company", 29, 231, 220, 38, { binding: "companyName", fontSize: 15, color: navy, bold: true, atEndOfReport: true }),
  field("apv-standard-footer-contact", "Footer Contact", 286, 237, 250, 18, { binding: "telephoneNo", fontSize: 11, color: navy, align: "center", atEndOfReport: true }),
  field("apv-standard-footer-site", "Footer Website", 604, 237, 162, 18, { binding: "companyWebsite", fontSize: 10, color: navy, align: "right", atEndOfReport: true }),
);

const lines: CustomizeReportLine[] = [
  ...[28, 403].flatMap((x, index) => {
    const width = index === 0 ? 362 : 363;
    const dividerX = index === 0 ? 166 : 541;
    const id = index === 0 ? "apv-supplier-panel" : "apv-transaction-panel";
    const bottom = 205 + 23 + 4 * 24;
    return [
      line(id + "-top", x, 205, width),
      line(id + "-bottom", x, bottom, width),
      line(id + "-left", x, 205, bottom - 205 + 1, true),
      line(id + "-right", x + width - 1, 205, bottom - 205 + 1, true),
      ...[0, 1, 2, 3].map((row) => line(id + "-row-" + row, x, 228 + row * 24, width)),
      line(id + "-divider", dividerX, 228, 96, true),
    ];
  }),
  ...[
    line("apv-document-box-top", 540, 118, 226),
    line("apv-document-box-bottom", 540, 199, 226),
    line("apv-document-box-left", 540, 118, 82, true),
    line("apv-document-box-right", 765, 118, 82, true),
    line("apv-notes-box-top", 29, 18, 737, false, true),
    line("apv-notes-box-bottom", 29, 62, 737, false, true),
    line("apv-notes-box-left", 29, 18, 45, true, true),
    line("apv-notes-box-right", 765, 18, 45, true, true),
  ],
  line("apv-standard-signatures-top", 29, 75, 737, false, true),
  line("apv-standard-signatures-bottom", 29, 206, 737, false, true),
  line("apv-standard-signatures-left", 29, 75, 132, true, true),
  line("apv-standard-signatures-one", 202, 75, 132, true, true),
  line("apv-standard-signatures-two", 377, 75, 132, true, true),
  line("apv-standard-signatures-three", 552, 75, 132, true, true),
  line("apv-standard-signatures-right", 765, 75, 132, true, true),
  line("apv-standard-signatures-heading-divider", 29, 99, 737, false, true),
  line("apv-standard-prepared-signature", 40, 135, 150, false, true),
  line("apv-standard-verified-signature", 215, 135, 150, false, true),
  line("apv-standard-approved-signature", 390, 135, 150, false, true),
  line("apv-standard-footer-rule", 29, 221, 737, false, true),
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
    footerHeight: 92,
    showSectionGuides: false,
  },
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
      { key: "lineNo", label: "No.", width: 36, visible: true, align: "center" },
      { key: "description", label: "Particulars / Description", width: 145, visible: true, align: "left" },
      { key: "expenseType", label: "Expense Type", width: 110, visible: true, align: "left" },
      { key: "grossAmount", label: "Gross Amount", width: 86, visible: true, align: "right" },
      { key: "netAmount", label: "Net of VAT", width: 86, visible: true, align: "right" },
      { key: "vatAmount", label: "VAT Amount", width: 80, visible: true, align: "right" },
      { key: "ewtAmount", label: "EWT Amount", width: 80, visible: true, align: "right" },
      { key: "totalAmountDue", label: "Amount to Pay", width: 114, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 28, bottom: 28, left: 28 },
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
