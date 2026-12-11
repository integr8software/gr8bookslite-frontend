import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import {
  PcfRfCountSheetFundTypeLabels,
  PcfRfCountSheetReports,
  PcfRfCountSheetVoucherLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { formatPcfRfCountTime } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";
import type {
  PcfRfCountSheetFundType,
  PcfRfCountSheetPrintData,
  PcfRfCountSheetReportData,
} from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime, formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

// Default PCF/RF Count Sheet layout. It reproduces the module's standard printout: the header, details,
// Section A table and signatures are editable in Customized Reports; Sections B-E are fixed and follow Section A.

const slate900 = "#0f172a";
const slate700 = "#334155";
const slate600 = "#475569";
const slate500 = "#64748b";
const slate300 = "#cbd5e1";
const slate200 = "#e2e8f0";
const slate50 = "#f8fafc";
const sky100 = "#e0f2fe";
const sky50 = "#f0f9ff";
const sky300 = "#7dd3fc";
const blue950 = "#172554";
const blue900 = "#1e3a8a";

const left = 30;
const width = 756;
const metaRows = [140, 156, 172, 188];

function field(
  id: string,
  label: string,
  x: number,
  y: number,
  fieldWidth: number,
  height: number,
  options: Partial<CustomizeReportField> = {},
): CustomizeReportField {
  return {
    id: `prcs-${id}`,
    label,
    binding: "",
    type: "text",
    x,
    y,
    width: fieldWidth,
    height,
    fontSize: 12,
    align: "left",
    bold: false,
    color: slate900,
    visible: true,
    ...options,
  };
}

function line(id: string, x: number, y: number, length: number, options: Partial<CustomizeReportLine> = {}): CustomizeReportLine {
  return {
    id: `prcs-${id}`,
    label: id,
    x,
    y,
    length,
    thickness: 1,
    orientation: "horizontal",
    color: slate300,
    visible: true,
    ...options,
  };
}

function metaField(id: string, label: string, binding: string, row: number, column: "left" | "right"): CustomizeReportField[] {
  const y = metaRows[row];
  const [labelX, labelWidth, valueWidth] = column === "left" ? [left, 140, 208] : [424, 96, 254];
  return [
    field(`${id}-label`, `${label} Label`, labelX, y, labelWidth, 16, { value: label, bold: true }),
    field(`${id}-separator`, `${label} Separator`, labelX + labelWidth, y, 12, 16, { value: ":" }),
    field(id, label, labelX + labelWidth + 12, y, valueWidth, 16, { binding }),
  ];
}

function signature(id: string, title: string, x: number, nameBinding: string, dateBinding: string) {
  const end = { atEndOfReport: true };
  return {
    fields: [
      field(`${id}-title`, `${title} Label`, x, 952, 236, 14, { ...end, value: `${title}:`, fontSize: 11, bold: true, color: "#1e293b" }),
      field(`${id}-name`, `${title} Name`, x, 994, 236, 14, { ...end, binding: nameBinding, fontSize: 11, bold: true }),
      field(`${id}-date`, `${title} Date`, x, 1010, 236, 12, { ...end, binding: dateBinding, fontSize: 9, color: slate500 }),
    ],
    line: line(`${id}-signature-line`, x, 990, 236, { ...end, color: "#94a3b8" }),
  };
}

const signatures = [
  signature("prepared", "Prepared by", left, "preparedByName", "preparedAt"),
  signature("witnessed", "Witnessed by", 290, "witnessedByName", "witnessedAt"),
  signature("approved", "Approved by", 550, "approvedByName", "approvedAt"),
];

const fields: CustomizeReportField[] = [
  field("logo", "Company Logo", left, 20, 144, 64, { type: "image", binding: "logoImageUrl" }),
  field("company-name", "Company Name", 219, 20, 378, 18, { binding: "companyName", fontSize: 14, bold: true, align: "center" }),
  field("company-address", "Company Address", 219, 40, 378, 14, { binding: "companyAddress", fontSize: 10, align: "center", color: slate600 }),
  field("company-tin", "Company TIN", 219, 54, 378, 14, { binding: "companyTinLine", fontSize: 10, align: "center", color: slate600 }),
  field("company-contact", "Company Contact", 219, 68, 378, 14, { binding: "companyContactLine", fontSize: 10, align: "center", color: slate600 }),
  field("title", "Report Title", left, 104, width, 26, { binding: "reportTitle", fontSize: 18, bold: true, align: "center", color: blue950 }),
  ...metaField("fund-type", "Fund", "fundTypeLabel", 0, "left"),
  ...metaField("custodian", "Custodian Name", "custodianName", 1, "left"),
  ...metaField("responsibility-center", "Responsibility Center", "responsibilityCenter", 2, "left"),
  ...metaField("count-date", "Date of Count", "countDate", 0, "right"),
  ...metaField("count-time", "Time of Count", "countTime", 1, "right"),
  ...metaField("sheet-no", "Sheet No.", "sheetNo", 2, "right"),
  field("section-a-title", "Section A Title", left, 216, width, 20, {
    value: "  A. CASH ON HAND",
    fontSize: 11,
    bold: true,
    backgroundColor: sky100,
  }),
  ...signatures.flatMap((item) => item.fields),
];

const lines: CustomizeReportLine[] = [
  line("header-rule", left, 92, width, { thickness: 2, color: slate900 }),
  line("section-a-top", left, 216, width),
  line("section-a-left", left, 216, 20, { orientation: "vertical" }),
  line("section-a-right", left + width - 1, 216, 20, { orientation: "vertical" }),
  line("signature-rule", left, 940, width, { atEndOfReport: true, color: slate200 }),
  ...signatures.map((item) => item.line),
];

const tableSetup: CustomizeReportTableSetup = {
  x: left,
  y: 236,
  width,
  fontSize: 11,
  rowHeight: 20,
  previewRows: 6,
  showHeader: true,
  showBorders: true,
  headerAlign: "left",
  headerBackgroundColor: slate50,
  headerColor: slate700,
  borderColor: slate300,
  cellPaddingX: 8,
  preserveColumnOrder: true,
  footerRow: {
    label: "Total Cash on Hand",
    labelColSpan: 3,
    labelAlign: "left",
    backgroundColor: sky50,
    cells: { amount: "totalCashOnHand" },
  },
  borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
  columns: [
    { key: "denomination", label: "Denomination", width: 336, visible: true, align: "left" },
    { key: "denominationType", label: "Type", width: 120, visible: true, align: "left" },
    { key: "quantity", label: "Qty", width: 120, visible: true, align: "right", headerAlign: "right" },
    { key: "amount", label: "Amount (₱)", width: 180, visible: true, align: "right", headerAlign: "right" },
  ],
};

export const PcfRfCountSheetStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup: {
    format: "Letter",
    orientation: "portrait",
    width: 816,
    height: 1056,
    applyTo: "whole-document",
    firstPageSource: "Default tray",
    otherPagesSource: "Default tray",
    headerHeight: 104,
    footerHeight: 96,
    showSectionGuides: true,
  },
  marginSetup: { visible: true, top: 24, right: 24, bottom: 24, left: 24 },
  tableSetup,
};

