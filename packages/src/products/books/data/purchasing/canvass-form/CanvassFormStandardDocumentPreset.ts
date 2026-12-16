import type { CustomizeReportField, CustomizeReportLayout, CustomizeReportLine } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const pale = "#e3f1fc";
const border = "#c7d7e7";
/** Design-time y of the end-of-report section; the renderer moves it to sit just below the item table. */
const endOffset = 450;
const left = 30;
const contentWidth = 1063;
const right = left + contentWidth;

function field(id: string, label: string, x: number, y: number, width: number, height: number, options: Partial<CustomizeReportField> = {}): CustomizeReportField {
  return {
    id: `cf-${id}`, label, binding: "", type: "text", x,
    y: options.atEndOfReport ? y + endOffset : y, width, height,
    fontSize: 10, align: "left", bold: false, color: ink, visible: true,
    ...options,
  };
}

function line(id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine {
  return {
    id: `cf-${id}`, label: id, x, y: atEndOfReport ? y + endOffset : y,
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

const infoRowY = [184, 204, 224, 244];
const leftBoxWidth = 520;
const rightBoxX = 566;
const rightBoxWidth = right - rightBoxX;

const requestFields: CustomizeReportField[] = [
  ...heading("request-heading", "Request Details", left, 156, leftBoxWidth, 22),
  ...[
    ["requested-by", "Requested By", "requestedBy"],
    ["project", "Project", "projectName"],
    ["purchase-type", "Purchase Type", "purchaseType"],
    ["currency", "Currency", "currency"],
  ].flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, left + 8, infoRowY[index], 120, 18, { value: text, bold: true }),
    field(id, text, left + 132, infoRowY[index], leftBoxWidth - 140, 18, { binding, bold: index === 0 }),
  ]),
];

const canvassFields: CustomizeReportField[] = [
  ...heading("details-heading", "Canvass Details", rightBoxX, 156, rightBoxWidth, 22),
  ...[
    ["date", "Document Date", "documentDate"],
    ["required-before", "Required Before", "requiredBefore"],
    ["pr-po", "PR / PO No.", "prPoNo"],
    ["terms", "Terms of Payment", "termsOfPayment"],
  ].flatMap(([id, text, binding], index) => [
    field(`${id}-label`, `${text} Label`, rightBoxX + 8, infoRowY[index], 130, 18, { value: text, bold: true }),
    field(id, text, rightBoxX + 142, infoRowY[index], rightBoxWidth - 150, 18, { binding, align: "right" }),
  ]),
];

const signatureWidth = contentWidth / 3;
const signatures = [
  ["prepared", "Prepared by:", "preparedBy"],
  ["checked", "Checked by:", "checkedBy"],
  ["approved", "Approved by:", "approvedBy"],
] as const;

