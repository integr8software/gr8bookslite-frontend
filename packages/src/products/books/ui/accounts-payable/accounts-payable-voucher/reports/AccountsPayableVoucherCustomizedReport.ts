import toast from "react-hot-toast";
import {
  CustomizeReportModuleOptions,
  getDefaultCustomizeReportLayout,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import {
  AccountsPayableVoucherStandardDocumentPreset,
  getAccountsPayableVoucherPostTableTemplate,
  getAccountsPayableVoucherTableSetup,
  isLegacyAccountsPayableVoucherLayout,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/AccountsPayableVoucherStandardDocumentPreset";
import {
  formatAccountsPayableVoucherAmountInWords,
  formatAccountsPayableVoucherReportAccount,
  formatAccountsPayableVoucherReportAmount,
  formatAccountsPayableVoucherReportDate,
  getAccountsPayableVoucherReportParticulars,
  getAccountsPayableVoucherReportTotals,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { GetCustomizedReportLayout } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { AccountsPayableVoucherFormValues } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import {
  buildReportTemplate,
  getMarginSetupWithDefaults,
  getPageSetupWithDefaults,
  getReportStorageKey,
  isSavedLayout,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";
import { createCustomizeReportCodeDataUrl } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const AccountsPayableVoucherReportId = "accounts-payable-accounts-payable-voucher";
const AccountsPayableVoucherModuleCode = "APV";

type AccountsPayableVoucherReportContext = {
  branchName?: string | null;
  companyName?: string | null;
  companyAddress?: string | null;
  companyContactNumber?: string | null;
  companyWebsite?: string | null;
  companyLogoUrl?: string | null;
  companyTin?: string | null;
};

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
  const tableSetup = getAccountsPayableVoucherTableSetup(layout.tableSetup);
  const template = buildReportTemplate(
    layout.fields,
    layout.lines,
    pageSetup,
    tableSetup,
    layout.fields.some((field) => field.id.startsWith("apv-standard-")) ? getAccountsPayableVoucherPostTableTemplate(tableSetup) : "",
  );
  const data = createAccountsPayableVoucherCustomizeReportData(values, context, layout);
  return renderAccountsPayableVoucherPreview(template, data)
    .replace("</head>", "<style>html,body{min-width:100%;background:#f8fafc}.report-page{margin-left:auto;margin-right:auto}</style></head>");
}

export async function openAccountsPayableVoucherCustomizedReportPdf(
  values: AccountsPayableVoucherFormValues,
  branchUnitId?: number | null,
  context: AccountsPayableVoucherReportContext = {},
) {
  const previewWindow = window.open("", "_blank");
  try {
    const pdf = await createAccountsPayableVoucherCustomizedReportPdfBlob(values, branchUnitId, context);
    const url = URL.createObjectURL(pdf);
    if (previewWindow) previewWindow.location.href = url;
    else window.location.href = url;
  } catch (error) {
    previewWindow?.close();
    toast.error(getApiErrorMessage(error, "Unable to generate customized APV preview."));
  }
}

export async function createAccountsPayableVoucherCustomizedReportPdfBlob(
  values: AccountsPayableVoucherFormValues,
  branchUnitId?: number | null,
  context: AccountsPayableVoucherReportContext = {},
) {
  const report = CustomizeReportModuleOptions.find((option) => option.id === AccountsPayableVoucherReportId);
  const layout = await loadAccountsPayableVoucherCustomizeReportLayout(branchUnitId);
  const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
  const tableSetup = getAccountsPayableVoucherTableSetup(layout.tableSetup);
  const template = buildReportTemplate(
    layout.fields,
    layout.lines,
    pageSetup,
    tableSetup,
    layout.fields.some((field) => field.id.startsWith("apv-standard-")) ? getAccountsPayableVoucherPostTableTemplate(tableSetup) : "",
  );
  const data = createAccountsPayableVoucherCustomizeReportData(values, context, layout);
  return RenderCustomizeReportPdf({
    template,
    data,
    fileName: `${report?.documentPrefix ?? AccountsPayableVoucherModuleCode}-${values.transactionNo || "draft"}-custom-report`,
    page: { format: pageSetup.format, height: pageSetup.height, landscape: pageSetup.orientation === "landscape", width: pageSetup.width },
  });
}

function createAccountsPayableVoucherCustomizeReportData(
  values: AccountsPayableVoucherFormValues,
  context: AccountsPayableVoucherReportContext,
  layout: CustomizeReportLayout,
): Record<string, unknown> & { items: Array<Record<string, unknown>>; accountingEntries: Array<Record<string, unknown>> } {
  const totals = getAccountsPayableVoucherReportTotals(values);
  const currencySymbol = values.currency === "PHP" ? "₱" : values.currency || "";
  const withCurrency = (amount: number) => `${currencySymbol} ${formatAccountsPayableVoucherReportAmount(amount)}`.trim();
  const referenceCodeField = layout.fields.find((field) => field.binding === "referenceCodeImage" && field.visible);
  return {
    companyName: context.companyName || "",
    companyTin: context.companyTin || "",
    vatRegTin: context.companyTin || "",
    companyAddress: context.companyAddress || "",
    companyWebsite: context.companyWebsite || "",
    companyContactLine: [context.companyContactNumber, context.companyWebsite].filter(Boolean).join("  |  "),
    telephoneNo: context.companyContactNumber || "",
    companyTinLine: context.companyTin ? `TIN: ${context.companyTin}` : "",
    logoImageUrl: context.companyLogoUrl || "",
    referenceCodeImage: referenceCodeField
      ? createCustomizeReportCodeDataUrl(referenceCodeField.codeFormat || "qrcode", values.referenceNo || values.transactionNo || "")
      : "",
    reportTitle: "ACCOUNTS PAYABLE VOUCHER",
    documentSubtitle: values.payableType || "",
    documentNo: values.transactionNo,
    transactionNo: values.transactionNo,
    documentDate: formatAccountsPayableVoucherReportDate(values.documentDate),
    supplierInvoiceNo: values.supplierInvoiceNo,
    supplierInvoiceDate: formatAccountsPayableVoucherReportDate(values.supplierInvoiceDate),
    dueDate: formatAccountsPayableVoucherReportDate(values.dueDate),
    status: values.status || "",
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
    payableAccount: formatAccountsPayableVoucherReportAccount(values.creditAccountCode, values.creditAccountTitle),
    costCenter: values.responsibilityCenter,
    payableType: values.payableType,
    projectCode: values.projectCode,
    projectName: values.projectName,
    warehouse: context.branchName || "",
    currency: values.currency,
    currencyDetails: `${values.currency || ""}  |  RATE: ${Number(values.exchangeRate || 0).toFixed(4)}`,
    exchangeRate: values.exchangeRate,
    creditAccountCode: values.creditAccountCode,
    creditAccountTitle: values.creditAccountTitle,
    generatedAt: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date()),
    preparedBy: "",
    verifiedBy: "",
    approvedBy: "",
    totalAmount: formatAccountsPayableVoucherReportAmount(totals.voucherAmount),
    totalPayable: formatAccountsPayableVoucherReportAmount(totals.totalAmountDue),
    totalGrossAmount: formatAccountsPayableVoucherReportAmount(totals.grossAmount),
    totalNetAmount: formatAccountsPayableVoucherReportAmount(totals.netAmount),
    totalVatAmount: formatAccountsPayableVoucherReportAmount(totals.vatAmount),
    totalEwtAmount: formatAccountsPayableVoucherReportAmount(totals.atcAmount),
    totalGrossWithCurrency: withCurrency(totals.grossAmount),
    totalNetWithCurrency: withCurrency(totals.netAmount),
    totalVatWithCurrency: withCurrency(totals.vatAmount),
    totalEwtWithCurrency: withCurrency(totals.atcAmount),
    totalAmountWithCurrency: withCurrency(totals.voucherAmount),
    totalDebit: formatAccountsPayableVoucherReportAmount(totals.totalDebit),
    totalCredit: formatAccountsPayableVoucherReportAmount(totals.totalCredit),
    items: values.expenseLines.map((line, index) => ({
      lineNo: String(line.lineNumber || index + 1),
      expenseType: line.expenseType,
      grossAmount: formatAccountsPayableVoucherReportAmount(line.amount),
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
      atc: line.atc,
      atcPercent: line.atcPercent ? `${line.atcPercent}%` : "",
      atcAmount: formatAccountsPayableVoucherReportAmount(line.atcAmount),
      ewt: line.atc,
      ewtPercent: line.atcPercent ? `${line.atcPercent}%` : "",
      ewtAmount: formatAccountsPayableVoucherReportAmount(line.atcAmount),
      totalAmountDue: formatAccountsPayableVoucherReportAmount(line.totalAmountDue),
      responsibilityCenter: line.responsibilityCenter,
      referenceNo: line.referenceNo,
    })),
    accountingEntries: values.accountingEntries.map((entry, index) => ({
      lineNo: String(entry.lineNumber || index + 1),
      accountCode: entry.accountCode,
      accountTitle: entry.accountTitle,
      debit: entry.debit ? formatAccountsPayableVoucherReportAmount(entry.debit) : "",
      credit: entry.credit ? formatAccountsPayableVoucherReportAmount(entry.credit) : "",
      projectName: values.projectName,
      costCenter: entry.responsibilityCenter,
    })),
  };
}

function withMarginDefaults(layout: CustomizeReportLayout): CustomizeReportLayout {
  const currentLayout = isLegacyAccountsPayableVoucherLayout(layout) ? AccountsPayableVoucherStandardDocumentPreset : layout;
  return { ...currentLayout, marginSetup: getMarginSetupWithDefaults(currentLayout.marginSetup) };
}

function renderAccountsPayableVoucherPreview(
  template: string,
  data: Record<string, unknown> & { items: Array<Record<string, unknown>>; accountingEntries: Array<Record<string, unknown>> },
) {
  return template
    .replace(/{{#each (items|accountingEntries)}}([\s\S]*?){{\/each}}/g, (_match, collection: "items" | "accountingEntries", rowTemplate: string) =>
      data[collection]
        .map((row) => rowTemplate.replace(/{{([^{}]+)}}/g, (_token, key: string) => escapeValue(row[key.trim()])))
        .join(""),
    )
    .replace(/{{([^{}]+)}}/g, (_match, key: string) => escapeValue(data[key.trim()]));
}

function escapeValue(value: unknown) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
