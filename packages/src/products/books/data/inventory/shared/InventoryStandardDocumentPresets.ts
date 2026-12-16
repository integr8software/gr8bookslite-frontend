import type { CustomizeReportField, CustomizeReportLayout, CustomizeReportLine, CustomizeReportTableColumn } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const pale = "#e3f1fc";
const border = "#c7d7e7";
const left = 34;
const contentWidth = 732;
const right = left + contentWidth;
/** Design-time y of the end-of-report section; the renderer moves it to sit just below the item table. */
const endOffset = 600;
const infoTop = 166;
const infoRowHeight = 20;
const rightBoxX = 520;

type InfoRow = readonly [label: string, binding: string];

type InventoryPresetOptions = {
  /** Field id prefix, e.g. "rr". */
  prefix: string;
  /** Label printed before the document number, e.g. "RR No.". */
  numberLabel: string;
  leftHeading: string;
  leftRows: InfoRow[];
  rightHeading: string;
  rightRows: InfoRow[];
  /** Optional free-text block printed below the table (Remarks, Purpose). */
  textBlock?: { heading: string; binding: string };
  /** Optional amount summary printed below the table, right side. */
  summaryRows?: InfoRow[];
  columns: Array<Pick<CustomizeReportTableColumn, "key" | "label" | "width" | "align">>;
  signatures: string[];
};

/**
 * Builds the standard Customized Reports layout shared by the inventory documents
 * (RR, GR, INC, MR, PL, GI, DR): company header, two detail boxes, item table,
 * optional text block and summary, then a signature box.
 */
