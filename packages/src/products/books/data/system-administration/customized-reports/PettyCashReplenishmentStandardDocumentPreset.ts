import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import {
  calculatePettyCashReplenishmentReportTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportEntries,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";
import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportLine,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

const navy = "#102653";
const ink = "#17243b";
const pale = "#e5f2fd";
const border = "#c7d7e7";
const endOffset = 490;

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
    id: `pcr-standard-${id}`,
    label,
    binding: "",
    type: "text",
    x,
    y: options.atEndOfReport ? y + endOffset : y,
    width,
    height,
    fontSize: 11,
    align: "left",
    bold: false,
    color: ink,
    visible: true,
    ...options,
  };
}

function line(id: string, x: number, y: number, length: number, vertical = false, atEndOfReport = false): CustomizeReportLine {
  return {
    id: `pcr-standard-${id}`,
    label: id,
    x,
    y: atEndOfReport ? y + endOffset : y,
    length,
    thickness: 1,
    orientation: vertical ? "vertical" : "horizontal",
    color: border,
    visible: true,
    atEndOfReport,
  };
}

const fields: CustomizeReportField[] = [
  field("logo", "Company Logo", 30, 18, 255, 70, { type: "image", binding: "logoImageUrl" }),
  field("company", "Company Name", 325, 12, 475, 26, { binding: "companyName", fontSize: 17, bold: true, align: "center", color: navy }),
  field("address", "Company Address", 325, 39, 475, 22, { binding: "companyAddress", align: "center" }),
  field("tin", "Company TIN", 325, 61, 475, 19, { binding: "companyTinLine", align: "center" }),
  field("contact", "Company Contact", 325, 81, 475, 34, { binding: "companyContactLine", align: "center", verticalAlign: "top" }),
  field("slogan", "Company Slogan", 910, 28, 185, 64, { binding: "companySlogan", fontSize: 13, bold: true, color: navy }),
  field("title", "Report Title", 60, 126, 1003, 43, { binding: "reportTitle", fontSize: 26, bold: true, align: "center", color: navy }),
  field("meta-background", "Replenishment Information Background", 30, 176, 1063, 84, { value: "", backgroundColor: "#f0f8ff", zIndex: 0 }),
  field("custodian-label", "Custodian Name Label", 43, 184, 145, 20, { value: "Custodian Name", bold: true }),
  field("custodian", "Custodian Name", 199, 184, 570, 20, { binding: "custodianName" }),
  field("fund-label", "Petty Cash Fund Label", 43, 208, 145, 20, { value: "Petty Cash Fund", bold: true }),
  field("fund", "Petty Cash Fund", 199, 208, 570, 20, { binding: "pettyCashFund" }),
  field("remarks-label", "Remarks Label", 43, 232, 145, 20, { value: "Remarks", bold: true }),
  field("remarks", "Remarks", 199, 232, 570, 20, { binding: "remarks" }),
  field("date-label", "Date Label", 860, 184, 65, 20, { value: "Date", bold: true }),
  field("date", "Date", 932, 184, 150, 20, { binding: "documentDate" }),
];

