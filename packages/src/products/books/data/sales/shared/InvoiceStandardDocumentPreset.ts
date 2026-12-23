import type { CustomizeReportField, CustomizeReportLayout, CustomizeReportLine } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const pale = "#e3f1fc";
const border = "#c7d7e7";
/** Design-time y of the end-of-report section; the renderer moves it to sit just below the item table. */
const endOffset = 500;

function field(id: string, label: string, x: number, y: number, width: number, height: number, options: Partial<CustomizeReportField> = {}): CustomizeReportField {
  return {
    id: `invoice-${id}`, label, binding: "", type: "text", x,
    y: options.atEndOfReport ? y + endOffset : y, width, height,
    fontSize: 10, align: "left", bold: false, color: ink, visible: true,
    ...options,
  };
}

function line(id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine {
  return {
    id: `invoice-${id}`, label: id, x, y: atEndOfReport ? y + endOffset : y,
    length, thickness: 1, orientation: vertical ? "vertical" : "horizontal",
    color: border, visible: true, atEndOfReport,
  };
}

/** Pale heading band with its text inset 8px and centered vertically. */
function heading(id: string, text: string, x: number, y: number, width: number, height: number, atEndOfReport = false): CustomizeReportField[] {
  return [
    field(`${id}-band`, `${text} Background`, x, y, width, height, { value: "", backgroundColor: pale, atEndOfReport, zIndex: 0 }),
    field(id, `${text} Heading`, x + 8, y, width - 16, height, { value: text, color: navy, bold: true, verticalAlign: "middle", atEndOfReport }),
  ];
}

const infoRowY = [196, 218, 240, 262];

const customerFields: CustomizeReportField[] = [
  ...heading("customer-heading", "Bill To", 34, 166, 470, 24),
  ...[
    ["customer-name", "Customer", "partyName"],
    ["customer-address", "Address", "partyAddress"],
    ["customer-contact", "Contact Person", "contactPerson"],
    ["customer-style", "Business Style", "businessStyle"],
  ].flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, 42, infoRowY[index], 110, 18, { value: text, bold: true }),
    field(id, text, 156, infoRowY[index], 344, 18, { binding, bold: index === 0 }),
  ]),
];

const invoiceInfoFields: CustomizeReportField[] = [
  ...heading("details-heading", "Invoice Details", 520, 166, 246, 24),
  ...[
    ["date", "Date", "documentDate"],
    ["due-date", "Due Date", "dueDate"],
    ["terms", "Terms", "terms"],
    ["reference", "PO / Ref. No.", "referenceNo"],
  ].flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, 528, infoRowY[index], 90, 18, { value: text, bold: true }),
    field(id, text, 620, infoRowY[index], 138, 18, { binding, align: "right" }),
  ]),
];

const summaryRows = [
  ["gross", "Gross Amount", "grossAmount"],
  ["discount", "Less: Discount", "discountAmount"],
  ["net-of-vat", "Net of VAT", "netOfVatAmount"],
  ["vat", "VAT", "vatAmount"],
  ["ewt", "Less: Withholding Tax", "ewtAmount"],
] as const;

const endFields: CustomizeReportField[] = [
  // Blank spacer at the section top keeps a 12px gap between the item table and the end section.
  field("end-spacer", "End Section Spacer", 34, 0, 10, 12, { value: "", atEndOfReport: true }),
  ...heading("words-heading", "Amount in Words", 34, 12, 352, 22, true),
  field("words", "Amount in Words", 42, 38, 344, 40, { binding: "amountInWords", atEndOfReport: true, verticalAlign: "top" }),
  ...heading("remarks-heading", "Remarks", 34, 86, 352, 22, true),
  field("remarks", "Remarks", 42, 112, 344, 52, { binding: "remarks", atEndOfReport: true, verticalAlign: "top" }),
  ...heading("summary-heading", "Summary", 408, 12, 358, 22, true),
  ...summaryRows.flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, 416, 40 + index * 22, 170, 18, { value: text, atEndOfReport: true }),
    field(id, text, 610, 40 + index * 22, 148, 18, { binding, align: "right", atEndOfReport: true }),
  ]),
  field("total-band", "Total Amount Due Background", 408, 152, 358, 30, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("total-label", "Total Amount Due Label", 416, 152, 170, 30, { value: "TOTAL AMOUNT DUE", color: navy, bold: true, verticalAlign: "middle", atEndOfReport: true }),
  field("total", "Total Amount Due", 590, 152, 168, 30, { binding: "totalAmount", color: navy, bold: true, fontSize: 14, align: "right", verticalAlign: "middle", atEndOfReport: true }),
  field("prepared-label", "Prepared By Label", 42, 202, 340, 18, { value: "Prepared by:", bold: true, atEndOfReport: true }),
  field("prepared", "Prepared By", 60, 266, 300, 18, { binding: "preparedBy", bold: true, align: "center", atEndOfReport: true }),
  field("received-label", "Received By Label", 408, 202, 350, 18, { value: "Received by:", bold: true, atEndOfReport: true }),
  field("received-note", "Received Note", 408, 220, 350, 16, { value: "Received the above goods / services in good order and condition.", fontSize: 8, atEndOfReport: true }),
  field("received", "Received By", 426, 266, 300, 18, { value: "Signature over Printed Name / Date", fontSize: 8, align: "center", atEndOfReport: true }),
  field("footer", "Footer", 34, 300, 732, 18, { binding: "footerText", fontSize: 9, atEndOfReport: true }),
];

