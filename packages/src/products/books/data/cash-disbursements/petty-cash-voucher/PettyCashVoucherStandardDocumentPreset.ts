import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportPageSetup,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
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
const PettyCashVoucherInfoBackground: CustomizeReportLine = {
  id: "voucher-info-background",
  label: "Voucher Info Background",
  x: 540,
  y: 119,
  length: 248,
  thickness: 57,
  orientation: "horizontal",
  color: "#e8f6fc",
  visible: true,
  zIndex: 0,
};

export const PettyCashVoucherStandardDocumentPreset: CustomizeReportLayout = (() => {
  const pageSetup = { ...CustomizeReportDefaultPageSetup };
  const width = pageSetup.width;
  const blue = "#57c4e5";
  const paleBlue = "#e8f6fc";
  const borderBlue = "#b8e8f7";
  const field = (
    id: string,
    label: string,
    binding: string,
    x: number,
    y: number,
    fieldWidth: number,
    fontSize = 9,
    align: CustomizeReportField["align"] = "left",
    bold = false,
    value?: string,
  ): CustomizeReportField => ({
    id,
    label,
    binding,
    type: "text",
    x,
    y,
    width: fieldWidth,
    height: 20,
    fontSize,
    align,
    bold,
    visible: true,
    color: "#17243b",
    ...(value !== undefined ? { value } : {}),
  });
  const label = (id: string, text: string, x: number, y: number, fieldWidth: number, fontSize = 8) =>
    field(id, text, "", x, y, fieldWidth, fontSize, "left", true, text);
  const bound = (
    id: string,
    text: string,
    binding: string,
    x: number,
    y: number,
    fieldWidth: number,
    fontSize = 8,
    bold = false,
    align: CustomizeReportField["align"] = "left",
  ) => field(id, text, binding, x, y, fieldWidth, fontSize, align, bold);
  const line = (
    id: string,
    x: number,
    y: number,
    length: number,
    orientation: "horizontal" | "vertical",
    color = borderBlue,
    thickness = 1,
  ): CustomizeReportLine => ({
    id,
    label: id
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
    x,
    y,
    length,
    orientation,
    color,
    thickness,
    visible: true,
  });
  const border = (id: string, x: number, y: number, boxWidth: number, boxHeight: number): CustomizeReportLine[] => [
    line(`${id}-top`, x, y, boxWidth, "horizontal"),
    line(`${id}-bottom`, x, y + boxHeight, boxWidth, "horizontal"),
    line(`${id}-left`, x, y, boxHeight, "vertical"),
    line(`${id}-right`, x + boxWidth, y, boxHeight, "vertical"),
  ];
  const fields: CustomizeReportField[] = [
    {
      id: "companyLogo",
      label: "Company Logo",
      binding: "companyLogo",
      type: "image",
      x: 30,
      y: 24,
      width: 90,
      height: 58,
      fontSize: 9,
      align: "left",
      bold: false,
      visible: true,
    },
    field("companyName", "Company Name", "companyName", 135, 23, width - 270, 14, "center", true),
    field("companyAddress", "Company Address", "companyAddress", 135, 42, width - 270, 8, "center"),
    field("vatRegTin", "VAT REG TIN", "vatRegTin", 135, 57, width - 270, 8, "center"),
    field("telephoneNo", "Telephone No", "telephoneNo", 135, 72, width - 270, 8, "center"),
    field("companyEmail", "Email", "companyEmail", 135, 86, width - 270, 8, "center"),
    field("companyWebsite", "Website", "companyWebsite", 135, 99, width - 270, 8, "center"),
    field("reportTitle", "Report Title", "reportTitle", 30, 125, 420, 21, "left", true),
    { ...label("pcv-no-label", "PCV No.", 548, 123, 42), height: 16 },
    { ...bound("documentNo", "PCV No.", "documentNo", 594, 123, 188, 9, true), height: 16 },
    { ...label("pcv-date-label", "PCV Date", 548, 141, 42), height: 16 },
    { ...bound("documentDate", "PCV Date", "documentDate", 594, 141, 188, 9), height: 16 },
    { ...label("status-label", "Status", 548, 159, 42), height: 16 },
    { ...bound("status", "Status", "status", 594, 159, 188, 9), height: 16 },
    label("payee-heading", "PAYEE / CLAIMANT INFORMATION", 32, 209, 340, 9),
    label("payee-name-label", "Party/Requestor Name", 38, 232, 108),
    bound("partyName", "Party/Requestor Name", "partyName", 153, 232, 197),
    label("responsibility-label", "Responsibility Center", 38, 254, 108),
    bound("responsibilityCenter", "Responsibility Center", "responsibilityCenter", 153, 254, 197),
    label("project-label", "Project", 38, 276, 108),
    bound("projectName", "Project", "projectName", 153, 276, 197),
    label("remarks-label", "Remarks", 38, 298, 108),
    bound("remarks", "Remarks", "remarks", 153, 298, 197),
    label("fund-heading", "PETTY CASH FUND INFORMATION", 394, 209, 360, 9),
    label("fund-label", "Petty Cash Fund", 400, 232, 116),
    bound("pettyCashFund", "Petty Cash Fund", "pettyCashFund", 520, 232, 250),
    label("currency-label", "Currency", 400, 254, 116),
    bound("currency", "Currency", "currency", 520, 254, 250),
    label("exchange-label", "Exchange Rate", 400, 276, 116),
    bound("exchangeRate", "Exchange Rate", "exchangeRate", 520, 276, 250),
    label("amount-words-label", "Amount in Words:", 32, 437, 350, 9),
    bound("amountInWords", "Amount in Words", "amountInWords", 32, 454, 365, 9),
    label("gross-label", "Gross Amount", 508, 437, 150),
    bound("totalGrossAmount", "Gross Amount", "totalGrossAmount", 658, 437, 120, 9, false, "right"),
    label("less-vat-label", "Less: VAT Amount", 508, 460, 150),
    bound("totalVatAmount", "VAT Amount", "totalVatAmount", 658, 460, 120, 9, false, "right"),
    label("less-ewt-label", "Less: ATC Amount", 508, 483, 150),
    bound("totalEwtAmount", "ATC Amount", "totalEwtAmount", 658, 483, 120, 9, false, "right"),
    label("net-amount-label", "Net Amount", 508, 506, 150, 10),
    bound("totalNetAmount", "Net Amount", "totalNetAmount", 658, 506, 120, 10, true, "right"),
    label("prepared-label", "Prepared by:", 40, 556, 220, 8),
    bound("preparedBy", "Prepared by", "preparedBy", 40, 611, 220, 8),
    label("checked-label", "Checked by:", 293, 556, 220, 8),
    bound("verifiedBy", "Checked by", "verifiedBy", 293, 611, 220, 8),
    label("approved-label", "Approved by:", 546, 556, 220, 8),
    bound("approvedBy", "Approved by", "approvedBy", 546, 611, 220, 8),
    label("notes-heading", "Notes:", 32, 692, 450, 8),
    {
      ...field(
        "notes",
        "Notes",
        "",
        32,
        708,
        455,
        7,
        "left",
        false,
        "1. Original receipts must be attached to this voucher.\n2. Claims are subject to company policies and approval.\n3. This is a system generated document. No signature is required if electronically approved.",
      ),
      height: 42,
    },
    field("generated-from", "Generated From", "", 520, 717, 268, 7, "right", false, "Generated from Gr8Books Neo"),
    bound("generated-at", "Generated At", "generatedAt", 520, 727, 268, 7, false, "right"),
  ];
  const columns: CustomizeReportTableSetup["columns"] = [
    { key: "lineNo", label: "#", width: 24, visible: true, align: "center", headerAlign: "center" },
    { key: "date", label: "Date", width: 48, visible: true, align: "center", headerAlign: "center" },
    { key: "supplierName", label: "Supplier/Payee Name", width: 86, visible: true, align: "left", headerAlign: "center" },
    { key: "account", label: "Account", width: 58, visible: false, align: "left", headerAlign: "center" },
    { key: "particulars", label: "Particulars", width: 72, visible: true, align: "left", headerAlign: "center" },
    { key: "grossAmount", label: "Gross Amount", width: 60, visible: true, align: "right", headerAlign: "center" },
    { key: "vatType", label: "VAT Type", width: 44, visible: true, align: "center", headerAlign: "center" },
    { key: "vatRate", label: "VAT Rate", width: 38, visible: true, align: "right", headerAlign: "center" },
    { key: "vatAmount", label: "VAT Amount", width: 55, visible: true, align: "right", headerAlign: "center" },
    { key: "atcCode", label: "EWT Code", width: 48, visible: true, align: "center", headerAlign: "center" },
    { key: "ewtRate", label: "ATC Rate", width: 38, visible: true, align: "right", headerAlign: "center" },
    { key: "atcAmount", label: "ATC Amount", width: 55, visible: true, align: "right", headerAlign: "center" },
    { key: "netAmount", label: "Net of VAT", width: 60, visible: true, align: "right", headerAlign: "center" },
    { key: "costCenter", label: "Cost Center", width: 70, visible: false, align: "left", headerAlign: "center" },
  ];
  return {
    fields: fields.map((item) => item.y >= 430 ? { ...item, atEndOfReport: true } : item),
    lines: [
      line("company-divider", 30, 117, width - 60, "horizontal", "#64748b"),
      line("report-title-underline", 30, 154, 414, "horizontal", blue, 2),
      { ...PettyCashVoucherInfoBackground },
      line("voucher-info-top", 540, 119, 248, "horizontal"),
      line("voucher-info-bottom", 540, 176, 248, "horizontal"),
      line("voucher-info-left", 540, 119, 58, "vertical"),
      line("voucher-info-right", 788, 119, 58, "vertical"),
      ...border("claimant-card", 30, 204, 350, 110),
      { ...line("claimant-card-header-fill", 30, 204, 350, "horizontal", paleBlue, 22), zIndex: 0 },
      ...border("claimant-card-header", 30, 204, 350, 22).map((headerLine) => ({ ...headerLine, zIndex: 2 })),
      ...border("fund-card", 392, 204, 396, 88),
      { ...line("fund-card-header-fill", 392, 204, 396, "horizontal", paleBlue, 22), zIndex: 0 },
      ...border("fund-card-header", 392, 204, 396, 22).map((headerLine) => ({ ...headerLine, zIndex: 2 })),
      line("claimant-row-1", 30, 248, 350, "horizontal"),
      line("claimant-row-2", 30, 270, 350, "horizontal"),
      line("claimant-row-3", 30, 292, 350, "horizontal"),
      line("claimant-label-divider", 148, 226, 88, "vertical"),
      line("fund-row-1", 392, 248, 396, "horizontal"),
      line("fund-row-2", 392, 270, 396, "horizontal"),
      line("fund-label-divider", 514, 226, 66, "vertical"),
      ...border("summary-box", 502, 430, 286, 94),
      line("summary-vat", 502, 453, 286, "horizontal"),
      line("summary-ewt", 502, 476, 286, "horizontal"),
      line("summary-net", 502, 499, 286, "horizontal", borderBlue, 1),
      line("summary-net-fill", 502, 500, 286, "horizontal", paleBlue, 23),
      line("signature-top", 30, 546, width - 60, "horizontal"),
      line("signature-line-1", 45, 604, 223, "horizontal", "#64748b"),
      line("signature-line-2", 298, 604, 223, "horizontal", "#64748b"),
      line("signature-line-3", 551, 604, 223, "horizontal", "#64748b"),
      line("signature-divider-left", 30, 546, 96, "vertical"),
      line("signature-divider-1", 283, 546, 96, "vertical"),
      line("signature-divider-2", 536, 546, 96, "vertical"),
      line("signature-divider-right", 787, 546, 96, "vertical"),
      line("signature-bottom", 30, 642, 758, "horizontal"),
    ].map((item) => item.y >= 430 ? { ...item, atEndOfReport: true } : item),
    pageSetup,
    tableSetup: {
      x: 30,
      y: 328,
      width: width - 60,
      fontSize: 7,
      previewRows: 1,
      rowHeight: 27,
      showBorders: true,
      showHeader: true,
      headerBackgroundColor: paleBlue,
      excludedDefaultColumnKeys: ["payee", "debit", "credit"],
      preserveColumnOrder: true,
      cellPaddingX: 2,
      footerRow: {
        label: "TOTAL",
        labelColSpan: 4,
        labelAlign: "right",
        backgroundColor: paleBlue,
        cells: { grossAmount: "totalGrossAmount", vatAmount: "totalVatAmount", atcAmount: "totalEwtAmount", netAmount: "totalNetAmount" },
      },
      borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
      columns,
    },
    marginSetup: { visible: true, top: 24, right: 24, bottom: 24, left: 24 },
  };
})();

