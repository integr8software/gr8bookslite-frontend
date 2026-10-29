import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#12305f";
const blue = "#1786d1";
const ink = "#111827";
const border = "#b9cde0";
const endOffset = 614;
const panelTop = 205;
const panelHeadingHeight = 23;
const panelRowHeight = 24;
const pageWidth = 794;
const contentX = 29;
const contentWidth = 737;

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
    fontSize: 10,
    align: "left",
    bold: false,
    color: ink,
    visible: true,
    ...options,
    ...(options.atEndOfReport ? { y: y + endOffset } : {}),
  };
}

function line(
  id: string,
  label: string,
  x: number,
  y: number,
  length: number,
  orientation: CustomizeReportLine["orientation"],
  color = border,
  atEndOfReport = false,
): CustomizeReportLine {
  return {
    id,
    label,
    x,
    y: atEndOfReport ? y + endOffset : y,
    length,
    thickness: 1,
    orientation,
    color,
    visible: true,
    atEndOfReport,
    zIndex: 2,
  };
}

function detailPanel(
  id: string,
  title: string,
  x: number,
  width: number,
  labelX: number,
  valueX: number,
  rows: Array<{ id: string; label: string; binding: string }>,
): CustomizeReportField[] {
  const labelWidth = valueX - labelX - 10;
  const valueWidth = x + width - valueX - 10;

  return [
    field(id + "-background", title + " Background", x, panelTop, width, panelHeadingHeight, {
      value: "",
      fontSize: 1,
      backgroundColor: "#e2effb",
      zIndex: 0,
    }),
    field(id + "-heading", title + " Heading", x + 10, panelTop + 6, width - 20, 14, {
      value: title,
      fontSize: 11,
      color: navy,
      bold: true,
    }),
    ...rows.flatMap((row, index) => {
      const y = panelTop + panelHeadingHeight + index * panelRowHeight + 5;
      return [
        field(id + "-" + row.id + "-label", row.label + " Label", labelX, y, labelWidth, 16, {
          value: row.label,
          fontSize: 11,
          bold: true,
        }),
        field(id + "-" + row.id, row.label, valueX, y, valueWidth, 18, {
          binding: row.binding,
          type: row.binding === "deliveryDate" ? "date" : "text",
          fontSize: 11,
        }),
      ];
    }),
  ];
}

function detailPanelLines(id: string, x: number, width: number, dividerX: number): CustomizeReportLine[] {
  const bottom = panelTop + panelHeadingHeight + 4 * panelRowHeight;
  return [
    line(id + "-top", id + " Top Border", x, panelTop, width, "horizontal"),
    line(id + "-bottom", id + " Bottom Border", x, bottom, width, "horizontal"),
    line(id + "-left", id + " Left Border", x, panelTop, bottom - panelTop + 1, "vertical"),
    line(id + "-right", id + " Right Border", x + width - 1, panelTop, bottom - panelTop + 1, "vertical"),
    ...[0, 1, 2, 3].map((row) =>
      line(id + "-row-" + row, id + " Row Divider " + (row + 1), x, panelTop + panelHeadingHeight + row * panelRowHeight, width, "horizontal"),
    ),
    line(id + "-label-divider", id + " Label Divider", dividerX, panelTop + panelHeadingHeight, 4 * panelRowHeight, "vertical"),
  ];
}

function boxLines(
  id: string,
  label: string,
  x: number,
  y: number,
  width: number,
  height: number,
  atEndOfReport = false,
): CustomizeReportLine[] {
  return [
    line(id + "-top", label + " Top Border", x, y, width, "horizontal", border, atEndOfReport),
    line(id + "-bottom", label + " Bottom Border", x, y + height - 1, width, "horizontal", border, atEndOfReport),
    line(id + "-left", label + " Left Border", x, y, height, "vertical", border, atEndOfReport),
    line(id + "-right", label + " Right Border", x + width - 1, y, height, "vertical", border, atEndOfReport),
  ];
}

