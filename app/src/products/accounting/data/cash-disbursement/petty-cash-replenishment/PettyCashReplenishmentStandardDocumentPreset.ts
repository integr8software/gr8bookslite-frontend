import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportPageSetup,
  CustomizeReportTableSetup,
} from "@/app/src/products/accounting/types/system-administration/customized-reports/CustomizeReportTypes";
const CustomizeReportDefaultPageSetup: CustomizeReportPageSetup = {
  format: "Letter",
  orientation: "portrait",
  width: 816,
  height: 1056,
  applyTo: "whole-document",
  firstPageSource: "Default tray",
  footerHeight: 96,
  headerHeight: 104,
  otherPagesSource: "Default tray",
  showSectionGuides: true,
};
export const PettyCashReplenishmentStandardDocumentPreset: CustomizeReportLayout = (() => {
  const width = 1056;
  const navy = "#102044";
  const blue = "#2384c3";
  const paleBlue = "#e7f4fd";
  const border = "#c6deed";
  const notesFontSize = 9;
  const field = (
    id: string,
    label: string,
    binding: string,
    x: number,
    y: number,
    fieldWidth: number,
    height = 18,
    fontSize = 10,
    bold = false,
    align: CustomizeReportField["align"] = "left",
    options: Partial<CustomizeReportField> = {},
  ): CustomizeReportField => ({
    id,
    label,
    binding,
    type: "text",
    x,
    y,
    width: fieldWidth,
    height,
    fontSize,
    align,
    bold,
    visible: true,
    color: navy,
    ...options,
  });
  const text = (id: string, value: string, x: number, y: number, fieldWidth: number, options: Partial<CustomizeReportField> = {}) =>
    field(id, value, "", x, y, fieldWidth, 18, 10, false, "left", { value, ...options });
  const line = (
    id: string,
    x: number,
    y: number,
    length: number,
    orientation: CustomizeReportLine["orientation"],
    color = border,
    thickness = 1,
    atEndOfReport = false,
  ): CustomizeReportLine => ({ id, label: id, x, y, length, orientation, color, thickness, visible: true, atEndOfReport });
  const box = (id: string, x: number, y: number, boxWidth: number, boxHeight: number, atEndOfReport = false): CustomizeReportLine[] => [
    line(`${id}-top`, x, y, boxWidth, "horizontal", border, 1, atEndOfReport),
    line(`${id}-bottom`, x, y + boxHeight, boxWidth, "horizontal", border, 1, atEndOfReport),
    line(`${id}-left`, x, y, boxHeight, "vertical", border, 1, atEndOfReport),
    line(`${id}-right`, x + boxWidth, y, boxHeight, "vertical", border, 1, atEndOfReport),
  ];
  const endField = (
    id: string,
    label: string,
    binding: string,
    x: number,
    y: number,
    fieldWidth: number,
    options: Partial<CustomizeReportField> = {},
  ) => field(id, label, binding, x, y, fieldWidth, 18, 10, false, "left", { atEndOfReport: true, ...options });
  return {
    pageSetup: { ...CustomizeReportDefaultPageSetup, format: "Letter", orientation: "landscape", width, height: 816 },
    fields: [
      {
        id: "pcr-company-logo",
        label: "Company Logo",
        binding: "companyLogo",
        type: "image",
        x: 26,
        y: 17,
        width: 274,
        height: 85,
        fontSize: 10,
        align: "left",
        bold: false,
        visible: true,
      },
      field("companyName", "Company Name", "companyName", 321, 15, 425, 21, 16, true, "center"),
      field("companyAddress", "Company Address", "companyAddress", 321, 36, 425, 14, 11, false, "center"),
      field("vatRegTin", "VAT REG TIN", "vatRegTin", 321, 50, 425, 14, 11, false, "center"),
      field("telephoneNo", "Tel", "telephoneNo", 321, 64, 425, 14, 11, false, "center"),
      field("companyEmail", "Email", "companyEmail", 321, 78, 425, 14, 11, false, "center"),
      field("companyWebsite", "Website", "companyWebsite", 321, 92, 425, 14, 11, false, "center"),
      text("pcr-no-label", "PCR No.", 690, 170, 75, { bold: true }),
      field("documentNo", "PCR No.", "documentNo", 770, 170, 245),
      text("pcr-date-label", "PCR Date", 690, 195, 75, { bold: true }),
      field("documentDate", "PCR Date", "documentDate", 770, 195, 245),
      text("pcr-status-label", "Status", 690, 220, 75, { bold: true }),
      field("status", "Status", "status", 770, 220, 245),
      field("reportTitle", "Report Title", "reportTitle", 26, 118, width - 52, 39, 25, true, "center"),
      text("pcr-custodian-heading", "CUSTODIAN INFORMATION", 37, 170, 430, { bold: true }),
      text("pcr-custodian-label", "Party/Custodian Name", 37, 195, 120, { bold: true }),
      field("custodianName", "Party/Custodian Name", "custodianName", 164, 195, 310),
      text("pcr-remarks-label", "Remarks", 37, 220, 120, { bold: true }),
      field("remarks", "Remarks", "remarks", 164, 220, 310),
      endField("pcr-amount-words-label", "Amount in Words", "", 27, 11, 300, { value: "Amount in Words:", bold: true }),
      endField("amountInWords", "Amount in Words", "amountInWords", 27, 29, 700, { fontSize: 11 }),
      endField("pcr-gross-label", "Gross Amount", "", 674, 15, 220, { value: "Gross Amount" }),
      endField("totalGrossAmount", "Gross Amount", "totalGrossAmount", 930, 15, 90, { align: "right" }),
      endField("pcr-vat-label", "Less: VAT Amount", "", 674, 39, 220, { value: "Less: VAT Amount" }),
      endField("totalVatAmount", "VAT Amount", "totalVatAmount", 930, 39, 90, { align: "right" }),
      endField("pcr-ewt-label", "Less: EWT Amount", "", 674, 62, 220, { value: "Less: EWT Amount" }),
      endField("totalEwtAmount", "EWT Amount", "totalEwtAmount", 930, 62, 90, { align: "right" }),
      endField("pcr-total-label", "Net Amount", "", 674, 85, 220, { value: "Net Amount", bold: true }),
      endField("totalAmount", "Net Amount", "totalAmount", 930, 85, 90, { align: "right", bold: true }),
      endField("pcr-prepared-label", "Prepared by", "", 38, 137, 300, { value: "Prepared by:", bold: true }),
      endField("pcr-checked-label", "Checked by", "", 372, 137, 300, { value: "Checked by:", bold: true }),
      endField("pcr-approved-label", "Approved by", "", 707, 137, 300, { value: "Approved by:", bold: true }),
      endField("preparedBy", "Prepared by", "preparedBy", 38, 189, 300, { bold: true }),
      endField("verifiedBy", "Checked by", "verifiedBy", 372, 189, 300, { bold: true }),
      endField("approvedBy", "Approved by", "approvedBy", 707, 189, 300, { bold: true }),
      endField("preparedPosition", "Prepared by Position", "preparedPosition", 38, 207, 300),
      endField("verifiedPosition", "Checked by Position", "verifiedPosition", 372, 207, 300),
      endField("approvedPosition", "Approved by Position", "approvedPosition", 707, 207, 300),
      endField("pcr-notes-heading", "Notes", "", 28, 244, 300, { value: "Notes:", bold: true }),
      endField("pcr-notes", "Notes", "", 28, 261, 710, {
        value:
          "1. This report serves as a summary of petty cash vouchers for replenishment.\n2. All original receipts must be attached to the corresponding PCVs.\n3. Prepared from Gr8Books Neo. This is a system generated report.",
        height: 48,
        fontSize: notesFontSize,
      }),
      endField("pcr-generated-from", "Generated From", "", 774, 261, 256, {
        value: "Generated from Gr8Books Neo",
        align: "right",
        fontSize: notesFontSize,
      }),
      endField("generatedAt", "Generated At", "generatedAt", 774, 273, 256, { align: "right", fontSize: notesFontSize }),
    ],
    lines: [
      line("pcr-voucher-info-fill", 680, 166, 350, "horizontal", paleBlue, 76),
      line("pcr-header-rule", 26, 108, width - 52, "horizontal", navy),
      { ...line("pcr-info-fill", 26, 166, 460, "horizontal", "#ffffff", 76), zIndex: 0 },
      line("pcr-info-heading-fill", 26, 166, 460, "horizontal", paleBlue, 24),
      ...box("pcr-info", 26, 166, 460, 76),
      line("pcr-info-heading-bottom", 26, 190, 460, "horizontal"),
      line("pcr-info-row-bottom", 26, 216, 460, "horizontal"),
      line("pcr-info-label-divider", 156, 190, 52, "vertical"),
      line("pcr-summary-total-fill", 664, 80, 366, "horizontal", paleBlue, 25, true),
      ...box("pcr-summary", 664, 11, 366, 94, true),
      line("pcr-summary-row-1", 664, 34, 366, "horizontal", border, 1, true),
      line("pcr-summary-row-2", 664, 57, 366, "horizontal", border, 1, true),
      line("pcr-summary-row-3", 664, 80, 366, "horizontal", border, 1, true),
      ...box("pcr-prepared", 26, 126, 334, 102, true),
      ...box("pcr-checked", 360, 126, 335, 102, true),
      ...box("pcr-approved", 695, 126, 335, 102, true),
      line("pcr-prepared-signature", 38, 184, 310, "horizontal", navy, 1, true),
      line("pcr-checked-signature", 372, 184, 310, "horizontal", navy, 1, true),
      line("pcr-approved-signature", 707, 184, 310, "horizontal", navy, 1, true),
    ],
    tableSetup: {
      x: 26,
      y: 270,
      width: width - 52,
      fontSize: 10,
      previewRows: 1,
      rowHeight: 27,
      showBorders: true,
      showHeader: true,
      headerBackgroundColor: paleBlue,
      cellPaddingX: 6,
      preserveColumnOrder: true,
      footerRow: {
        label: "TOTAL",
        labelColSpan: 4,
        labelAlign: "right",
        backgroundColor: paleBlue,
        cells: { grossAmount: "totalGrossAmount", netAmount: "totalNetAmount", vatAmount: "totalVatAmount", ewtAmount: "totalEwtAmount" },
      },
      borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
      columns: [
        { key: "date", label: "PCV Date", width: 86, visible: true, align: "left" },
        { key: "pettyCashNo", label: "PCV No.", width: 92, visible: true, align: "left" },
        { key: "supplierName", label: "Supplier/Payee Name", width: 145, visible: true, align: "left" },
        { key: "disbursementType", label: "Disbursement Type", width: 140, visible: true, align: "left" },
        { key: "grossAmount", label: "Gross Amount", width: 95, visible: true, align: "right" },
        { key: "netAmount", label: "Net of VAT", width: 90, visible: true, align: "right" },
        { key: "vatAmount", label: "VAT Amount", width: 90, visible: true, align: "right" },
        { key: "ewtAmount", label: "EWT Amount", width: 90, visible: true, align: "right" },
        { key: "particulars", label: "Particulars", width: 150, visible: true, align: "left" },
      ],
    },
    marginSetup: { visible: true, top: 20, right: 20, bottom: 20, left: 20 },
  };
})();