const endFields: CustomizeReportField[] = [
  field("total-background", "Total Background", 30, 0, 1063, 35, { value: "", backgroundColor: pale, atEndOfReport: true, zIndex: 0 }),
  field("total-label", "Total Label", 430, 7, 80, 20, { value: "TOTAL", bold: true, align: "right", atEndOfReport: true }),
  field("total-gross", "Total Gross Amount", 516, 7, 99, 20, { binding: "grossAmount", bold: true, align: "right", atEndOfReport: true }),
  field("total-net", "Total Net of VAT", 615, 7, 96, 20, { binding: "netAmount", bold: true, align: "right", atEndOfReport: true }),
  field("total-vat", "Total VAT", 711, 7, 91, 20, { binding: "vatAmount", bold: true, align: "right", atEndOfReport: true }),
  field("total-ewt", "Total EWT", 802, 7, 91, 20, { binding: "ewtAmount", bold: true, align: "right", atEndOfReport: true }),
  field("words-label", "Amount in Words Label", 31, 46, 260, 18, { value: "Amount in Words:", bold: true, atEndOfReport: true }),
  field("words", "Amount in Words", 31, 65, 760, 26, { binding: "amountInWords", atEndOfReport: true }),
  field("prepared-label", "Prepared by Label", 42, 103, 240, 18, { value: "Prepared by:", bold: true, atEndOfReport: true }),
  field("checked-label", "Checked by Label", 304, 103, 240, 18, { value: "Checked by:", bold: true, atEndOfReport: true }),
  field("approved-label", "Approved by Label", 566, 103, 240, 18, { value: "Approved by:", bold: true, atEndOfReport: true }),
  field("prepared-signature-image", "Prepared Signature", 42, 126, 237, 30, {
    type: "image",
    binding: "preparedSignature",
    atEndOfReport: true,
  }),
  field("checked-signature-image", "Checked Signature", 304, 126, 237, 30, {
    type: "image",
    binding: "checkedSignature",
    atEndOfReport: true,
  }),
  field("approved-signature-image", "Approved Signature", 566, 126, 237, 30, {
    type: "image",
    binding: "approvedSignature",
    atEndOfReport: true,
  }),
  field("prepared", "Prepared by", 42, 164, 237, 20, { binding: "preparedBy", bold: true, atEndOfReport: true }),
  field("checked", "Checked by", 304, 164, 237, 20, { binding: "checkedBy", bold: true, atEndOfReport: true }),
  field("approved", "Approved by", 566, 164, 237, 20, { binding: "approvedBy", bold: true, atEndOfReport: true }),
  field("prepared-position", "Prepared by Position", 42, 185, 237, 18, { binding: "preparedPosition", atEndOfReport: true }),
  field("checked-position", "Checked by Position", 304, 185, 237, 18, { binding: "checkedPosition", atEndOfReport: true }),
  field("approved-position", "Approved by Position", 566, 185, 237, 18, { binding: "approvedPosition", atEndOfReport: true }),
  field("summary-heading", "Summary Heading", 830, 101, 263, 25, {
    value: "Summary",
    backgroundColor: pale,
    bold: true,
    atEndOfReport: true,
  }),
  field("gross-label", "Gross Label", 836, 129, 171, 18, { value: "Total Gross Amount", atEndOfReport: true }),
  field("gross-value", "Gross Amount", 1002, 129, 83, 18, { binding: "grossAmount", align: "right", atEndOfReport: true }),
  field("vat-label", "VAT Included Label", 836, 150, 171, 18, { value: "VAT Included", atEndOfReport: true }),
  field("vat-value", "VAT Deduction", 1002, 150, 83, 18, { binding: "vatAmount", align: "right", atEndOfReport: true }),
  field("ewt-label", "EWT Deduction Label", 836, 171, 171, 18, { value: "Less: EWT Amount", atEndOfReport: true }),
  field("ewt-value", "EWT Deduction", 1002, 171, 83, 18, { binding: "ewtAmount", align: "right", atEndOfReport: true }),
  field("replenishment-label", "Replenishment Label", 830, 193, 185, 31, {
    value: "Total Replenishment Amount",
    backgroundColor: pale,
    bold: true,
    color: navy,
    atEndOfReport: true,
  }),
  field("replenishment", "Replenishment Amount", 1017, 193, 76, 31, {
    binding: "replenishmentAmount",
    backgroundColor: pale,
    bold: true,
    align: "right",
    color: navy,
    atEndOfReport: true,
  }),
  field("notes-label", "Notes Label", 32, 234, 100, 18, { value: "Notes:", bold: true, atEndOfReport: true }),
  field("notes", "Notes", 32, 251, 755, 22, { binding: "notes", verticalAlign: "top", atEndOfReport: true }),
  field("generated", "Generated On", 833, 251, 260, 20, { binding: "generatedAt", align: "right", atEndOfReport: true }),
];

const lines: CustomizeReportLine[] = [
  { ...line("header-rule", 30, 117, 1063), color: navy, thickness: 2 },
  line("brand-rule", 892, 18, 84, true),
  line("signature-top", 30, 99, 790, false, true),
  line("signature-bottom", 30, 225, 790, false, true),
  line("signature-left", 30, 99, 126, true, true),
  line("signature-one", 292, 99, 126, true, true),
  line("signature-two", 554, 99, 126, true, true),
  line("signature-right", 820, 99, 126, true, true),
  line("prepared-signature", 42, 160, 237, false, true),
  line("checked-signature", 304, 160, 237, false, true),
  line("approved-signature", 566, 160, 237, false, true),
];