const endFields: CustomizeReportField[] = [
  // Blank spacer at the section top keeps a 12px gap between the item table and the end section.
  field("end-spacer", "End Section Spacer", left, 0, 10, 12, { value: "", atEndOfReport: true }),
  ...heading("remarks-heading", "Remarks", left, 12, 640, 22, true),
  field("remarks", "Remarks", left + 8, 38, 624, 46, { binding: "remarks", atEndOfReport: true, verticalAlign: "top" }),
  field("total-band", "Total Background", 686, 12, right - 686, 30, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("total-label", "Total Label", 694, 12, 200, 30, { value: "TOTAL (SELECTED)", color: navy, bold: true, verticalAlign: "middle", atEndOfReport: true }),
  field("total", "Total", 894, 12, right - 902, 30, { binding: "totalAmount", color: navy, bold: true, fontSize: 14, align: "right", verticalAlign: "middle", atEndOfReport: true }),
  field("words", "Amount in Words", 694, 48, right - 702, 36, { binding: "amountInWords", fontSize: 9, atEndOfReport: true, verticalAlign: "top" }),
  ...signatures.flatMap(([id, text, binding], index) => {
    const x = left + index * signatureWidth;
    return [
      field(`${id}-label`, `${text} Label`, x + 8, 102, signatureWidth - 16, 18, { value: text, bold: true, atEndOfReport: true }),
      field(id, text.replace(":", ""), x + 32, 164, signatureWidth - 64, 18, { binding, bold: true, align: "center", atEndOfReport: true }),
    ];
  }),
];

const lines: CustomizeReportLine[] = [
  line("header-rule", left, 100, contentWidth),
  line("request-bottom", left, 268, leftBoxWidth),
  line("details-bottom", rightBoxX, 268, rightBoxWidth),
  line("signatures-top", left, 96, contentWidth, false, true),
  line("signatures-bottom", left, 190, contentWidth, false, true),
  ...[0, 1, 2, 3].map((index) => line(`signatures-divider-${index}`, left + index * signatureWidth, 96, 94, true, true)),
  ...signatures.map(([id], index) => line(`${id}-rule`, left + index * signatureWidth + 32, 160, signatureWidth - 64, false, true)),
];

/** Standard Customized Reports layout for Canvass Form (A4 landscape so the four supplier quotes fit). */
export const CanvassFormStandardDocumentPreset: CustomizeReportLayout = {
  fields: [
    field("logo", "Company Logo", left, 18, 170, 62, { type: "image", binding: "logoImageUrl" }),
    field("company", "Company Name", 230, 16, 663, 24, { binding: "companyName", fontSize: 16, bold: true, color: navy, align: "center" }),
    field("address", "Company Address", 230, 42, 663, 16, { binding: "companyAddress", align: "center", fontSize: 9 }),
    field("tin", "Company TIN", 230, 58, 663, 16, { binding: "companyTinLine", align: "center", fontSize: 9 }),
    field("contact", "Company Contact", 230, 74, 663, 16, { binding: "companyContactLine", align: "center", fontSize: 9 }),
    field("title", "Document Title", left, 112, 500, 34, { binding: "reportTitle", color: navy, bold: true, fontSize: 22 }),
    field("number-label", "Document Number Label", 740, 120, 150, 20, { value: "Canvass Form No.", color: navy, bold: true, fontSize: 11, align: "right" }),
    field("number", "Document Number", 894, 114, right - 894, 30, { binding: "documentNo", color: navy, bold: true, align: "right", fontSize: 17 }),
    ...requestFields,
    ...canvassFields,
    ...endFields,
  ],
  lines,
  pageSetup: { format: "A4", orientation: "landscape", width: 1123, height: 794, headerHeight: 0, footerHeight: 22 },
  tableSetup: {
    x: left, y: 282, width: contentWidth, fontSize: 8, previewRows: 5, rowHeight: 26,
    showBorders: true, showHeader: true, cellPadding: 4,
    // Print only the canvass columns below, not the designer's default voucher columns.
    preserveColumnOrder: true,
    color: ink, headerBackgroundColor: pale, headerColor: navy, borderColor: border,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "prNo", label: "PR No.", width: 58, visible: true, align: "left" },
      { key: "itemCode", label: "Item Code", width: 64, visible: true, align: "left" },
      { key: "description", label: "Description", width: 136, visible: true, align: "left" },
      { key: "uom", label: "UOM", width: 36, visible: true, align: "center" },
      { key: "qty", label: "Qty", width: 42, visible: true, align: "right" },
      { key: "moq", label: "MOQ", width: 42, visible: true, align: "right" },
      { key: "supplier1", label: "Supplier 1", width: 80, visible: true, align: "left" },
      { key: "cost1", label: "Cost 1", width: 58, visible: true, align: "right" },
      { key: "supplier2", label: "Supplier 2", width: 80, visible: true, align: "left" },
      { key: "cost2", label: "Cost 2", width: 58, visible: true, align: "right" },
      { key: "supplier3", label: "Supplier 3", width: 80, visible: true, align: "left" },
      { key: "cost3", label: "Cost 3", width: 58, visible: true, align: "right" },
      { key: "supplier4", label: "Supplier 4", width: 80, visible: true, align: "left" },
      { key: "cost4", label: "Cost 4", width: 58, visible: true, align: "right" },
      { key: "selectedSupplier", label: "Selected", width: 68, visible: true, align: "left" },
      { key: "totalCost", label: "Total", width: 65, visible: true, align: "right" },
    ],
  },
  marginSetup: { visible: true, top: 22, right: 28, bottom: 24, left: 28 },
};
