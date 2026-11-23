import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
  CustomizeReportPageSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const headerBlue = "#dbeafe";
const paleBlue = "#e0f2fe";
const border = "#94a3b8";

const pageSetup: CustomizeReportPageSetup = {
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
    id: `pccs-standard-${id}`,
    label,
    binding: "",
    type: "text",
    x,
    y,
    width,
    height,
    fontSize: 9,
    align: "left",
    bold: false,
    color: ink,
    visible: true,
    ...options,
  };
}

function line(
  id: string,
  x: number,
  y: number,
  length: number,
  vertical = false,
  thickness = 1,
  color = border,
): CustomizeReportLine {
  return {
    id: `pccs-standard-${id}`,
    label: id,
    x,
    y,
    length,
    thickness,
    orientation: vertical ? "vertical" : "horizontal",
    color,
    visible: true,
  };
}

const fields: CustomizeReportField[] = [
  // Header Branding
  field("logo", "Company Logo", 30, 18, 220, 56, { type: "image", binding: "logoImageUrl" }),
  field("company", "Company Name", 260, 14, 335, 18, { binding: "companyName", fontSize: 13, bold: true, align: "center", color: navy }),
  field("address", "Company Address", 260, 32, 335, 14, { binding: "companyAddress", fontSize: 8, align: "center" }),
  field("tin", "Company TIN", 260, 46, 335, 14, { binding: "companyTinLine", fontSize: 8, align: "center" }),
  field("contact", "Company Contact", 260, 60, 335, 14, { binding: "companyContactLine", fontSize: 8, align: "center" }),
  field("slogan", "Mission Slogan", 605, 16, 180, 50, {
    value: "People\nProcess\nTechnology\nfor a Better Tomorrow",
    fontSize: 9,
    bold: true,
    color: navy,
    align: "left",
  }),

  // Report Title
  field("title", "Report Title", 30, 88, 755, 26, { binding: "reportTitle", fontSize: 18, bold: true, align: "center", color: navy }),

  // Header Metadata (Left)
  field("lbl-fund", "Fund Label", 35, 122, 105, 16, { binding: "fundLabel", bold: true }),
  field("val-fund-sep", "Separator", 140, 122, 10, 16, { value: ":" }),
  field("val-fund", "Petty Cash Fund", 152, 122, 320, 16, { binding: "pettyCashFundName" }),

  field("lbl-custodian", "Custodian Label", 35, 140, 105, 16, { value: "Custodian", bold: true }),
  field("val-cust-sep", "Separator", 140, 140, 10, 16, { value: ":" }),
  field("val-custodian", "Custodian", 152, 140, 320, 16, { binding: "custodianName" }),

  field("lbl-code", "Fund Code Label", 35, 158, 105, 16, { value: "Fund Code", bold: true }),
  field("val-code-sep", "Separator", 140, 158, 10, 16, { value: ":" }),
  field("val-code", "Fund Code", 152, 158, 320, 16, { binding: "fundCode" }),

  field("lbl-counted-by", "Counted By Label", 35, 176, 105, 16, { value: "Counted By", bold: true }),
  field("val-cnt-sep", "Separator", 140, 176, 10, 16, { value: ":" }),
  field("val-counted-by", "Counted By", 152, 176, 320, 16, { binding: "countedBy" }),

  // Header Metadata (Right)
  field("lbl-date", "Date Label", 510, 122, 65, 16, { value: "Date", bold: true }),
  field("val-date-sep", "Separator", 575, 122, 10, 16, { value: ":" }),
  field("val-date", "Date", 588, 122, 195, 16, { binding: "countDate" }),

  field("lbl-time", "Time Label", 510, 140, 65, 16, { value: "Time", bold: true }),
  field("val-time-sep", "Separator", 575, 140, 10, 16, { value: ":" }),
  field("val-time", "Time", 588, 140, 195, 16, { binding: "countTime" }),

  field("lbl-location", "Location Label", 510, 158, 65, 16, { value: "Location", bold: true }),
  field("val-loc-sep", "Separator", 575, 158, 10, 16, { value: ":" }),
  field("val-location", "Location", 588, 158, 195, 16, { binding: "location" }),

  field("lbl-remarks", "Remarks Label", 510, 176, 65, 16, { value: "Remarks", bold: true }),
  field("val-rem-sep", "Separator", 575, 176, 10, 16, { value: ":" }),
  field("val-remarks", "Remarks", 588, 176, 195, 16, { binding: "remarks" }),

  // Section A: Cash On Hand Banner
  field("sec-a-title", "Section A Title", 30, 202, 365, 20, {
    value: "A. CASH ON HAND",
    backgroundColor: headerBlue,
    bold: true,
    fontSize: 9,
    align: "left",
  }),

  // Section B: Unreleased Checks Banner
  field("sec-b-title", "Section B Title", 415, 202, 370, 20, {
    value: "B. UNRELEASED CHECKS",
    backgroundColor: headerBlue,
    bold: true,
    fontSize: 9,
    align: "left",
  }),

  // Section A Column Headers
  field("col-a-denom", "Denomination Header", 30, 222, 120, 18, { value: "Denomination", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-a-qty", "Qty Header", 150, 222, 95, 18, { value: "Qty", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-a-amt", "Amount Header", 245, 222, 150, 18, { value: "Amount (₱)", bold: true, align: "center", backgroundColor: "#f8fafc" }),

  // Section B Column Headers
  field("col-b-bank", "Bank Header", 415, 222, 150, 18, { value: "DV No. / Bank", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-b-checkno", "Check No Header", 565, 222, 100, 18, { value: "Check No.", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-b-amt", "Amount Header", 665, 222, 120, 18, { value: "Amount (₱)", bold: true, align: "center", backgroundColor: "#f8fafc" }),

  // Section A Denomination Rows Summary
  field("sec-a-total-lbl", "Total Cash On Hand Label", 35, 412, 210, 22, { value: "Total Cash On Hand", bold: true }),
  field("sec-a-total-val", "Total Cash On Hand", 245, 412, 145, 22, { binding: "totalCashOnHand", bold: true, align: "right" }),

  // Section B Unreleased Checks Summary
  field("sec-b-total-lbl", "Total Unreleased Checks Label", 420, 412, 210, 22, { value: "Total Unreleased Checks", bold: true }),
  field("sec-b-total-val", "Total Unreleased Checks", 630, 412, 150, 22, { binding: "totalUnreleasedChecks", bold: true, align: "right" }),

  // Combined Highlight Ribbon: Total Cash & Unreleased Checks (A + B)
  field("ab-ribbon-bg", "Total A+B Background", 310, 442, 475, 34, { value: "", backgroundColor: paleBlue, zIndex: 0 }),
  field("ab-ribbon-lbl", "Total A+B Label", 325, 450, 310, 20, { value: "TOTAL CASH & UNRELEASED CHECKS (A + B)", bold: true, fontSize: 11, color: navy }),
  field("ab-ribbon-val", "Total A+B Value", 640, 450, 140, 20, { binding: "totalCashAndChecks", bold: true, fontSize: 12, align: "right", color: navy }),

  // Section C: Outstanding PCVs Banner
  field("sec-c-title", "Section C Title", 30, 486, 755, 20, {
    binding: "outstandingSectionLabel",
    backgroundColor: headerBlue,
    bold: true,
    fontSize: 9,
    align: "left",
  }),

  // Section C Column Headers
  field("col-c-pcvno", "Voucher No Header", 30, 506, 140, 18, { binding: "voucherNoLabel", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-c-date", "Date Header", 170, 506, 120, 18, { value: "Date", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-c-payee", "Payee Header", 290, 506, 340, 18, { value: "Payee / Particulars", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-c-amt", "Amount Header", 630, 506, 155, 18, { value: "Amount (₱)", bold: true, align: "center", backgroundColor: "#f8fafc" }),

  // Section C Summary Row
  field("sec-c-total-lbl", "Total Outstanding Vouchers Label", 450, 622, 175, 22, { binding: "outstandingTotalLabel", bold: true, align: "right" }),
  field("sec-c-total-val", "Total Outstanding PCVs", 630, 622, 150, 22, { binding: "totalOutstandingPcvs", bold: true, align: "right" }),

  // Section D: Summary
  field("sec-d-title", "Section D Title", 30, 654, 365, 20, {
    value: "D. SUMMARY",
    backgroundColor: headerBlue,
    bold: true,
    fontSize: 9,
    align: "left",
  }),
  field("col-d-part", "Particulars Header", 30, 674, 215, 18, { value: "Particulars", bold: true, align: "center", backgroundColor: "#f8fafc" }),
  field("col-d-amt", "Amount Header", 245, 674, 150, 18, { value: "Amount (₱)", bold: true, align: "center", backgroundColor: "#f8fafc" }),

  field("sum-cash-lbl", "Total Cash & Unreleased Checks Label", 35, 694, 205, 18, { value: "Total Cash & Unreleased Checks" }),
  field("sum-cash-val", "Total Cash & Checks Value", 245, 694, 145, 18, { binding: "totalCashAndChecks", align: "right" }),

  field("sum-pcv-lbl", "Less Vouchers Label", 35, 712, 205, 18, { binding: "outstandingLessLabel" }),
  field("sum-pcv-val", "Less PCVs Value", 245, 712, 145, 18, { binding: "totalOutstandingPcvs", align: "right" }),

  field("sum-act-lbl", "Actual Fund Label", 35, 730, 205, 18, { binding: "actualFundLabel", bold: true, color: navy }),
  field("sum-act-val", "Actual Petty Cash Value", 245, 730, 145, 18, { binding: "actualPettyCashOnHand", bold: true, align: "right", color: navy }),

  field("sum-auth-lbl", "Authorized Amount Label", 35, 748, 205, 18, { value: "Authorized Fund Amount" }),
  field("sum-auth-val", "Authorized Amount Value", 245, 748, 145, 18, { binding: "authorizedFundAmount", align: "right" }),

  field("sum-os-lbl", "Over (Short) Label", 35, 766, 205, 18, { value: "Over (Short)", bold: true, color: navy }),
  field("sum-os-val", "Over (Short) Value", 245, 766, 145, 18, { binding: "overShortAmount", bold: true, align: "right", color: navy }),

  // Section E: Remarks
  field("sec-e-title", "Section E Title", 415, 654, 370, 20, {
    value: "E. REMARKS",
    backgroundColor: headerBlue,
    bold: true,
    fontSize: 9,
    align: "left",
  }),
  field("sec-e-remarks", "Summary Remarks Content", 425, 680, 350, 96, {
    binding: "summaryRemarks",
    fontSize: 9,
    align: "left",
    verticalAlign: "top",
  }),

  // Signatures
  field("sig-prep-lbl", "Prepared By Label", 40, 810, 210, 16, { value: "Prepared by:", bold: true }),
  field("sig-prep-name", "Prepared By Name", 40, 856, 210, 16, { binding: "preparedByName", bold: true }),
  field("sig-prep-title", "Prepared By Title", 40, 872, 210, 14, { binding: "preparedByTitle" }),
  field("sig-prep-date", "Prepared Date", 40, 886, 210, 14, { binding: "preparedAtFormatted" }),

  field("sig-wit-lbl", "Witnessed By Label", 300, 810, 210, 16, { value: "Witnessed by:", bold: true }),
  field("sig-wit-name", "Witnessed By Name", 300, 856, 210, 16, { binding: "witnessedByName", bold: true }),
  field("sig-wit-title", "Witnessed By Title", 300, 872, 210, 14, { binding: "witnessedByTitle" }),
  field("sig-wit-date", "Witnessed Date", 300, 886, 210, 14, { binding: "witnessedAtFormatted" }),

  field("sig-app-lbl", "Approved By Label", 560, 810, 210, 16, { value: "Approved by:", bold: true }),
  field("sig-app-name", "Approved By Name", 560, 856, 210, 16, { binding: "approvedByName", bold: true }),
  field("sig-app-title", "Approved By Title", 560, 872, 210, 14, { binding: "approvedByTitle" }),
  field("sig-app-date", "Approved Date", 560, 886, 210, 14, { binding: "approvedAtFormatted" }),
];

const lines: CustomizeReportLine[] = [
  // Header rule
  line("header-rule", 30, 82, 755, false, 1.5, navy),

  // Section A outer border
  line("sec-a-top", 30, 202, 365, false),
  line("sec-a-bottom", 30, 434, 365, false),
  line("sec-a-left", 30, 202, 232, true),
  line("sec-a-right", 395, 202, 232, true),
  line("sec-a-hdr-divider", 30, 222, 365, false),
  line("sec-a-col-div-1", 150, 222, 212, true),
  line("sec-a-col-div-2", 245, 222, 212, true),
  line("sec-a-total-divider", 30, 410, 365, false),

  // Section B outer border
  line("sec-b-top", 415, 202, 370, false),
  line("sec-b-bottom", 415, 434, 370, false),
  line("sec-b-left", 415, 202, 232, true),
  line("sec-b-right", 785, 202, 232, true),
  line("sec-b-hdr-divider", 415, 222, 370, false),
  line("sec-b-col-div-1", 565, 222, 212, true),
  line("sec-b-col-div-2", 665, 222, 212, true),
  line("sec-b-total-divider", 415, 410, 370, false),

  // Ribbon border
  line("ribbon-top", 310, 442, 475, false, 1.5, "#38bdf8"),
  line("ribbon-bottom", 310, 476, 475, false, 1.5, "#38bdf8"),
  line("ribbon-left", 310, 442, 34, true, 1.5, "#38bdf8"),
  line("ribbon-right", 785, 442, 34, true, 1.5, "#38bdf8"),

  // Section C outer border
  line("sec-c-top", 30, 486, 755, false),
  line("sec-c-bottom", 30, 644, 755, false),
  line("sec-c-left", 30, 486, 158, true),
  line("sec-c-right", 785, 486, 158, true),
  line("sec-c-hdr-divider", 30, 506, 755, false),
  line("sec-c-col-div-1", 170, 506, 138, true),
  line("sec-c-col-div-2", 290, 506, 138, true),
  line("sec-c-col-div-3", 630, 506, 138, true),
  line("sec-c-total-divider", 30, 620, 755, false),

  // Section D border
  line("sec-d-top", 30, 654, 365, false),
  line("sec-d-bottom", 30, 786, 365, false),
  line("sec-d-left", 30, 654, 132, true),
  line("sec-d-right", 395, 654, 132, true),
  line("sec-d-hdr-divider", 30, 674, 365, false),
  line("sec-d-col-div-1", 245, 674, 112, true),
  line("sec-d-sub-div-1", 30, 728, 365, false),
  line("sec-d-sub-div-2", 30, 764, 365, false),

  // Section E border
  line("sec-e-top", 415, 654, 370, false),
  line("sec-e-bottom", 415, 786, 370, false),
  line("sec-e-left", 415, 654, 132, true),
  line("sec-e-right", 785, 654, 132, true),
  line("sec-e-hdr-divider", 415, 674, 370, false),

  // Signature lines
  line("sig-line-prep", 40, 852, 200, false, 1, "#64748b"),
  line("sig-line-wit", 300, 852, 200, false, 1, "#64748b"),
  line("sig-line-app", 560, 852, 200, false, 1, "#64748b"),
];

export const PcfRfCountSheetStandardDocumentPreset: CustomizeReportLayout = {
  fields,
  lines,
  pageSetup,
  marginSetup: {
    visible: true,
    top: 24,
    right: 24,
    bottom: 24,
    left: 24,
  },
};


function money(value: string | number | undefined, currency = "PHP") {
  const amount = typeof value === "number" ? value : Number((value || "0").toString().replace(/,/g, ""));
  return formatCurrency(Number.isFinite(amount) ? amount : 0, currency);
}

function getSignatory(signatories: FormSignatoryRow[], label: string) {
  return signatories.find((row) => row.label.toLowerCase().includes(label)) ?? null;
}

export function createPcfRfCountSheetReportData(
  values: Partial<Record<
    "currency" | "fundType" | "companyName" | "companyAddress" | "companyTinLine" | "companyContactLine" | "logoImageUrl" |
    "pettyCashFundName" | "custodianName" | "fundCode" | "countedBy" | "countDate" | "countTime" |
    "location" | "remarks" | "preparedByName" | "preparedByTitle" | "preparedAt" |
    "witnessedByName" | "witnessedByTitle" | "witnessedAt" | "approvedByName" | "approvedByTitle" |
    "approvedAt", string
  >> & Partial<Record<
    "totalCashOnHand" | "totalUnreleasedChecks" | "totalCashAndChecks" | "totalOutstandingPcvs" |
    "actualPettyCashOnHand" | "authorizedFundAmount" | "overShortAmount", string | number
  >> & { denominations?: unknown[]; checks?: unknown[]; vouchers?: unknown[] } = {},
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
): Record<string, unknown> {
  const currency = values.currency || company?.baseCurrencyCode || "PHP";
  const isRevolving = values.fundType === "REVOLVING_FUND";
  const prepared = getSignatory(signatories, "prepared");
  const witnessed = getSignatory(signatories, "witnessed") ?? getSignatory(signatories, "checked");
  const approved = getSignatory(signatories, "approved");

  return {
    companyName: company?.name || values.companyName || "FORD COMPUTE JISUN",
    companyAddress: company?.address || values.companyAddress || "123 Business Park, Malvar, Batangas 4233",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : values.companyTinLine || "VAT REG TIN: 345-345-534-534",
    companyContactLine:
      [company?.contactNumber, company?.email || company?.website].filter(Boolean).join(" | ") ||
      values.companyContactLine ||
      "Tel: (02) 8123-4567 | www.fordcomputejisun.com",
    logoImageUrl: company?.logoUrl || values.logoImageUrl || "",
    reportTitle: isRevolving ? "REVOLVING FUND COUNT SHEET" : "PETTY CASH COUNT SHEET",
    fundLabel: isRevolving ? "Revolving Fund" : "Petty Cash Fund",
    outstandingSectionLabel: isRevolving ? "C. OUTSTANDING REVOLVING FUNDS (NOT YET REPLENISHED)" : "C. OUTSTANDING PETTY CASH VOUCHERS (NOT YET REIMBURSED)",
    voucherNoLabel: isRevolving ? "RF No." : "PCV No.",
    outstandingTotalLabel: isRevolving ? "Total Outstanding RFs" : "Total Outstanding PCVs",
    outstandingLessLabel: isRevolving ? "Less: Outstanding RFs" : "Less: Outstanding PCVs",
    actualFundLabel: isRevolving ? "Actual Revolving Fund on Hand" : "Actual Petty Cash on Hand",
    pettyCashFundName: values.pettyCashFundName || (isRevolving ? "Revolving Fund" : "Petty Cash"),
    custodianName: values.custodianName || "Dandel Crusem",
    fundCode: values.fundCode || "PCF-001",
    countedBy: values.countedBy || "Accounting Department",
    countDate: values.countDate || "September 22, 2026",
    countTime: values.countTime || "2:00 PM",
    location: values.location || "Head Office",
    remarks: values.remarks || "For replenishment",
    totalCashOnHand: money(values.totalCashOnHand ?? 4910, currency),
    totalUnreleasedChecks: money(values.totalUnreleasedChecks ?? 810, currency),
    totalCashAndChecks: money(values.totalCashAndChecks ?? 5720, currency),
    totalOutstandingPcvs: money(values.totalOutstandingPcvs ?? 700, currency),
    actualPettyCashOnHand: money(values.actualPettyCashOnHand ?? 5020, currency),
    authorizedFundAmount: money(values.authorizedFundAmount ?? 5000, currency),
    overShortAmount: money(values.overShortAmount ?? 20, currency),
    summaryRemarks: values.remarks || "Cash on hand is in order and ready for replenishment.",
    preparedByName: prepared?.name || values.preparedByName || "Dandel Crusem",
    preparedByTitle: prepared?.position || values.preparedByTitle || "Accounting Staff",
    preparedAtFormatted: values.preparedAt || "Sep 22, 2026 2:00 PM",
    witnessedByName: witnessed?.name || values.witnessedByName || "Maria Santos",
    witnessedByTitle: witnessed?.position || values.witnessedByTitle || "Accounting Supervisor",
    witnessedAtFormatted: values.witnessedAt || "Sep 22, 2026 2:10 PM",
    approvedByName: approved?.name || values.approvedByName || "Randel Crusem",
    approvedByTitle: approved?.position || values.approvedByTitle || "Finance Manager",
    approvedAtFormatted: values.approvedAt || "Sep 22, 2026 2:30 PM",
    denominations: values.denominations || [],
    checks: values.checks || [],
    vouchers: values.vouchers || [],
  };
}