export const PettyCashReplenishmentStandardDocumentPreset: CustomizeReportLayout = {
  fields: [...fields, ...endFields],
  lines,
  pageSetup: {
    format: "A4",
    orientation: "landscape",
    width: 1123,
    height: 794,
    headerHeight: 0,
    footerHeight: 22,
    showSectionGuides: false,
  },
  tableSetup: {
    x: 30,
    y: 269,
    width: 1063,
    fontSize: 10,
    headerAlign: "center",
    headerBottomBorder: true,
    cellPadding: 5,
    verticalAlign: "top",
    color: ink,
    headerBackgroundColor: pale,
    headerColor: navy,
    borderColor: border,
    previewRows: 3,
    rowHeight: 27,
    showBorders: true,
    showHeader: true,
    borderSetup: { top: true, right: true, bottom: true, left: true, insideHorizontal: true, insideVertical: true },
    columns: [
      { key: "pcvDate", label: "PCV Date", width: 88, visible: true, align: "left" },
      { key: "pcvNo", label: "PCV No.", width: 100, visible: true, align: "left" },
      { key: "supplierName", label: "Supplier/Payee Name", width: 152, visible: true, align: "left" },
      { key: "disbursementType", label: "Disbursement Type", width: 146, visible: true, align: "left" },
      { key: "grossAmount", label: "Gross Amount", width: 99, visible: true, align: "right" },
      { key: "netAmount", label: "Net of VAT", width: 96, visible: true, align: "right" },
      { key: "vatAmount", label: "VAT Amount", width: 91, visible: true, align: "right" },
      { key: "ewtAmount", label: "EWT Amount", width: 91, visible: true, align: "right" },
      { key: "particulars", label: "Particulars", width: 200, visible: true, align: "left" },
    ],
  },
  marginSetup: { visible: true, top: 15, right: 30, bottom: 20, left: 30 },
};


function money(value: string | number | undefined, currency: string) {
  const amount = typeof value === "number" ? value : Number((value || "0").replace(/,/g, ""));
  return formatCurrency(Number.isFinite(amount) ? amount : 0, currency);
}

function getSignatory(signatories: FormSignatoryRow[], label: string) {
  return signatories.find((row) => row.label.toLowerCase().includes(label)) ?? null;
}

export function createPettyCashReplenishmentReportData(
  values: PettyCashReplenishmentFormValues,
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
): Record<string, unknown> {
  const entries = getPettyCashReplenishmentReportEntries(values.entries);
  const totals = calculatePettyCashReplenishmentReportTotals(entries);
  const currency = values.currency || company?.baseCurrencyCode || "PHP";
  const prepared = getSignatory(signatories, "prepared");
  const checked = getSignatory(signatories, "checked") ?? getSignatory(signatories, "verified");
  const approved = getSignatory(signatories, "approved");

  return {
    companyName: company?.name ?? "",
    companyAddress: company?.address ?? "",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    companyContactLine: [company?.contactNumber, company?.email].filter(Boolean).join(" | "),
    companySlogan: "",
    logoImageUrl: company?.logoUrl ?? "",
    reportTitle: "PETTY CASH REPLENISHMENT REPORT",
    documentNo: values.transactionNo,
    documentDate: values.documentDate ? formatDate(values.documentDate) : "",
    custodianName: values.partyName,
    pettyCashFund: values.accountTitle,
    remarks: values.remarks,
    status: values.status,
    currency,
    grossAmount: money(totals.grossAmount, currency),
    netAmount: money(totals.netAmount, currency),
    vatAmount: money(totals.vatAmount, currency),
    ewtAmount: money(totals.atcAmount, currency),
    replenishmentAmount: money(totals.replenishmentAmount, currency),
    amountInWords: formatAccountsPayableVoucherAmountInWords(totals.replenishmentAmount, currency),
    preparedBy: prepared?.name ?? "",
    preparedSignature: prepared?.signaturePreview ?? "",
    preparedPosition: prepared?.position ?? "",
    checkedBy: checked?.name ?? "",
    checkedSignature: checked?.signaturePreview ?? "",
    checkedPosition: checked?.position ?? "",
    approvedBy: approved?.name ?? "",
    approvedSignature: approved?.signaturePreview ?? "",
    approvedPosition: approved?.position ?? "",
    notes: "",
    generatedAt: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date()),
    items: entries.map((entry) => ({
      pcvDate: entry.pettyCashDate ? formatDate(entry.pettyCashDate) : "",
      pcvNo: entry.pettyCashNo,
      supplierName: entry.supplierName || entry.employee || "",
      disbursementType: entry.disbursementType || "",
      grossAmount: money(entry.amount, currency),
      netAmount: money(entry.netAmount ?? entry.amount, currency),
      vatAmount: money(entry.vatAmount, currency),
      ewtAmount: money(entry.atcAmount, currency),
      particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
    })),
  };
}
