import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportPageSetup,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { DefaultTableColumns } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";

const ink = "#111827";
const navy = "#12305f";
const border = "#b9cde0";
const rowRule = "#dbe4ee";
/** Left and right edge of the printable content (Letter width 816 with 32px margins). */
const left = 32;
const contentWidth = 752;

const CustomizeReportDefaultPageSetup: CustomizeReportPageSetup = {
  format: "Letter", orientation: "portrait", width: 816, height: 1056,
  applyTo: "whole-document", firstPageSource: "Default tray", footerHeight: 96,
  headerHeight: 104, otherPagesSource: "Default tray", showSectionGuides: true,
};

function field(
  id: string, label: string, binding: string, x: number, y: number, width: number,
  options: Partial<CustomizeReportField> = {},
): CustomizeReportField {
  return { id, label, binding, type: "text", x, y, width, height: 20, fontSize: 11, align: "left", bold: false, color: ink, visible: true, ...options };
}

function label(id: string, text: string, x: number, y: number, width: number, options: Partial<CustomizeReportField> = {}): CustomizeReportField {
  return field(id, text, "", x, y, width, { value: text, fontSize: 10, bold: true, ...options });
}

function line(id: string, x: number, y: number, length: number, vertical = false, color = border): CustomizeReportLine {
  return { id, label: id, x, y, length, thickness: 1, orientation: vertical ? "vertical" : "horizontal", color, visible: true };
}

function emptyTable(): CustomizeReportTableSetup {
  return {
    x: left, y: 900, width: contentWidth, fontSize: 9, previewRows: 0, rowHeight: 0,
    showBorders: false, showHeader: false,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: DefaultTableColumns.map((column) => ({ ...column, visible: false })),
  };
}

/** Supplier and document information box: two columns of label/value rows. */
const infoTop = 166;
const infoRowY = [172, 198, 224, 250];
const infoDivider = 488;
const infoFields: CustomizeReportField[] = [
  ...[
    ["ats-supplier", "Supplier", "partyName"],
    ["ats-code", "Supplier Code", "partyCode"],
    ["ats-project", "Project", "projectName"],
    ["ats-center", "Cost Center", "costCenter"],
  ].flatMap(([id, text, binding], index) => [
    label(`${id}-label`, text, 40, infoRowY[index], 106),
    field(binding, text, binding, 150, infoRowY[index], 330, { bold: index === 0 }),
  ]),
  ...[
    ["ats-number", "Advance No.", "documentNo"],
    ["ats-date", "Advance Date", "documentDate"],
    ["ats-status", "Status", "status"],
    ["ats-type", "Disbursement", "disbursementType"],
  ].flatMap(([id, text, binding], index) => [
    label(`${id}-label`, text, 496, infoRowY[index], 100),
    field(binding, text, binding, 600, infoRowY[index], 176, { bold: index === 0, color: index === 0 ? navy : ink }),
  ]),
];

/** Advance details: one label/value row per item, with a light rule under each row. */
const detailsTop = 320;
const detailsRowHeight = 26;
const detailsRows = [
  ["ats-po", "Purchase Order Reference", "poReference"],
  ["ats-po-amount", "Purchase Order Amount", "totalPoAmount"],
  ["ats-payment-type", "Advance Type", "advancePaymentType"],
  ["ats-percent", "Advance Percentage", "advancePaymentPercentage"],
  ["ats-account", "Advance Account", "accountTitle"],
  ["ats-remarks", "Remarks", "remarks"],
] as const;
const detailsFields: CustomizeReportField[] = detailsRows.flatMap(([id, text, binding], index) => [
  label(`${id}-label`, text, 40, detailsTop + index * detailsRowHeight, 210),
  field(binding, text, binding, 260, detailsTop + index * detailsRowHeight, 516),
]);
const detailsLines = detailsRows.map((_, index) =>
  line(`ats-details-row-${index}`, left, detailsTop + index * detailsRowHeight + 22, contentWidth, false, rowRule),
);

const signatureColumns = [
  ["ats-prepared", "Prepared by:", "preparedBy", 40],
  ["ats-checked", "Checked by:", "verifiedBy", 298],
  ["ats-approved", "Approved by:", "approvedBy", 556],
] as const;
const signatureWidth = 220;

export const AdvancesToSuppliersStandardDocumentPreset: CustomizeReportLayout = {
  pageSetup: { ...CustomizeReportDefaultPageSetup },
  fields: [
    field("ats-logo", "Company Logo", "logoImageUrl", left, 18, 140, { type: "image", height: 70 }),
    field("companyName", "Company Name", "companyName", 190, 22, 436, { fontSize: 17, bold: true, align: "center", height: 22 }),
    field("companyAddress", "Company Address", "companyAddress", 190, 46, 436, { fontSize: 9, align: "center", height: 16 }),
    field("vatRegTin", "VAT REG TIN", "vatRegTin", 190, 62, 436, { fontSize: 9, align: "center", height: 16 }),
    field("telephoneNo", "Telephone No", "telephoneNo", 190, 78, 436, { fontSize: 9, align: "center", height: 16 }),
    field("reportTitle", "Advances to Suppliers", "reportTitle", left, 118, contentWidth, { fontSize: 22, bold: true, align: "center", color: navy, height: 34 }),
    ...infoFields,
    label("ats-details-heading", "ADVANCE DETAILS", 40, 294, 300, { fontSize: 11, color: navy }),
    ...detailsFields,
    label("ats-words-label", "Amount in Words", 40, 500, 440),
    field("amountInWords", "Amount in Words", "amountInWords", 40, 522, 480, { height: 40 }),
    label("ats-total-label", "Advance Payment Amount", 536, 500, 240, { align: "right" }),
    field("totalAmount", "Advance Payment Amount", "totalAmount", 536, 520, 240, { fontSize: 15, bold: true, align: "right", color: navy, height: 24 }),
    ...signatureColumns.flatMap(([id, text, binding, x]) => [
      label(`${id}-label`, text, x, 620, signatureWidth),
      field(binding, text, binding, x, 684, signatureWidth, { align: "center", bold: true }),
    ]),
  ],
  lines: [
    line("ats-header-rule", left, 106, contentWidth),
    line("ats-info-top", left, infoTop, contentWidth),
    line("ats-info-bottom", left, infoTop + 110, contentWidth),
    line("ats-info-left", left, infoTop, 110, true),
    line("ats-info-right", left + contentWidth, infoTop, 110, true),
    line("ats-info-divider", infoDivider, infoTop, 110, true),
    line("ats-details-heading-rule", left, 316, contentWidth),
    ...detailsLines,
    { ...line("advance-separator", left, 490, contentWidth), color: "#3186ac" },
    ...signatureColumns.map(([id, , , x]) => line(`${id}-rule`, x, 680, signatureWidth, false, "#64748b")),
  ],
  tableSetup: emptyTable(),
  marginSetup: { visible: true, top: 28, right: 28, bottom: 28, left: 28 },
};