function createInventoryStandardDocumentPreset(options: InventoryPresetOptions): CustomizeReportLayout {
  const { prefix } = options;

  const field = (id: string, label: string, x: number, y: number, width: number, height: number, extra: Partial<CustomizeReportField> = {}): CustomizeReportField => ({
    id: `${prefix}-${id}`, label, binding: "", type: "text", x,
    y: extra.atEndOfReport ? y + endOffset : y, width, height,
    fontSize: 10, align: "left", bold: false, color: ink, visible: true,
    ...extra,
  });

  const line = (id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine => ({
    id: `${prefix}-${id}`, label: id, x, y: atEndOfReport ? y + endOffset : y,
    length, thickness: 1, orientation: vertical ? "vertical" : "horizontal",
    color: border, visible: true, atEndOfReport,
  });

  /** Pale heading band with its text inset 8px and centered vertically. */
  const heading = (id: string, text: string, x: number, y: number, width: number, height: number, atEndOfReport = false) => [
    field(`${id}-band`, `${text} Background`, x, y, width, height, { value: "", backgroundColor: pale, atEndOfReport, zIndex: 0 }),
    field(id, `${text} Heading`, x + 8, y, width - 16, height, { value: text, color: navy, bold: true, verticalAlign: "middle", atEndOfReport }),
  ];

  const infoBox = (id: string, text: string, x: number, width: number, rows: InfoRow[], labelWidth: number, valueAlign: "left" | "right") => [
    ...heading(`${id}-heading`, text, x, infoTop, width, 24),
    ...rows.flatMap(([label, binding], index) => {
      const y = infoTop + 30 + index * infoRowHeight;
      return [
        field(`${id}-${binding}-label`, `${label} Label`, x + 8, y, labelWidth, 18, { value: label, bold: true }),
        field(`${id}-${binding}`, label, x + 12 + labelWidth, y, width - labelWidth - 20, 18, { binding, align: valueAlign, bold: index === 0 && valueAlign === "left" }),
      ];
    }),
  ];

  const infoRowCount = Math.max(options.leftRows.length, options.rightRows.length);
  const infoBottom = infoTop + 30 + infoRowCount * infoRowHeight + 4;
  const tableY = infoBottom + 14;

  // End section, in coordinates relative to the table bottom.
  const endFields: CustomizeReportField[] = [
    // Blank spacer at the section top keeps a 12px gap between the item table and the end section.
    field("end-spacer", "End Section Spacer", left, 0, 10, 12, { value: "", atEndOfReport: true }),
  ];
  let blockBottom = 12;
  const textWidth = options.summaryRows ? 470 : contentWidth;
  if (options.textBlock) {
    endFields.push(
      ...heading("text-heading", options.textBlock.heading, left, 12, textWidth, 22, true),
      field("text", options.textBlock.heading, left + 8, 38, textWidth - 16, 48, { binding: options.textBlock.binding, atEndOfReport: true, verticalAlign: "top" }),
    );
    blockBottom = 88;
  }
  if (options.summaryRows) {
    const summaryX = options.textBlock ? rightBoxX : right - 300;
    const summaryWidth = right - summaryX;
    endFields.push(...heading("summary-heading", "Summary", summaryX, 12, summaryWidth, 22, true));
    options.summaryRows.forEach(([label, binding], index) => {
      const isLast = index === options.summaryRows!.length - 1;
      const y = 40 + index * 22;
      endFields.push(
        field(`summary-${binding}-label`, `${label} Label`, summaryX + 8, y, 130, 18, { value: label, bold: isLast, color: isLast ? navy : ink, atEndOfReport: true }),
        field(`summary-${binding}`, label, summaryX + 140, y, summaryWidth - 148, 18, { binding, align: "right", bold: isLast, color: isLast ? navy : ink, atEndOfReport: true }),
      );
    });
    blockBottom = Math.max(blockBottom, 40 + options.summaryRows.length * 22);
  }

  const signatureTop = blockBottom + 12;
  const signatureHeight = 92;
  const signatureWidth = contentWidth / options.signatures.length;
  const signatureLines: CustomizeReportLine[] = [
    line("signatures-top", left, signatureTop, contentWidth, false, true),
    line("signatures-bottom", left, signatureTop + signatureHeight, contentWidth, false, true),
    ...options.signatures.map((_, index) => line(`signatures-divider-${index}`, left + index * signatureWidth, signatureTop, signatureHeight, true, true)),
    line("signatures-divider-end", right, signatureTop, signatureHeight, true, true),
  ];
  options.signatures.forEach((label, index) => {
    const x = left + index * signatureWidth;
    const ruleInset = Math.min(24, signatureWidth / 8);
    endFields.push(
      field(`signature-${index}-label`, `${label} Label`, x + 8, signatureTop + 6, signatureWidth - 16, 18, { value: `${label}:`, bold: true, atEndOfReport: true }),
      field(`signature-${index}`, label, x + ruleInset, signatureTop + 66, signatureWidth - ruleInset * 2, 16, { value: "Signature over Printed Name", fontSize: 8, align: "center", atEndOfReport: true }),
    );
    signatureLines.push(line(`signature-${index}-rule`, x + ruleInset, signatureTop + 62, signatureWidth - ruleInset * 2, false, true));
  });

  return {
    fields: [
      field("logo", "Company Logo", left, 22, 185, 62, { type: "image", binding: "logoImageUrl" }),
      field("company", "Company Name", 222, 20, 350, 24, { binding: "companyName", fontSize: 16, bold: true, color: navy, align: "center" }),
      field("address", "Company Address", 222, 46, 350, 16, { binding: "companyAddress", align: "center", fontSize: 9 }),
      field("tin", "Company TIN", 222, 62, 350, 16, { binding: "companyTinLine", align: "center", fontSize: 9 }),
      field("contact", "Company Contact", 222, 78, 350, 16, { binding: "companyContactLine", align: "center", fontSize: 9 }),
      field("title", "Document Title", left, 120, 420, 36, { binding: "reportTitle", color: navy, bold: true, fontSize: 24 }),
      field("number-label", "Document Number Label", 456, 128, 140, 20, { value: options.numberLabel, color: navy, bold: true, fontSize: 11, align: "right" }),
      field("number", "Document Number", 600, 122, right - 600, 30, { binding: "documentNo", color: navy, bold: true, align: "right", fontSize: 17 }),
      ...infoBox("left", options.leftHeading, left, rightBoxX - 16 - left, options.leftRows, 110, "left"),
      ...infoBox("right", options.rightHeading, rightBoxX, right - rightBoxX, options.rightRows, 100, "right"),
      ...endFields,
    ],
    lines: [
      line("header-rule", left, 108, contentWidth),
      line("left-bottom", left, infoBottom, rightBoxX - 16 - left),
      line("right-bottom", rightBoxX, infoBottom, right - rightBoxX),
      ...signatureLines,
    ],
    pageSetup: { format: "A4", orientation: "portrait", width: 794, height: 1123, headerHeight: 0, footerHeight: 32 },
    tableSetup: {
      x: left, y: tableY, width: contentWidth, fontSize: 9, previewRows: 5, rowHeight: 26,
      showBorders: true, showHeader: true, cellPadding: 5,
      // Print only the inventory columns below, not the designer's default voucher columns.
      preserveColumnOrder: true,
      color: ink, headerBackgroundColor: pale, headerColor: navy, borderColor: border,
      borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
      columns: options.columns.map((column) => ({ ...column, visible: true })),
    },
    marginSetup: { visible: true, top: 24, right: 28, bottom: 28, left: 28 },
  };
}

export const ReceivingReportStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "rr",
  numberLabel: "RR No.",
  leftHeading: "Supplier Information",
  leftRows: [["Supplier", "partyName"], ["Address", "partyAddress"], ["Contact No.", "contactNo"]],
  rightHeading: "Receiving Details",
  rightRows: [["Date", "documentDate"], ["Delivery Date", "deliveryDate"], ["DR No.", "drNo"], ["PR No.", "prNo"], ["PO No.", "poNo"]],
  summaryRows: [["Gross Amount", "grossAmount"], ["VAT Amount", "vatAmount"], ["EWT Amount", "ewtAmount"], ["Net Amount", "netAmount"]],
  columns: [
    { key: "barcode", label: "Barcode", width: 70, align: "left" },
    { key: "itemName", label: "Item Name", width: 190, align: "left" },
    { key: "uom", label: "UOM", width: 44, align: "center" },
    { key: "cost", label: "Cost", width: 70, align: "right" },
    { key: "poQty", label: "PO Qty", width: 54, align: "right" },
    { key: "rrQty", label: "RR Qty", width: 54, align: "right" },
    { key: "grossAmount", label: "Gross", width: 84, align: "right" },
    { key: "vatAmount", label: "VAT", width: 76, align: "right" },
    { key: "netAmount", label: "Net", width: 90, align: "right" },
  ],
  signatures: ["Prepared by", "Approved by"],
});