const fields: CustomizeReportField[] = [
  field("po-standard-logo", "Company Logo", 28, 28, 225, 50, { type: "image", binding: "logoImageUrl" }),
  field("po-standard-company", "Company Name", 286, 28, 460, 18, { binding: "companyName", fontSize: 14, bold: true }),
  field("po-standard-address", "Company Address", 286, 49, 460, 30, { binding: "companyAddress", fontSize: 9 }),
  field("po-standard-contact", "Company Contact", 286, 79, 460, 14, { binding: "companyContactLine", fontSize: 9 }),
  field("po-standard-tin", "Company TIN", 286, 94, 460, 14, { binding: "companyTinLine", fontSize: 9 }),
  field("po-standard-title", "Document Title", 28, 126, 510, 36, { binding: "reportTitle", fontSize: 27, color: navy, bold: true }),
  field("po-standard-subtitle", "Document Subtitle", 29, 164, 480, 16, {
    value: "Purchase order for goods or services from the supplier.",
    fontSize: 11,
  }),
  field("po-standard-card-background", "Document Information Background", 540, 118, 226, 82, {
    value: "",
    backgroundColor: "#edf3fb",
    zIndex: 0,
  }),
  field("po-standard-number-label", "PO Number Label", 552, 126, 50, 17, { value: "PO No.", fontSize: 10, bold: true }),
  field("po-standard-number", "PO Number", 608, 123, 146, 23, { binding: "documentNo", fontSize: 16, color: navy, bold: true }),
  field("po-standard-date-label", "Date Label", 552, 153, 50, 17, { value: "Date", fontSize: 10, bold: true }),
  field("po-standard-date", "PO Date", 608, 152, 146, 18, { binding: "documentDate", fontSize: 10 }),
  field("po-standard-status-label", "Status Label", 552, 178, 50, 17, { value: "Status", fontSize: 10, bold: true }),
  field("po-standard-status", "Status", 608, 175, 146, 22, {
    binding: "status",
    fontSize: 11,
    color: blue,
    backgroundColor: "#d8ecff",
    align: "center",
    bold: true,
  }),
  ...detailPanel("po-supplier-panel", "SUPPLIER INFORMATION", 28, 362, 38, 173, [
    { id: "supplier", label: "Supplier", binding: "partyName" },
    { id: "contact-person", label: "Contact Person", binding: "contactPerson" },
    { id: "contact-number", label: "Contact No.", binding: "contactNo" },
    { id: "project", label: "Project / RC", binding: "projectName" },
  ]),
  ...detailPanel("po-transaction-panel", "TRANSACTION DETAILS", 403, 363, 413, 548, [
    { id: "purchase-type", label: "Purchase Type", binding: "purchaseType" },
    { id: "delivery-date", label: "Delivery Date", binding: "deliveryDate" },
    { id: "payment-terms", label: "Payment Terms", binding: "termsOfPayment" },
    { id: "currency", label: "Currency", binding: "currency" },
  ]),
  field("po-standard-notes-label", "Remarks / Purpose Label", contentX + 9, 0, 190, 16, {
    value: "Remarks / Purpose:",
    fontSize: 10,
    bold: true,
    atEndOfReport: true,
  }),
  field("po-standard-notes-background", "Remarks Background", contentX, 18, contentWidth, 45, {
    value: "",
    backgroundColor: "#f6f8fb",
    atEndOfReport: true,
    zIndex: 0,
  }),
  field("po-standard-notes", "Remarks / Purpose", contentX + 9, 24, contentWidth - 18, 33, {
    binding: "remarks",
    fontSize: 10,
    atEndOfReport: true,
  }),
  field("po-standard-prepared-label", "Prepared By Label", 29, 75, 173, 24, {
    value: "Prepared by:",
    fontSize: 10,
    backgroundColor: "#eef3fb",
    bold: true,
    atEndOfReport: true,
    zIndex: 0,
  }),
  field("po-standard-reviewed-label", "Reviewed By Label", 202, 75, 175, 24, {
    value: "Reviewed by:",
    fontSize: 10,
    backgroundColor: "#eef3fb",
    bold: true,
    atEndOfReport: true,
    zIndex: 0,
  }),
  field("po-standard-approved-label", "Approved By Label", 377, 75, 175, 24, {
    value: "Approved by:",
    fontSize: 10,
    backgroundColor: "#eef3fb",
    bold: true,
    atEndOfReport: true,
    zIndex: 0,
  }),
  field("po-standard-reference-heading", "Reference Number Label", 552, 75, 214, 24, {
    value: "Reference No.:",
    fontSize: 10,
    backgroundColor: "#eef3fb",
    bold: true,
    atEndOfReport: true,
    zIndex: 0,
  }),
  field("po-standard-prepared", "Prepared By", 38, 143, 155, 17, {
    binding: "preparedBy",
    fontSize: 10,
    bold: true,
    atEndOfReport: true,
  }),
  field("po-standard-reviewed", "Reviewed By", 213, 143, 155, 17, {
    binding: "reviewedBy",
    fontSize: 10,
    bold: true,
    atEndOfReport: true,
  }),
  field("po-standard-approved", "Approved By", 388, 143, 155, 17, {
    binding: "approvedBy",
    fontSize: 10,
    bold: true,
    atEndOfReport: true,
  }),
  field("po-standard-reference-number", "Reference Number", 574, 104, 170, 28, {
    binding: "documentNo",
    fontSize: 18,
    color: navy,
    align: "center",
    bold: true,
    atEndOfReport: true,
  }),
  field("po-standard-footer-company", "Footer Company Name", 29, 231, 220, 38, {
    binding: "companyName",
    fontSize: 15,
    color: navy,
    bold: true,
    atEndOfReport: true,
  }),
  field("po-standard-footer-contact", "Footer Contact Number", 286, 237, 250, 18, {
    binding: "telephoneNo",
    fontSize: 11,
    color: navy,
    align: "center",
    atEndOfReport: true,
  }),
  field("po-standard-footer-site", "Footer Website", 604, 237, 162, 18, {
    binding: "companyWebsite",
    fontSize: 10,
    color: navy,
    align: "right",
    atEndOfReport: true,
  }),
];