const PcfRfCountSheetReportIds = new Set(Object.values(PcfRfCountSheetReports).map((report) => report.reportId));

export function isPcfRfCountSheetReportId(reportId: string | undefined | null) {
  return Boolean(reportId && PcfRfCountSheetReportIds.has(reportId));
}

export function getPcfRfCountSheetReportFundType(reportId: string | undefined | null): PcfRfCountSheetFundType {
  return reportId === PcfRfCountSheetReports.REVOLVING_FUND.reportId ? "REVOLVING_FUND" : "PETTY_CASH";
}

function orDash(value: string | null | undefined) {
  return value?.trim() ? value : "—";
}

function peso(value: number) {
  return `₱${formatAmount(value)}`;
}

function formatSignatoryDate(value: string | null | undefined) {
  return value ? formatDateTime(new Date(value), { timeZone: "Asia/Manila" }) : "";
}

export function createPcfRfCountSheetReportData(
  data: PcfRfCountSheetPrintData,
  company?: WorkspaceCompanyRecord,
  logoFallbackUrl = "",
): PcfRfCountSheetReportData {
  const isRevolving = data.fundType === "REVOLVING_FUND";
  const labels = PcfRfCountSheetVoucherLabels[data.fundType];
  const isShort = data.overShortAmount < 0;

  return {
    companyName: company?.name ?? "",
    companyAddress: company?.address ?? "",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    companyContactLine: [company?.contactNumber, company?.website].filter(Boolean).join(" | "),
    logoImageUrl: company?.logoUrl || logoFallbackUrl,
    reportTitle: `${isRevolving ? "REVOLVING FUND" : "PETTY CASH"} COUNT SHEET`,
    // One custodian can hold several funds, so the fund itself is printed with its type.
    fundTypeLabel: [PcfRfCountSheetFundTypeLabels[data.fundType], [data.fundCode, data.fundName].filter(Boolean).join(" ")].filter(Boolean).join(": "),
    custodianName: orDash(data.custodianNameSnapshot),
    custodianCode: orDash(data.custodianCodeSnapshot),
    responsibilityCenter: orDash(
      [data.responsibilityCenterCode, data.responsibilityCenterName].filter(Boolean).join(" - "),
    ),
    responsibilityCenterCode: orDash(data.responsibilityCenterCode),
    countDate: orDash(data.countDate ? formatTransactionDisplayDate(data.countDate) : ""),
    countTime: orDash(formatPcfRfCountTime(data.countTime)),
    sheetNo: orDash(data.sheetNo),
    remarks: orDash(data.remarks),
    items: data.denominations
      .filter((row) => row.quantity > 0 || row.kind !== null)
      .map((row) => ({
        denomination: row.label,
        denominationType: row.kind === "BILL" ? "Bill" : row.kind === "COIN" ? "Coin" : "—",
        quantity: row.quantity > 0 ? String(row.quantity) : "-",
        amount: row.amount > 0 ? formatAmount(row.amount) : "-",
      })),
    checks: data.checks.map((check) => ({
      checkDate: formatTransactionDisplayDate(check.checkDate) || "-",
      dvNo: check.dvNo || "-",
      bankName: check.bankName || check.bankPayee || "-",
      checkNo: check.checkNo,
      payee: check.payee || "-",
      status: check.status === "RELEASED" ? (check.isOnHand ? "Released, on hand" : "Released") : "Unreleased",
      amount: formatAmount(check.amount),
    })),
    vouchers: data.vouchers.map((voucher) => ({
      voucherNo: voucher.voucherNo,
      date: formatTransactionDisplayDate(voucher.date) || "-",
      payee: voucher.payee || "-",
      particulars: voucher.particulars || "-",
      amount: formatAmount(voucher.amount),
    })),
    outstandingSectionTitle: `C. ${labels.section.toUpperCase()} ${isRevolving ? "(NOT YET REPLENISHED)" : "(NOT YET REIMBURSED)"}`,
    voucherNumberLabel: labels.number,
    outstandingTotalLabel: labels.total,
    outstandingLessLabel: labels.less,
    actualFundLabel: labels.actual,
    totalCashOnHand: peso(data.totalCashOnHand),
    totalUnreleasedChecks: peso(data.totalUnreleasedChecks),
    // Checks on hand: released replenishment checks the counter found, counted toward the fund.
    totalCashAndChecks: formatAmount(data.totalEligibleItems),
    totalOutstandingVouchers: formatAmount(data.totalOutstandingPcvs),
    actualFundOnHand: formatAmount(data.totalFundAccountedFor),
    settlementAdjustmentAmount: formatAmount(data.settlementAdjustmentAmount ?? 0),
    reconciliationBasis: formatAmount(data.authorizedFundAmount + (data.settlementAdjustmentAmount ?? 0)),
    authorizedFundAmount: formatAmount(data.authorizedFundAmount),
    overShortAmount: isShort ? `(${formatAmount(Math.abs(data.overShortAmount))})` : formatAmount(data.overShortAmount),
    // Prepared By is the user who created the sheet and Approved By the approver; Witnessed By is signed on paper.
    preparedByName: data.preparedBy ?? "",
    preparedAt: formatSignatoryDate(data.preparedAt),
    witnessedByName: "",
    witnessedAt: "",
    approvedByName: data.approvedBy ?? "",
    approvedAt: formatSignatoryDate(data.approvedAt),
  };
}

