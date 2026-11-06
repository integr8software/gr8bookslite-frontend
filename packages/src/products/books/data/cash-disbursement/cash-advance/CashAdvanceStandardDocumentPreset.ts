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
export const CashAdvanceStandardDocumentPreset: CustomizeReportLayout = (() => {
  const width = 1056;
  const navy = "#102044";
  const blue = "#2384c3";
  const paleBlue = "#dff2fc";
  const border = "#c6deed";
  const field = (
    id: string,
    label: string,
    binding: string,
    x: number,
    y: number,
    fieldWidth: number,
    fontSize = 10,
    bold = false,
    options: Partial<CustomizeReportField> = {},
  ): CustomizeReportField => ({
    id,
    label,
    binding,
    type: "text",
    x,
    y,
    width: fieldWidth,
    height: 18,
    fontSize,
    align: "left",
    bold,
    visible: true,
    color: navy,
    ...options,
  });
  const text = (id: string, value: string, x: number, y: number, fieldWidth: number, options: Partial<CustomizeReportField> = {}) =>
    field(id, value, "", x, y, fieldWidth, 10, false, { value, ...options });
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
  ) => field(id, label, binding, x, y, fieldWidth, 10, false, { atEndOfReport: true, ...options });
  return {
    pageSetup: { ...CustomizeReportDefaultPageSetup, format: "Letter", orientation: "landscape", width, height: 816 },
    fields: [
      text("ca-brand-name", "Gr8Books", 27, 24, 198, { fontSize: 30, height: 41, bold: true }),
      text("ca-brand-neo", "Neo", 209, 26, 90, { fontSize: 29, height: 39, bold: true, color: blue }),
      text("ca-brand-tagline", "Smart Accounting for a Brighter Business", 28, 66, 275, { fontSize: 10 }),
      field("companyName", "Company Name", "companyName", 322, 15, 422, 16, true, { align: "center", height: 20 }),
      field("companyAddress", "Company Address", "companyAddress", 322, 36, 422, 10, false, { align: "center", height: 18 }),
      field("vatRegTin", "VAT REG TIN", "vatRegTin", 322, 54, 422, 10, false, { align: "center" }),
      field("telephoneNo", "Telephone No.", "telephoneNo", 322, 71, 422, 10, false, { align: "center" }),
      field("companyEmail", "Email", "companyEmail", 322, 87, 422, 10, false, { align: "center" }),
      field("companyWebsite", "Website", "companyWebsite", 322, 99, 422, 10, false, { align: "center", height: 13 }),
      text("ca-slogan", "People\nProcess\nTechnology", 873, 16, 154, { fontSize: 15, height: 62, bold: true }),
      text("ca-slogan-tagline", "for a Better Tomorrow", 873, 78, 160, { fontSize: 10 }),
      field("reportTitle", "Report Title", "reportTitle", 28, 120, 600, 29, true, { height: 43 }),
      text("ca-no-label", "CA No.", 764, 140, 95, { bold: true }),
      field("documentNo", "CA No.", "documentNo", 870, 137, 153, 20, true, { height: 31 }),
      text("employee-heading", "Employee Information", 38, 181, 300, { bold: true, fontSize: 12 }),
      text("project-heading", "Project / Account Information", 365, 181, 370, { bold: true, fontSize: 12 }),
      text("employee-code-label", "Employee Code", 39, 211, 115),
      text("employee-name-label", "Requestor Name", 39, 233, 115),
      text("department-label", "Department", 39, 255, 115),
      text("position-label", "Position", 39, 277, 115),
      field("employeeCode", "Employee Code", "employeeCode", 163, 211, 180),
      field("partyName", "Requestor Name", "partyName", 163, 233, 180),
      field("department", "Department", "department", 163, 255, 180),
      field("position", "Position", "position", 163, 277, 180),
      text("project-code-label", "Project Code", 366, 211, 105),
      text("project-name-label", "Project Name", 366, 233, 105),
      text("account-label", "Default Account", 366, 255, 105),
      text("center-label", "Cost Center", 366, 277, 105),
      text("purpose-label", "Remarks", 366, 295, 105),
      field("projectCode", "Project Code", "projectCode", 483, 211, 248),
      field("projectName", "Project Name", "projectName", 483, 233, 248),
      field("accountTitle", "Default Account", "accountTitle", 483, 255, 248),
      field("costCenter", "Cost Center", "costCenter", 483, 277, 248),
      field("ca-purpose", "Remarks", "purpose", 483, 295, 248, 10, false, { height: 31 }),
      text("ca-date-label", "CA Date", 764, 187, 110),
      text("liquidation-label", "Required Liquidation Date", 764, 212, 145),
      text("status-label", "Status", 764, 237, 110),
      field("documentDate", "CA Date", "documentDate", 914, 187, 112),
      field("liquidationDate", "Required Liquidation Date", "liquidationDate", 914, 212, 112),
      field("status", "Status", "status", 914, 237, 112),
      text("details-heading", "Cash Advance Details", 38, 338, 400, { bold: true, fontSize: 12 }),
      endField("terms-heading", "Terms and Conditions", "", 38, 17, 630, { value: "Terms and Conditions", bold: true, fontSize: 12 }),
      endField("terms", "Terms and Conditions", "terms", 39, 43, 622, { height: 79, fontSize: 10 }),
      endField("total-label", "Total Cash Advance Amount", "", 695, 18, 210, { value: "Total Cash Advance Amount", bold: true }),
      endField("totalAmount", "Total Cash Advance Amount", "totalAmount", 894, 15, 128, {
        fontSize: 19,
        bold: true,
        align: "right",
        height: 31,
      }),
      endField("requested-label", "Requested By", "", 38, 133, 225, { value: "Requested By:", bold: true }),
      endField("checked-label", "Checked By", "", 288, 133, 225, { value: "Checked By:", bold: true }),
      endField("approved-label", "Approved By", "", 538, 133, 225, { value: "Approved By:", bold: true }),
      endField("received-label", "Received By", "", 788, 133, 225, { value: "Received By:", bold: true }),
      endField("preparedBy", "Requested By", "preparedBy", 38, 193, 225, { bold: true }),
      endField("verifiedBy", "Checked By", "verifiedBy", 288, 193, 225, { bold: true }),
      endField("approvedBy", "Approved By", "approvedBy", 538, 193, 225, { bold: true }),
      endField("receivedBy", "Received By", "receivedBy", 788, 193, 225, { bold: true }),
      endField("preparedPosition", "Requested By Position", "preparedPosition", 38, 211, 225),
      endField("verifiedPosition", "Checked By Position", "verifiedPosition", 288, 211, 225),
      endField("approvedPosition", "Approved By Position", "approvedPosition", 538, 211, 225),
      endField("receivedPosition", "Received By Position", "receivedPosition", 788, 211, 225),
      endField("requestedDate", "Requested Date", "requestedDate", 38, 230, 225),
      endField("attachments-label", "Attachments", "", 28, 252, 120, { value: "Attachments:", bold: true }),
      endField("attachments", "Attachments", "attachments", 156, 252, 870),
    ],
    lines: [
      line("ca-slogan-rule", 855, 16, 83, "vertical", blue),
      line("header-rule", 28, 114, width - 56, "horizontal", blue),
      line("ca-no-fill", 752, 135, 276, "horizontal", "#edf8fe", 40),
      ...box("ca-no", 752, 135, 276, 40),
      line("employee-heading-fill", 28, 177, 321, "horizontal", paleBlue, 26),
      line("project-heading-fill", 357, 177, 386, "horizontal", paleBlue, 26),
      ...box("employee-card", 28, 177, 321, 153),
      ...box("project-card", 357, 177, 386, 153),
      line("details-heading-fill", 28, 334, width - 56, "horizontal", paleBlue, 26),
      ...box("details-heading", 28, 334, width - 56, 26),
      line("terms-heading-fill", 28, 12, 641, "horizontal", paleBlue, 27, true),
      line("total-fill", 683, 12, 345, "horizontal", paleBlue, 40, true),
      ...box("terms", 28, 12, 641, 108, true),
      ...box("total", 683, 12, 345, 40, true),
      ...box("requested", 28, 128, 246, 117, true),
      ...box("checked", 279, 128, 246, 117, true),
      ...box("approved", 530, 128, 246, 117, true),
      ...box("received", 781, 128, 246, 117, true),
      line("requested-signature", 38, 185, 225, "horizontal", navy, 1, true),
      line("checked-signature", 288, 185, 225, "horizontal", navy, 1, true),
      line("approved-signature", 538, 185, 225, "horizontal", navy, 1, true),
      line("received-signature", 788, 185, 225, "horizontal", navy, 1, true),
    ],
    tableSetup: {
      x: 28,
      y: 360,
      width: width - 56,
      fontSize: 10,
      previewRows: 5,
      rowHeight: 28,
      showBorders: true,
      showHeader: true,
      headerBackgroundColor: "#eef8fe",
      cellPaddingX: 6,
      preserveColumnOrder: true,
      borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
      columns: [
        { key: "lineNo", label: "#", width: 42, visible: true, align: "center", headerAlign: "center" },
        { key: "expenseCategory", label: "Expense Category", width: 176, visible: true, align: "left", headerAlign: "center" },
        { key: "particulars", label: "Particulars", width: 516, visible: true, align: "left", headerAlign: "center" },
        { key: "dateNeeded", label: "Date Needed", width: 127, visible: true, align: "center", headerAlign: "center" },
        { key: "amount", label: "Amount (PHP)", width: 139, visible: true, align: "right", headerAlign: "center" },
      ],
    },
    marginSetup: { visible: true, top: 20, right: 20, bottom: 20, left: 20 },
  };
})();

export function normalizeCashAdvanceLayout(layout: CustomizeReportLayout): CustomizeReportLayout {
  const isOldDefault =
    layout.lines.length === 1 &&
    layout.lines[0]?.id === "header-rule" &&
    layout.tableSetup?.y === 350 &&
    layout.fields.some((field) => field.id === "employee-code-label" && field.y === 185) &&
    layout.fields.some((field) => field.id === "attachments-label" && field.y === 755);

  if (isOldDefault) return CashAdvanceStandardDocumentPreset;
  const columns = layout.tableSetup?.columns;
  if (!columns?.some((column) => column.key === "remarks")) return layout;
  const hasParticulars = columns.some((column) => column.key === "particulars");
  const remarksWidth = columns.filter((column) => column.key === "remarks").reduce((width, column) => width + column.width, 0);
  return {
    ...layout,
    tableSetup: {
      ...layout.tableSetup!,
      columns: hasParticulars
        ? columns.filter((column) => column.key !== "remarks").map((column) => column.key === "particulars"
          ? { ...column, width: column.width + remarksWidth }
          : column)
        : columns.map((column) => column.key === "remarks" ? { ...column, key: "particulars", label: "Particulars" } : column),
    },
  };
}