export function normalizePettyCashVoucherLayout(layout: CustomizeReportLayout, renamePartyName = true): CustomizeReportLayout {
  const headerDefaults = PettyCashVoucherStandardDocumentPreset.fields.filter(
    (field) => field.id === "companyEmail" || field.id === "companyWebsite",
  );
  const hasOldSpacing =
    layout.fields.some((field) => field.id === "amount-words-label" && field.y === 487) &&
    layout.lines.some((line) => line.id === "signature-top" && line.y === 616);
  const spacedFields = hasOldSpacing
    ? layout.fields.map((field) => ({ ...field, y: field.y - (field.y >= 626 ? 40 : field.y >= 487 ? 20 : 0) }))
    : layout.fields;
  const hasUncompressedPreviewGap =
    (layout.tableSetup?.previewRows === 1 || layout.tableSetup?.previewRows === 2) &&
    spacedFields.some((field) => field.id === "amount-words-label" && field.y === 467);
  const notesFontSize = spacedFields.find((field) => field.id === "notes")?.fontSize ?? 7;
  const endFieldIds = new Set(PettyCashVoucherStandardDocumentPreset.fields.filter((field) => field.atEndOfReport).map((field) => field.id));
  const endLineIds = new Set(PettyCashVoucherStandardDocumentPreset.lines.filter((line) => line.atEndOfReport).map((line) => line.id));
  const fields = spacedFields.map((field) => {
    field = endFieldIds.has(field.id) ? { ...field, atEndOfReport: true } : field;
    if (renamePartyName && (field.id === "payee-name-label" || field.id === "partyName")) {
      return {
        ...field,
        ...(field.label === "Name" ? { label: "Party/Requestor Name" } : {}),
        ...(field.id === "payee-name-label" && field.value === "Name" ? { value: "Party/Requestor Name" } : {}),
      };
    }
    if (hasUncompressedPreviewGap && field.y >= 467) return { ...field, y: field.y - 30 };
    if (field.id === "payee-heading" && field.x === 32 && (field.y === 207 || field.y === 209)) {
      return { ...field, y: 209, width: 340, align: "left" as const };
    }
    if (field.id === "fund-heading" && field.x === 394 && (field.y === 207 || field.y === 209)) {
      return { ...field, y: 209, width: 360, align: "left" as const };
    }
    if ((field.id === "notes-heading" || field.id === "notes") && field.x === 38) {
      return { ...field, x: 32 };
    }
    if (field.id === "generated-at" && field.x === 520 && field.y === 762) {
      return { ...field, y: 757, fontSize: notesFontSize };
    }
    if (field.id === "generated-from" || field.id === "generated-at") {
      return { ...field, fontSize: notesFontSize };
    }
    return field;
  });
  if (renamePartyName) {
    for (const headerField of headerDefaults) {
      if (!fields.some((field) => field.id === headerField.id)) fields.push(headerField);
    }
  }
  const spacedLines = hasOldSpacing
    ? layout.lines.map((line) => ({ ...line, y: line.y - (line.y >= 616 ? 40 : line.y >= 480 ? 20 : 0) }))
    : layout.lines;
  const lines = spacedLines
    .filter((line) => !line.id.startsWith("notes-box-"))
    .map((line) => {
      line = endLineIds.has(line.id) ? { ...line, atEndOfReport: true } : line;
      if (renamePartyName && line.id === "company-divider" && line.y === 104) return { ...line, y: 117 };
      return hasUncompressedPreviewGap && line.y >= 460 ? { ...line, y: line.y - 30 } : line;
    });
  return {
    ...layout,
    fields,
    lines:
      lines.some((line) => line.id === PettyCashVoucherInfoBackground.id) || !lines.some((line) => line.id === "voucher-info-top")
        ? lines
        : [{ ...PettyCashVoucherInfoBackground }, ...lines],
    tableSetup: layout.tableSetup
      ? {
          ...layout.tableSetup,
          ...(layout.tableSetup.previewRows === 2 ? { previewRows: 1 } : {}),
          ...(layout.tableSetup.rowHeight === 30 ? { rowHeight: 27 } : {}),
        }
      : layout.tableSetup,
  };
}