export function normalizePettyCashReplenishmentLayout(layout: CustomizeReportLayout): CustomizeReportLayout {
  const hasOldDefault =
    layout.lines.length === 0 &&
    layout.tableSetup?.y === 285 &&
    layout.fields.some((field) => field.id === "preparedBy" && field.y === 685) &&
    layout.fields.some((field) => field.id === "amountInWords" && field.y === 590);
  if (hasOldDefault) return PettyCashReplenishmentStandardDocumentPreset;

  const brandFieldIds = new Set(["pcr-brand-name", "pcr-brand-neo", "pcr-brand-tagline"]);
  const removedFieldIds = new Set(["pcr-slogan", "pcr-slogan-tagline", "pcr-fund-label", "pettyCashFund", "pcr-generated-label"]);
  const hasSideBySideEndSection =
    layout.fields.some((field) => field.id === "pcr-prepared-label" && field.y === 66) &&
    layout.lines.some((line) => line.id === "pcr-summary-top" && line.y === 57);
  const hasVoucherHeader = layout.fields.some((field) => field.id === "pcr-no-label");
  const defaults = PettyCashReplenishmentStandardDocumentPreset;
  const logoField = defaults.fields.find((field) => field.id === "pcr-company-logo")!;
  const generatedFromField = defaults.fields.find((field) => field.id === "pcr-generated-from")!;
  const websiteField = defaults.fields.find((field) => field.id === "companyWebsite")!;
  const hasOldHeaderSpacing =
    layout.fields.some((field) => field.id === "companyAddress" && field.x === 321 && field.y === 37) &&
    layout.fields.some((field) => field.id === "companyEmail" && field.x === 321 && field.y === 89);
  const fields = layout.fields
    .filter((field) => !brandFieldIds.has(field.id) && !removedFieldIds.has(field.id))
    .map((field) => {
      if (hasOldHeaderSpacing && ["companyAddress", "vatRegTin", "telephoneNo", "companyEmail"].includes(field.id)) {
        const defaultField = defaults.fields.find((candidate) => candidate.id === field.id)!;
        return { ...field, y: defaultField.y, height: defaultField.height };
      }
      if (field.id === "pcr-company-logo") return { ...field, type: "image" as const, binding: "companyLogo", src: undefined };
      if ((field.id === "pcr-remarks-label" || field.id === "remarks") && field.y === 219) return { ...field, y: 195 };
      if (field.id === "pcr-no-label") return { ...field, x: 690, y: 170, width: 75 };
      if (field.id === "documentNo") return { ...field, x: 770, y: 170, width: 245 };
      if (field.id === "pcr-date-label") return { ...field, x: 690, y: 195, width: 75 };
      if (field.id === "documentDate") return { ...field, x: 770, y: 195, width: 245 };
      if (field.id === "pcr-status-label") return { ...field, x: 690, y: 220, width: 75 };
      if (field.id === "status") return { ...field, x: 770, y: 220, width: 245 };
      if (field.id === "pcr-custodian-heading")
        return {
          ...field,
          label: field.label === "PARTY/REQUESTOR INFORMATION" ? "CUSTODIAN INFORMATION" : field.label,
          value: field.value === "PARTY/REQUESTOR INFORMATION" ? "CUSTODIAN INFORMATION" : field.value,
          x: 37,
          y: 170,
          width: 430,
        };
      if (field.id === "pcr-custodian-label")
        return {
          ...field,
          label: field.label === "Party/Requestor Name" || field.label === "Custodian Name" ? "Party/Custodian Name" : field.label,
          value: field.value === "Party/Requestor Name" || field.value === "Custodian Name" ? "Party/Custodian Name" : field.value,
          x: 37,
          y: 195,
          width: 120,
        };
      if (field.id === "custodianName")
        return {
          ...field,
          label: field.label === "Party/Requestor Name" || field.label === "Custodian Name" ? "Party/Custodian Name" : field.label,
          x: 164,
          y: 195,
          width: 310,
        };
      if (field.id === "pcr-remarks-label") return { ...field, x: 37, y: 220, width: 120 };
      if (field.id === "remarks") return { ...field, x: 164, y: 220, width: 310 };
      if (field.id === "generatedAt" && field.x === 899 && field.y === 218) {
        return { ...field, x: 774, y: 273, width: 256, fontSize: 9, align: "right" as const };
      }
      if (field.id === "generatedAt" && field.x === 774 && field.y === 278) {
        return { ...field, y: 273 };
      }
      return field;
    });
  if (!fields.some((field) => field.id === "pcr-company-logo")) fields.unshift(logoField);
  if (!fields.some((field) => field.id === "pcr-generated-from")) fields.push(generatedFromField);

  const lines = layout.lines
    .filter((line) => line.id !== "pcr-slogan-rule")
    .map((line) => {
      if (line.id === "pcr-info-fill") return { ...line, x: 26, y: 166, length: 460, thickness: 76, zIndex: 0 };
      if (line.id === "pcr-info-top") return { ...line, x: 26, y: 166, length: 460 };
      if (line.id === "pcr-info-bottom") return { ...line, x: 26, y: 242, length: 460 };
      if (line.id === "pcr-info-left") return { ...line, x: 26, y: 166, length: 76 };
      if (line.id === "pcr-info-right") return { ...line, x: 486, y: 166, length: 76 };
      return line;
    });
  const endFieldIds = new Set(defaults.fields.filter((field) => field.atEndOfReport).map((field) => field.id));
  endFieldIds.add("pcr-summary-heading");
  const reportFields = hasSideBySideEndSection
    ? [...fields.filter((field) => !endFieldIds.has(field.id)), ...defaults.fields.filter((field) => field.atEndOfReport)]
    : fields;
  const voucherHeaderFieldIds = new Set(["pcr-no-label", "documentNo", "pcr-date-label", "documentDate", "pcr-status-label", "status"]);
  const headerDefaults = defaults.fields.filter((field) => field.id === "pcr-custodian-heading");
  const withLeftHeader = fields.some((field) => field.id === "pcr-custodian-heading") ? reportFields : [...reportFields, ...headerDefaults];
  const currentFields = hasVoucherHeader
    ? withLeftHeader
    : [
        ...withLeftHeader.filter((field) => !voucherHeaderFieldIds.has(field.id)),
        ...defaults.fields.filter((field) => voucherHeaderFieldIds.has(field.id)),
      ];
  const notesFontSize = currentFields.find((field) => field.id === "pcr-notes")?.fontSize ?? 9;
  const standardizedFields = currentFields.map((field) =>
    field.id === "pcr-generated-from" || field.id === "generatedAt" ? { ...field, fontSize: notesFontSize } : field,
  );
  if (!standardizedFields.some((field) => field.id === websiteField.id)) standardizedFields.push(websiteField);
  const reportLines = hasSideBySideEndSection
    ? [
        ...lines.filter((line) => !(line.atEndOfReport && /^pcr-(summary|prepared|checked|approved)/.test(line.id))),
        ...defaults.lines.filter((line) => line.atEndOfReport),
      ]
    : lines;
  const voucherInfoLines = defaults.lines.filter((line) => line.id.startsWith("pcr-voucher-info-"));
  const infoLines = defaults.lines.filter((line) => line.id.startsWith("pcr-info-"));
  const currentLines = [
    ...reportLines.filter((line) => !line.id.startsWith("pcr-voucher-info-") && !line.id.startsWith("pcr-info-")),
    ...infoLines,
    ...voucherInfoLines,
  ];
  return {
    ...layout,
    fields: standardizedFields,
    lines: currentLines,
    tableSetup: layout.tableSetup
      ? {
          ...layout.tableSetup,
          ...(layout.tableSetup.y === 253 || layout.tableSetup.y === 230 || layout.tableSetup.y === 250 ? { y: 270 } : {}),
          ...(layout.tableSetup.previewRows === 7 ? { previewRows: 1 } : {}),
        }
      : layout.tableSetup,
  };
}
