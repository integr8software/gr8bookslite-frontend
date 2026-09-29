import toast from "react-hot-toast";
import {
  CustomizeReportModuleOptions,
  getDefaultCustomizeReportLayout,
} from "@/app/src/data/modules/system-administration/customized-reports/CustomizeReportData";
import {
  formatAccountsPayableVoucherAmountInWords,
  formatAccountsPayableVoucherReportAmount,
  formatAccountsPayableVoucherReportDate,
  getAccountsPayableVoucherReportParticulars,
  getAccountsPayableVoucherReportTotals,
} from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { GetCustomizedReportLayout } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@/app/src/services/modules/system-administration/customized-reports/CustomizeReportPdfService";
import type { AccountsPayableVoucherFormValues } from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { CustomizeReportLayout } from "@/app/src/types/modules/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  getMarginSetupWithDefaults,
  getPageSetupWithDefaults,
  getReportStorageKey,
  getTableSetupWithDefaults,
  isSavedLayout,
} from "@/app/src/ui/modules/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

const AccountsPayableVoucherReportId = "accounts-payable-accounts-payable-voucher";
const AccountsPayableVoucherModuleCode = "APV";

type AccountsPayableVoucherReportContext = { branchName?: string | null; companyName?: string | null };

export async function loadAccountsPayableVoucherCustomizeReportLayout(branchUnitId?: number | null) {
  if (branchUnitId) {
    try {
      const savedReport = await GetCustomizedReportLayout(AccountsPayableVoucherModuleCode, branchUnitId);
      if (savedReport && isSavedLayout(savedReport.layout)) {
        const layout = withMarginDefaults(savedReport.layout);
        window.localStorage.setItem(getReportStorageKey(AccountsPayableVoucherReportId), JSON.stringify(layout));
        return layout;
      }
    } catch {
      // Use the cached or default layout when a branch has no saved report yet.
    }
  }

  return getStoredAccountsPayableVoucherCustomizeReportLayout();
}

export function getStoredAccountsPayableVoucherCustomizeReportLayout(): CustomizeReportLayout {
  if (typeof window === "undefined") return getDefaultCustomizeReportLayout(AccountsPayableVoucherReportId);

  const storedLayout = window.localStorage.getItem(getReportStorageKey(AccountsPayableVoucherReportId));
  if (storedLayout) {
    try {
      const parsed: unknown = JSON.parse(storedLayout);
      if (isSavedLayout(parsed)) return withMarginDefaults(parsed);
    } catch {
      window.localStorage.removeItem(getReportStorageKey(AccountsPayableVoucherReportId));
    }
  }
  return getDefaultCustomizeReportLayout(AccountsPayableVoucherReportId);
}