const lines: CustomizeReportLine[] = [
  line("header-rule", 34, 108, 732),
  line("customer-bottom", 34, 286, 470),
  line("details-bottom", 520, 286, 246),
  line("signatures-top", 34, 196, 732, false, true),
  line("signatures-bottom", 34, 290, 732, false, true),
  line("signatures-left", 34, 196, 94, true, true),
  line("signatures-middle", 400, 196, 94, true, true),
  line("signatures-right", 766, 196, 94, true, true),
  line("prepared-rule", 60, 262, 300, false, true),
  line("received-rule", 426, 262, 300, false, true),
];

/** Standard Customized Reports layout of Sales Invoice and Billing Invoice, and the base of the Service Invoice layout. */
export function createInvoiceStandardDocumentPreset(documentNoLabel: string): CustomizeReportLayout {
  return {
    fields: [
      field("logo", "Company Logo", 34, 22, 185, 62, { type: "image", binding: "logoImageUrl" }),
      field("company", "Company Name", 222, 20, 350, 24, { binding: "companyName", fontSize: 16, bold: true, color: navy, align: "center" }),
      field("address", "Company Address", 222, 46, 350, 16, { binding: "companyAddress", align: "center", fontSize: 9 }),
      field("tin", "Company TIN", 222, 62, 350, 16, { binding: "companyTinLine", align: "center", fontSize: 9 }),
      field("contact", "Company Contact", 222, 78, 350, 16, { binding: "companyContactLine", align: "center", fontSize: 9 }),
      field("title", "Document Title", 34, 120, 420, 36, { binding: "reportTitle", color: navy, bold: true, fontSize: 24 }),
      field("number-label", "Document Number Label", 456, 128, 140, 20, { value: documentNoLabel, color: navy, bold: true, fontSize: 11, align: "right" }),
      field("number", "Document Number", 600, 122, 166, 30, { binding: "documentNo", color: navy, bold: true, align: "right", fontSize: 17 }),
      ...customerFields,
      ...invoiceInfoFields,
      ...endFields,
    ],
    lines,
    pageSetup: { format: "A4", orientation: "portrait", width: 794, height: 1123, headerHeight: 0, footerHeight: 32 },
    tableSetup: {
      x: 34, y: 300, width: 732, fontSize: 9, previewRows: 5, rowHeight: 30,
      showBorders: true, showHeader: true, cellPadding: 5,
      // Print only the invoice columns below, not the designer's default voucher columns.
      preserveColumnOrder: true,
      color: ink, headerBackgroundColor: pale, headerColor: navy, borderColor: border,
      borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
      columns: [
        { key: "lineNo", label: "#", width: 28, visible: true, align: "center" },
        { key: "itemCode", label: "Item Code", width: 80, visible: true, align: "left" },
        { key: "description", label: "Description", width: 214, visible: true, align: "left" },
        { key: "uom", label: "UOM", width: 46, visible: true, align: "center" },
        { key: "qty", label: "Qty", width: 54, visible: true, align: "right" },
        { key: "unitPrice", label: "Unit Price", width: 80, visible: true, align: "right" },
        { key: "discountAmount", label: "Discount", width: 70, visible: true, align: "right" },
        { key: "vatAmount", label: "VAT", width: 70, visible: true, align: "right" },
        { key: "amount", label: "Amount", width: 90, visible: true, align: "right" },
      ],
    },
    marginSetup: { visible: true, top: 24, right: 28, bottom: 28, left: 28 },
  };
}

export const SalesInvoiceStandardDocumentPreset = createInvoiceStandardDocumentPreset("Sales Invoice No.");
export const BillingInvoiceStandardDocumentPreset = createInvoiceStandardDocumentPreset("Billing Invoice No.");
/** Service Invoice item column that prints the service name with its particulars below. */
export const ServiceInvoiceDetailsColumnKey = "serviceDetails";

/** Extra height of the Service Invoice customer and details blocks compared with the shared layout. */
const serviceInfoHeight = 44;
/** Extra height of the Service Invoice end section above the signatures: the sales breakdown block. */
const serviceBreakdownHeight = 98;
const serviceRowY = [...infoRowY, 284, 306];

const serviceCustomerFields: CustomizeReportField[] = [
  ...heading("customer-heading", "Bill To", 34, 166, 470, 24),
  // The address takes two rows, so a long address wraps instead of being cut off.
  ...([
    ["customer-name", "Customer", "partyName", 0, 18],
    ["customer-tin", "TIN", "customerTin", 1, 18],
    ["customer-address", "Address", "partyAddress", 2, 40],
    ["customer-contact", "Contact Person", "contactPerson", 4, 18],
    ["customer-style", "Business Style", "businessStyle", 5, 18],
  ] as const).flatMap(([id, text, binding, row, height]) => [
    field(`${id}-label`, `${text} Label`, 42, serviceRowY[row], 110, 18, { value: text, bold: true }),
    field(id, text, 156, serviceRowY[row], 344, height, { binding, bold: row === 0 }),
  ]),
];