/** Designer sample for one fund type, built through the same mapper as real sheets. */
export function createPcfRfCountSheetSampleReportData(fundType: PcfRfCountSheetFundType, company?: WorkspaceCompanyRecord, logoFallbackUrl = "") {
  const voucherPrefix: "PCV" | "RF" = fundType === "REVOLVING_FUND" ? "RF" : "PCV";
  const denominations = [
    { denomination: 1000, kind: "BILL" as const, label: "₱1,000.00", quantity: 3 },
    { denomination: 500, kind: "BILL" as const, label: "₱500.00", quantity: 2 },
    { denomination: 100, kind: "BILL" as const, label: "₱100.00", quantity: 8 },
    { denomination: 20, kind: "BILL" as const, label: "₱20.00", quantity: 5 },
    { denomination: 10, kind: "COIN" as const, label: "₱10.00", quantity: 1 },
  ].map((row) => ({ ...row, amount: row.denomination * row.quantity }));

  return createPcfRfCountSheetReportData(
    {
      sheetNo: `${fundType === "REVOLVING_FUND" ? "RFCS" : "PCCS"}-000001`,
      countDate: "2026-09-22",
      countTime: "14:00",
      fundType,
      fundId: "1",
      fundCode: fundType === "REVOLVING_FUND" ? "RFF-000001" : "PCF-000001",
      fundName: fundType === "REVOLVING_FUND" ? "Operations Revolving Fund" : "Head Office Petty Cash",
      countPurpose: "REGULAR",
      incomingCustodianPartyId: "",
      incomingCustodianName: "",
      onHandCheckKeys: [],
      custodianCodeSnapshot: "EMP-0001",
      custodianNameSnapshot: "Juan Dela Cruz",
      responsibilityCenterId: "1",
      responsibilityCenterCode: "RC-ADM",
      responsibilityCenterName: "Administration",
      remarks: "Cash on hand is in order and ready for replenishment.",
      authorizedFundAmount: 5600,
      status: "APPROVED",
      denominations,
      checks: [
        { dvId: "1", dvNo: "DV-000014", checkDate: "2026-09-20", bankName: "BDO", checkNo: "0012345", payee: "ABC Supplies", bankPayee: "", amount: 810, status: "UNRELEASED", isOnHand: false },
      ],
      vouchers: [
        { sourceModule: voucherPrefix, sourceId: "1", voucherNo: `${voucherPrefix}-000031`, date: "2026-09-19", payee: "Grab", particulars: "Transportation", amount: 450 },
        { sourceModule: voucherPrefix, sourceId: "2", voucherNo: `${voucherPrefix}-000032`, date: "2026-09-21", payee: "7-Eleven", particulars: "Office snacks", amount: 250 },
      ],
      // Imprest sample: cash 4,910 + outstanding 700 = 5,610 against the 5,600 fund (over 10); the unreleased check is not added.
      totalCashOnHand: 4910,
      totalUnreleasedChecks: 810,
      totalOutstandingPcvs: 700,
      totalEligibleItems: 0,
      totalFundAccountedFor: 5610,
      overShortAmount: 10,
      countResult: "OVERAGE",
      preparedBy: "Maria Santos",
      preparedAt: "2026-09-22T06:00:00.000Z",
      approvedBy: "Jose Rizal",
      approvedAt: "2026-09-22T06:30:00.000Z",
    },
    company,
    logoFallbackUrl,
  );
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character,
  );
}