export const GoodsReceiptStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "gr",
  numberLabel: "GR No.",
  leftHeading: "Receipt Details",
  leftRows: [["Source", "sourceWarehouse"], ["Receiving WH", "destination"], ["Name", "partyName"]],
  rightHeading: "Document",
  rightRows: [["Date", "documentDate"], ["Status", "status"], ["Project", "projectRef"]],
  textBlock: { heading: "Remarks", binding: "remarks" },
  columns: [
    { key: "lineNo", label: "#", width: 30, align: "center" },
    { key: "itemCode", label: "Item Code", width: 120, align: "left" },
    { key: "itemName", label: "Item Name", width: 382, align: "left" },
    { key: "uom", label: "UOM", width: 80, align: "center" },
    { key: "quantity", label: "Received Qty", width: 120, align: "right" },
  ],
  signatures: ["Prepared by", "Checked by", "Received by"],
});

export const GoodsIssueStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "gi",
  numberLabel: "GI No.",
  leftHeading: "Issue Details",
  leftRows: [["Source", "sourceWarehouse"], ["Issue To", "destination"], ["Name", "partyName"]],
  rightHeading: "Document",
  rightRows: [["Date", "documentDate"], ["Status", "status"]],
  textBlock: { heading: "Remarks", binding: "remarks" },
  columns: [
    { key: "lineNo", label: "#", width: 30, align: "center" },
    { key: "itemCode", label: "Item Code", width: 120, align: "left" },
    { key: "itemName", label: "Item Name", width: 382, align: "left" },
    { key: "uom", label: "UOM", width: 80, align: "center" },
    { key: "quantity", label: "Issued Qty", width: 120, align: "right" },
  ],
  signatures: ["Prepared by", "Approved by", "Received by"],
});

export const DeliveryReceiptStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "dr",
  numberLabel: "DR No.",
  leftHeading: "Deliver To",
  leftRows: [["Customer", "partyName"], ["Billing Address", "billingAddress"], ["Ship-to Address", "shipToAddress"], ["Received By", "receivedBy"]],
  rightHeading: "Delivery Details",
  rightRows: [["Date", "documentDate"], ["Delivery Date", "deliveryDate"], ["Driver", "driverName"], ["Vehicle Type", "vehicleType"], ["Route", "deliveryRoute"]],
  textBlock: { heading: "Remarks", binding: "remarks" },
  columns: [
    { key: "lineNo", label: "#", width: 30, align: "center" },
    { key: "itemName", label: "Item Name", width: 380, align: "left" },
    { key: "uom", label: "UOM", width: 80, align: "center" },
    { key: "quantity", label: "Qty", width: 100, align: "right" },
    { key: "warehouse", label: "Warehouse", width: 142, align: "left" },
  ],
  signatures: ["Prepared by", "Delivered by", "Received by"],
});