export function createAccountsPayableVoucherCustomizeReportPreviewHtml(
  values: AccountsPayableVoucherFormValues,
  layout: CustomizeReportLayout,
  context: AccountsPayableVoucherReportContext = {},
) {
  const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
  const template = buildReportTemplate(layout.fields, layout.lines, pageSetup, getTableSetupWithDefaults(layout.tableSetup));
  const data = createAccountsPayableVoucherCustomizeReportData(values, context);
  const rowsPattern = /{{#each items}}([\s\S]*?){{\/each}}/g;
  const rowTemplate = template.match(rowsPattern)?.[0]?.replace(/^{{#each items}}|{{\/each}}$/g, "") ?? "";
  const rows = data.items.map((item) => rowTemplate.replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeValue(item[key.trim()]))).join("");
  return template
    .replace(rowsPattern, rows)
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeValue(data[key.trim()]))
    .replace("</head>", "<style>html,body{min-width:100%;background:#f8fafc}.report-page{margin-left:auto;margin-right:auto}</style></head>");
}

export async function openAccountsPayableVoucherCustomizedReportPdf(
  values: AccountsPayableVoucherFormValues,
  branchUnitId?: number | null,
  context: AccountsPayableVoucherReportContext = {},
) {
  const report = CustomizeReportModuleOptions.find((option) => option.id === AccountsPayableVoucherReportId);
  const previewWindow = window.open("", "_blank");
  try {
    const layout = await loadAccountsPayableVoucherCustomizeReportLayout(branchUnitId);
    const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
    const template = buildReportTemplate(layout.fields, layout.lines, pageSetup, getTableSetupWithDefaults(layout.tableSetup));
    const data = createAccountsPayableVoucherCustomizeReportData(values, context);
    const pdf = await RenderCustomizeReportPdf({
      template,
      data,
      fileName: `${report?.documentPrefix ?? AccountsPayableVoucherModuleCode}-${values.transactionNo || "draft"}-custom-report`,
      page: { format: pageSetup.format, height: pageSetup.height, landscape: pageSetup.orientation === "landscape", width: pageSetup.width },
    });
    const url = URL.createObjectURL(pdf);
    if (previewWindow) previewWindow.location.href = url;
    else window.location.href = url;
  } catch (error) {
    previewWindow?.close();
    toast.error(error instanceof Error ? error.message : "Unable to generate customized APV preview.");
  }
}

function createAccountsPayableVoucherCustomizeReportData(
  values: AccountsPayableVoucherFormValues,
  context: AccountsPayableVoucherReportContext,
): Record<string, unknown> & { items: Array<Record<string, unknown>> } {
  const totals = getAccountsPayableVoucherReportTotals(values);
  return {
    companyName: context.companyName || "Your Company Name Here",
    vatRegTin: "000-000-000-000",
    companyAddress: "",
    telephoneNo: "",
    reportTitle: "ACCOUNTS PAYABLE VOUCHER",
    documentNo: values.transactionNo,
    transactionNo: values.transactionNo,
    documentDate: formatAccountsPayableVoucherReportDate(values.documentDate),
    dueDate: formatAccountsPayableVoucherReportDate(values.dueDate),
    partyCode: values.partyCode,
    partyName: values.partyName,
    address: values.address,
    contactPerson: values.contactPerson,
    contactNo: values.contactNo,
    referenceNo: values.referenceNo,
    refNo: values.referenceNo,
    amountInWords: formatAccountsPayableVoucherAmountInWords(totals.voucherAmount, values.currency),
    particulars: getAccountsPayableVoucherReportParticulars(values),
    purpose: values.remarks || values.terms,
    remarks: values.remarks,
    terms: values.terms,
    termsOfPayment: values.terms,
    payableType: values.payableType,
    projectCode: values.projectCode,
    projectName: values.projectName,
    warehouse: context.branchName || "",
    currency: values.currency,
    exchangeRate: values.exchangeRate,
    creditAccountCode: values.creditAccountCode,
    creditAccountTitle: values.creditAccountTitle,
    preparedBy: "",
    verifiedBy: "",
    approvedBy: "",
    totalAmount: formatAccountsPayableVoucherReportAmount(totals.voucherAmount),
    totalPayable: formatAccountsPayableVoucherReportAmount(totals.totalAmountDue),
    totalGrossAmount: formatAccountsPayableVoucherReportAmount(totals.grossAmount),
    totalNetAmount: formatAccountsPayableVoucherReportAmount(totals.netAmount),
    totalVatAmount: formatAccountsPayableVoucherReportAmount(totals.vatAmount),
    totalEwtAmount: formatAccountsPayableVoucherReportAmount(totals.ewtAmount),
    totalDebit: formatAccountsPayableVoucherReportAmount(totals.totalDebit),
    totalCredit: formatAccountsPayableVoucherReportAmount(totals.totalCredit),
    items: values.expenseLines.map((line) => ({
      account: line.expenseAccountCode,
      accountTitle: line.expenseType,
      payee: line.partyName || values.partyName,
      particulars: line.particulars,
      costCenter: line.responsibilityCenter,
      debit: formatAccountsPayableVoucherReportAmount(line.totalAmountDue),
      credit: "",
      itemCode: line.expenseAccountCode,
      description: line.particulars || line.expenseType,
      amount: formatAccountsPayableVoucherReportAmount(line.amount),
      netAmount: formatAccountsPayableVoucherReportAmount(line.netAmount),
      vat: line.vat,
      vatPercent: line.vatPercent ? `${line.vatPercent}%` : "",
      vatAmount: formatAccountsPayableVoucherReportAmount(line.vatAmount),
      ewt: line.ewt,
      ewtPercent: line.ewtPercent ? `${line.ewtPercent}%` : "",
      ewtAmount: formatAccountsPayableVoucherReportAmount(line.ewtAmount),
      totalAmountDue: formatAccountsPayableVoucherReportAmount(line.totalAmountDue),
      responsibilityCenter: line.responsibilityCenter,
      referenceNo: line.referenceNo,
    })),
  };
}

function withMarginDefaults(layout: CustomizeReportLayout): CustomizeReportLayout {
  return { ...layout, marginSetup: getMarginSetupWithDefaults(layout.marginSetup) };
}

function escapeValue(value: unknown) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