const lines: CustomizeReportLine[] = [
  ...detailPanelLines("po-supplier-panel", 28, 362, 166),
  ...detailPanelLines("po-transaction-panel", 403, 363, 541),
  ...boxLines("po-document-box", "PO number and status", 540, 118, 226, 82),
  ...boxLines("po-notes-box", "Remarks / Purpose", contentX, 18, contentWidth, 45, true),
  line("po-signatures-top", "Signature Table Top Border", 29, 75, 737, "horizontal", border, true),
  line("po-signatures-bottom", "Signature Table Bottom Border", 29, 206, 737, "horizontal", border, true),
  line("po-signatures-left", "Signature Table Left Border", 29, 75, 132, "vertical", border, true),
  line("po-signatures-right", "Signature Table Right Border", 765, 75, 132, "vertical", border, true),
  line("po-signatures-heading-divider", "Signature Heading Divider", 29, 99, 737, "horizontal", border, true),
  ...[202, 377, 552].map((x, index) =>
    line("po-signatures-column-" + (index + 1), "Signature Column Divider " + (index + 1), x, 75, 132, "vertical", border, true),
  ),
  ...[40, 215, 390].map((x, index) =>
    line("po-signatures-rule-" + (index + 1), "Signature Rule " + (index + 1), x, 135, 150, "horizontal", "#94a3b8", true),
  ),
  line("po-footer-rule", "Footer Divider", 29, 221, 737, "horizontal", border, true),
];

export const PurchaseOrderStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: {
    format: "A4",
    orientation: "portrait",
    width: pageWidth,
    height: 1123,
    headerHeight: 104,
    footerHeight: 92,
    showSectionGuides: false,
  },
  tableSetup: {
    x: contentX,
    y: 340,
    width: contentWidth,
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
    preserveColumnOrder: true,
    footerRow: {
      label: "*** Nothing Follows ***",
      labelColSpan: 5,
      labelAlign: "left",
      cells: { unitCost: "tableTotalLabel", amount: "tableTotalAmount" },
      backgroundColor: "#eef3fb",
    },
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "lineNo", label: "No.", width: 36, visible: true, align: "center" },
      { key: "itemCode", label: "Item Code", width: 78, visible: true, align: "left" },
      { key: "description", label: "Description", width: 145, visible: true, align: "left" },
      { key: "uom", label: "UOM", width: 50, visible: true, align: "center" },
      { key: "qty", label: "Qty", width: 42, visible: true, align: "right" },
      { key: "unitCost", label: "Unit Price", width: 90, visible: true, align: "right" },
      { key: "amount", label: "Amount", width: 92, visible: true, align: "right" },
      { key: "costCenter", label: "Cost Center / RC", width: 120, visible: true, align: "left" },
      { key: "remarks", label: "Remarks", width: 84, visible: true, align: "left" },
    ],
  },
  marginSetup: { visible: true, top: 20, right: 28, bottom: 28, left: 28 },
};