export const PickListStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "pl",
  numberLabel: "PL No.",
  leftHeading: "Pick List Details",
  leftRows: [["Customer", "partyName"], ["Driver", "driverName"], ["Plate No.", "plateNo"], ["Cluster", "cluster"]],
  rightHeading: "Document",
  rightRows: [["Date", "documentDate"], ["Delivery Date", "deliveryDate"], ["Status", "status"]],
  textBlock: { heading: "Remarks", binding: "remarks" },
  columns: [
    { key: "soNo", label: "SO No.", width: 70, align: "left" },
    { key: "itemCode", label: "Item Code", width: 70, align: "left" },
    { key: "barcode", label: "Barcode", width: 80, align: "left" },
    { key: "itemName", label: "Item Name", width: 194, align: "left" },
    { key: "soQty", label: "SO Qty", width: 54, align: "right" },
    { key: "plQty", label: "PL Qty", width: 54, align: "right" },
    { key: "uom", label: "UOM", width: 44, align: "center" },
    { key: "expirationDate", label: "Expiry Date", width: 86, align: "left" },
    { key: "lotNo", label: "Lot No.", width: 80, align: "left" },
  ],
  signatures: ["Prepared by", "Approved by", "Released by", "Received by"],
});

export const MaterialRequestStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "mr",
  numberLabel: "MR No.",
  leftHeading: "Request Details",
  leftRows: [["Warehouse", "warehouse"], ["Requestor", "requestor"]],
  rightHeading: "Document",
  rightRows: [["Date", "documentDate"], ["Required Date", "requiredDate"]],
  textBlock: { heading: "Purpose", binding: "purpose" },
  columns: [
    { key: "lineNo", label: "#", width: 30, align: "center" },
    { key: "itemCode", label: "Item Code", width: 110, align: "left" },
    { key: "itemName", label: "Item Name", width: 352, align: "left" },
    { key: "uom", label: "UOM", width: 70, align: "center" },
    { key: "requestQty", label: "Req Qty", width: 85, align: "right" },
    { key: "stockQty", label: "Stock Qty", width: 85, align: "right" },
  ],
  signatures: ["Prepared by", "Checked by", "Approved by"],
});

export const InventoryCountStandardDocumentPreset = createInventoryStandardDocumentPreset({
  prefix: "inc",
  numberLabel: "Count No.",
  leftHeading: "Count Details",
  leftRows: [["Warehouse", "warehouse"], ["Counter", "counter"], ["Uploader", "uploader"]],
  rightHeading: "Document",
  rightRows: [["Count Date", "documentDate"], ["Status", "status"]],
  textBlock: { heading: "Remarks", binding: "remarks" },
  columns: [
    { key: "itemCode", label: "Item Code", width: 110, align: "left" },
    { key: "itemName", label: "Description", width: 282, align: "left" },
    { key: "uom", label: "UOM", width: 60, align: "center" },
    { key: "stockQty", label: "Stock Qty", width: 90, align: "right" },
    { key: "countQty", label: "Count Qty", width: 100, align: "right" },
    { key: "varianceQty", label: "Variance Qty", width: 90, align: "right" },
  ],
  signatures: ["Prepared by", "Counted by", "Approved by"],
});

/** Default Customized Reports layout per inventory report id. */
export const InventoryStandardDocumentPresets: Record<string, CustomizeReportLayout> = {
  "inventory-receiving-report": ReceivingReportStandardDocumentPreset,
  "inventory-goods-receipt": GoodsReceiptStandardDocumentPreset,
  "inventory-inventory-count": InventoryCountStandardDocumentPreset,
  "inventory-material-request": MaterialRequestStandardDocumentPreset,
  "inventory-pick-list": PickListStandardDocumentPreset,
  "inventory-goods-issue": GoodsIssueStandardDocumentPreset,
  "inventory-delivery-receipt": DeliveryReceiptStandardDocumentPreset,
};