function rows<T extends Record<string, string>>(items: T[], columns: Array<{ key: keyof T; align?: "right" | "center" }>, emptyText: string) {
  if (!items.length) {
    return `<tr><td colspan="${columns.length}" class="prcs-empty">${escapeHtml(emptyText)}</td></tr>`;
  }
  return items
    .map((item) => `<tr>${columns.map((column) => `<td class="${column.align ?? ""}">${escapeHtml(item[column.key])}</td>`).join("")}</tr>`)
    .join("");
}

/** Sections B-E, inserted after the Section A table. Values are escaped here, so it is final HTML. */
export function createPcfRfCountSheetAfterItemsHtml(data: PcfRfCountSheetReportData) {
  const totalRow = (label: string, colSpan: number, value: string) =>
    `<tfoot><tr class="prcs-total"><td colspan="${colSpan}" class="right">${escapeHtml(label)}</td><td class="right prcs-strong">${escapeHtml(value)}</td></tr></tfoot>`;

  return `
  <style>
    .prcs-after { margin: 12px 0 24px ${left}px; width: ${width}px; font-family: Arial, Helvetica, sans-serif; color: ${slate900}; font-size: 11px; }
    .prcs-section { border: 1px solid ${slate300}; margin-bottom: 12px; break-inside: avoid; page-break-inside: avoid; }
    .prcs-title { background: ${sky100}; border-bottom: 1px solid ${slate300}; padding: 4px 8px; font-weight: 700; }
    .prcs-table { width: 100%; border-collapse: collapse; }
    .prcs-table th { background: ${slate50}; color: ${slate700}; font-weight: 600; text-align: left; padding: 4px 8px; border-bottom: 1px solid ${slate200}; border-right: 1px solid ${slate200}; }
    .prcs-table td { padding: 2px 8px; border-right: 1px solid ${slate200}; border-bottom: 1px solid #f1f5f9; font-weight: 500; }
    .prcs-table th:last-child, .prcs-table td:last-child { border-right: 0; }
    .prcs-table .right { text-align: right; }
    .prcs-table .center { text-align: center; }
    .prcs-empty { padding: 12px 8px !important; text-align: center; font-style: italic; color: #94a3b8; }
    .prcs-total td { background: ${sky50}; border-top: 1px solid ${slate300}; font-weight: 700; padding: 4px 8px; }
    .prcs-strong { color: ${blue900}; font-weight: 800 !important; }
    .prcs-ribbon { display: flex; justify-content: space-between; align-items: center; border: 1px solid ${sky300}; background: ${sky100}; padding: 8px; margin-bottom: 12px; font-size: 12px; }
    .prcs-ribbon strong { letter-spacing: 0.05em; color: #1e293b; }
    .prcs-ribbon span { font-size: 14px; font-weight: 900; color: ${blue950}; }
    .prcs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; break-inside: avoid; page-break-inside: avoid; }
    .prcs-grid .prcs-section { margin-bottom: 0; display: flex; flex-direction: column; }
    .prcs-summary td { padding: 4px 8px; border-right: 0; }
    .prcs-summary .prcs-highlight td { background: ${slate50}; border-top: 1px solid ${slate200}; border-bottom: 1px solid ${slate200}; font-weight: 700; }
    .prcs-remarks { flex: 1; padding: 12px; line-height: 1.6; color: ${slate700}; white-space: pre-wrap; }
  </style>
  <div class="prcs-after">
    <div class="prcs-section">
      <div class="prcs-title">B. CHECKS (UNRELEASED: SHOWN ONLY; RELEASED: COUNTED WHEN ON HAND)</div>
      <table class="prcs-table">
        <thead><tr><th style="width:96px">Date</th><th style="width:96px">DV No.</th><th>Bank</th><th style="width:80px">Check No.</th><th>Payee</th><th style="width:110px">Status</th><th class="right" style="width:96px">Amt. (₱)</th></tr></thead>
        <tbody>${rows(data.checks, [{ key: "checkDate" }, { key: "dvNo" }, { key: "bankName" }, { key: "checkNo" }, { key: "payee" }, { key: "status" }, { key: "amount", align: "right" }], "None")}</tbody>
        ${totalRow("Total Unreleased Checks (not counted)", 6, data.totalUnreleasedChecks)}
      </table>
    </div>
    <div class="prcs-section">
      <div class="prcs-title">${escapeHtml(data.outstandingSectionTitle)}</div>
      <table class="prcs-table">
        <thead><tr><th style="width:112px">${escapeHtml(data.voucherNumberLabel)}</th><th style="width:96px">Date</th><th>Payee</th><th>Particulars</th><th class="right" style="width:96px">Amount (₱)</th></tr></thead>
        <tbody>${rows(data.vouchers, [{ key: "voucherNo" }, { key: "date" }, { key: "payee" }, { key: "particulars" }, { key: "amount", align: "right" }], "No outstanding vouchers.")}</tbody>
        ${totalRow(data.outstandingTotalLabel, 4, `₱${data.totalOutstandingVouchers}`)}
      </table>
    </div>
    <div class="prcs-grid">
      <div class="prcs-section">
        <div class="prcs-title">D. SUMMARY</div>
        <table class="prcs-table prcs-summary"><tbody>
          <tr><td>Cash on Hand</td><td class="right">${escapeHtml(data.totalCashOnHand)}</td></tr>
          <tr><td>${escapeHtml(data.outstandingLessLabel)}</td><td class="right">${escapeHtml(data.totalOutstandingVouchers)}</td></tr>
          <tr><td>Add: Checks on Hand</td><td class="right">${escapeHtml(data.totalCashAndChecks)}</td></tr>
          <tr class="prcs-highlight"><td>${escapeHtml(data.actualFundLabel)}</td><td class="right prcs-strong">${escapeHtml(data.actualFundOnHand)}</td></tr>
          <tr><td>Authorized Fund Amount</td><td class="right">${escapeHtml(data.authorizedFundAmount)}</td></tr>
          <tr><td>Prior Posted Settlements</td><td class="right">${escapeHtml(data.settlementAdjustmentAmount)}</td></tr>
          <tr><td>Reconciliation Basis</td><td class="right">${escapeHtml(data.reconciliationBasis)}</td></tr>
          <tr class="prcs-total"><td>Over (Short)</td><td class="right prcs-strong">${escapeHtml(data.overShortAmount)}</td></tr>
        </tbody></table>
      </div>
      <div class="prcs-section">
        <div class="prcs-title">E. REMARKS</div>
        <div class="prcs-remarks">${escapeHtml(data.remarks)}</div>
      </div>
    </div>
  </div>`;
}