const servicePeriodFields: CustomizeReportField[] = ([
  ["date-from", "Date From", "serviceDateFrom", 4],
  ["date-to", "Date To", "serviceDateTo", 5],
] as const).flatMap(([id, text, binding, row]) => [
  field(`${id}-label`, `${text} Label`, 528, serviceRowY[row], 90, 18, { value: text, bold: true }),
  field(id, text, 620, serviceRowY[row], 138, 18, { binding, align: "right" }),
]);

const serviceBreakdownRows = [
  ["vatable-sales", "VATable Sales", "vatableSales"],
  ["breakdown-vat", "VAT Amount", "vatAmount"],
  ["zero-rated-sales", "Zero-Rated Sales", "zeroRatedSales"],
  ["vat-exempt-sales", "VAT-Exempt Sales", "vatExemptSales"],
] as const;

const serviceSummaryRows = [
  ["sales-vat-inclusive", "Sales (VAT Inc.)", "salesVatInclusive"],
  ["less-vat", "Less: VAT", "vatAmount"],
  ["sales-net-of-vat", "Total", "salesNetOfVat"],
  ["discount", "Less: Discount (SC/PWD/NAAC)", "discountAmount"],
  ["ewt", "Less: EWT", "ewtAmount"],
  ["add-vat", "Add VAT", "vatAmount"],
] as const;

/** EIS footnotes. Each company types its own certificate details after the labels in Customize Report. */
const serviceFootnotes = [
  ["footnote-certificate", "Acknowledgement Certificate"],
  ["footnote-date-issued", "Date Issued"],
  ["footnote-series-range", "Series Range"],
] as const;

const serviceEndFields: CustomizeReportField[] = [
  ...endFields.filter((item) => ["invoice-end-spacer", "invoice-words-heading-band", "invoice-words-heading", "invoice-words", "invoice-summary-heading-band", "invoice-summary-heading"].includes(item.id)),
  ...heading("breakdown-heading", "Sales Breakdown", 34, 86, 352, 22, true),
  ...serviceBreakdownRows.flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, 42, 112 + index * 22, 170, 18, { value: text, atEndOfReport: true }),
    field(id, text, 230, 112 + index * 22, 148, 18, { binding, align: "right", atEndOfReport: true }),
  ]),
  ...heading("remarks-heading", "Remarks", 34, 208, 352, 22, true),
  field("remarks", "Remarks", 42, 234, 344, 52, { binding: "remarks", atEndOfReport: true, verticalAlign: "top" }),
  ...serviceSummaryRows.flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, 416, 40 + index * 22, 190, 18, { value: text, atEndOfReport: true }),
    field(id, text, 610, 40 + index * 22, 148, 18, { binding, align: "right", atEndOfReport: true }),
  ]),
  ...endFields.filter((item) => item.id.startsWith("invoice-total")).map((item) => ({ ...item, y: item.y + 24 })),
  ...endFields
    .filter((item) => item.id.startsWith("invoice-prepared") || item.id.startsWith("invoice-received"))
    .map((item) => ({ ...item, y: item.y + serviceBreakdownHeight })),
  ...serviceFootnotes.map(([id, text], index) =>
    field(id, `${text} Footnote`, 34, 396 + index * 15, 732, 14, { value: `${text}: `, fontSize: 8, atEndOfReport: true })),
];

/** Service Invoice: the shared invoice layout plus the customer TIN, service period, sales breakdown, and EIS footnotes. */
function createServiceInvoiceStandardDocumentPreset(): CustomizeReportLayout {
  const base = createInvoiceStandardDocumentPreset("Service Invoice No.");
  const sharedFieldIds = new Set([...customerFields, ...invoiceInfoFields, ...endFields].map((item) => item.id));

  return {
    ...base,
    fields: [
      ...base.fields
        .filter((item) => !sharedFieldIds.has(item.id))
        .map((item) => (item.id === "invoice-contact" ? { ...item, binding: "companyTelephoneLine" } : item)),
      ...serviceCustomerFields,
      ...invoiceInfoFields,
      ...servicePeriodFields,
      ...serviceEndFields.map((item) => ({ ...item, y: item.y + serviceInfoHeight })),
    ],
    lines: base.lines.map((item) => {
      if (item.atEndOfReport) return { ...item, y: item.y + serviceInfoHeight + serviceBreakdownHeight };
      return item.id === "invoice-header-rule" ? item : { ...item, y: item.y + serviceInfoHeight };
    }),
    tableSetup: base.tableSetup && {
      ...base.tableSetup,
      y: base.tableSetup.y + serviceInfoHeight,
      columns: base.tableSetup.columns.map((column) => (column.key === "description" ? { ...column, key: ServiceInvoiceDetailsColumnKey } : column)),
    },
  };
}

export const ServiceInvoiceStandardDocumentPreset = createServiceInvoiceStandardDocumentPreset();
