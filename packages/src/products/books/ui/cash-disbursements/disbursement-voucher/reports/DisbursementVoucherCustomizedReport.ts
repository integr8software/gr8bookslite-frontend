import { getPaymentVoucherSourceModuleLabel } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import toast from "react-hot-toast";
import { isAxiosError } from "axios";
import { formatCurrency } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import {
  CustomizeReportDefaultPageSetup,
  CustomizeReportFields,
  CustomizeReportLines,
  CustomizeReportStorageKey,
  getDefaultCustomizeReportLayout,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { getDisbursementVoucherTableSetup } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/DisbursementVoucherStandardDocumentPreset";
import { DefaultMarginSetup, DefaultTableSetup } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import { GetCustomizedReportLayout } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportApi";
import { RenderCustomizeReportPdf } from "@gr8books/frontend/products/books/services/system-administration/customized-reports/CustomizeReportPdfService";
import type { DisbursementVoucherFormValues, DisbursementVoucherReportContext } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { buildReportTemplate, getPageSetupWithDefaults, getReportStorageKey, isSavedLayout } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";
import { createCustomizeReportCodeDataUrl } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";
import { parseFlexibleDate } from "@gr8books/frontend/shared/utils/date.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const reportId = "cash-disbursements-disbursement-voucher";

export function getStoredDisbursementVoucherLayout(): CustomizeReportLayout {
  if (typeof window === "undefined") return getDefaultCustomizeReportLayout(reportId);
  const stored = window.localStorage.getItem(getReportStorageKey(reportId)) || window.localStorage.getItem(CustomizeReportStorageKey);
  if (stored) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (isSavedLayout(parsed)) return parsed;
      if (Array.isArray(parsed) && parsed.every((field) => field && typeof field === "object" && "id" in field)) {
        return {
          fields: parsed as typeof CustomizeReportFields,
          lines: CustomizeReportLines,
          pageSetup: CustomizeReportDefaultPageSetup,
          tableSetup: DefaultTableSetup,
          marginSetup: DefaultMarginSetup,
        };
      }
    } catch {
      // A corrupt cached layout falls back to the current preset.
    }
  }
  return getDefaultCustomizeReportLayout(reportId);
}

export async function loadDisbursementVoucherLayout(branchUnitId?: number | null) {
  if (branchUnitId) {
    try {
      const saved = await GetCustomizedReportLayout("DV", branchUnitId);
      if (saved && isSavedLayout(saved.layout)) {
        window.localStorage.setItem(getReportStorageKey(reportId), JSON.stringify(saved.layout));
        return saved.layout;
      }
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== 404) throw error;
      // A branch without a saved layout must not inherit another branch's cached layout.
      return getDefaultCustomizeReportLayout(reportId);
    }
  }
  return getStoredDisbursementVoucherLayout();
}

function reportDate(value: string) {
  if (!value) return "";
  const date = parseFlexibleDate(value);
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date)
    : value;
}

function moneyAmount(value: string) {
  const amount = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

export function createDisbursementVoucherCustomizeReportData(values: DisbursementVoucherFormValues, layout: CustomizeReportLayout, context: DisbursementVoucherReportContext) {
  const totalDebit = values.lineEntries.reduce((sum, entry) => sum + entry.debit, 0);
  const totalCredit = values.lineEntries.reduce((sum, entry) => sum + entry.credit, 0);
  const amount = Math.max(moneyAmount(values.amount), totalDebit, totalCredit);
  const variance = Math.abs(totalDebit - totalCredit);
  const codeField = layout.fields.find((field) => field.binding === "referenceCodeImage" && field.visible);
  const checkNo = values.paymentDetails.checkNo || values.paymentDetails.paymentReferenceNo || "";
  const bank = [values.paymentDetails.bankName, values.paymentDetails.bankBranch].filter(Boolean).join(" - ");
  const amountInWords = formatAccountsPayableVoucherAmountInWords(amount, values.currency);
  const data = {
    companyName: context.companyName || "",
    companyAddress: context.companyAddress || "",
    companyTin: context.companyTin || "",
    companyTinLine: context.companyTin ? `TIN: ${context.companyTin}` : "",
    companyContactNumber: context.companyContactNumber || "",
    companyContactLine: [context.companyContactNumber, context.companyWebsite].filter(Boolean).join("  |  "),
    companyWebsite: context.companyWebsite || "",
    companyTagline: "",
    logoImageUrl: context.companyLogoUrl || "",
    reportTitle: "DISBURSEMENT VOUCHER",
    documentSubtitle: values.disbursementType || "Payment details and accounting entries for this voucher.",
    documentNo: values.voucherNo || "",
    documentDate: reportDate(values.voucherDate),
    checkDmNo: checkNo,
    checkDmDate: reportDate(values.paymentDetails.checkDate),
    checkDmDetails: [checkNo, reportDate(values.paymentDetails.checkDate)].filter(Boolean).join(" / "),
    status: values.status || "",
    partyName: values.partyName || "",
    referenceModule: getPaymentVoucherSourceModuleLabel(values.sourceModule),
    refNo: values.voucherReferenceNo || "",
    purchaseRequestReferenceNo: context.purchaseRequestReferenceNo || getPurchaseRequestReference(values.voucherReferenceNo),
    invoiceReferenceNo: values.invoiceReferenceNo || "",
    paymentType: values.paymentMethod || "",
    paymentFrom: bank || values.paymentDetails.bankAccountName || "",
    currencyDetails: [values.currency, values.exchangeRate ? `Rate ${values.exchangeRate}` : ""].filter(Boolean).join(" / "),
    projectAndCostCenter: [values.projectName, values.costCenter].filter(Boolean).join(" / "),
    projectAndCostCenterLine: [values.projectName, values.costCenter].filter(Boolean).length
      ? `Project / Center: ${[values.projectName, values.costCenter].filter(Boolean).join(" / ")}`
      : "",
    totalDebit: formatCurrency(totalDebit),
    totalCredit: formatCurrency(totalCredit),
    tableTotalLabel: "TOTAL",
    balanceStatus: variance < 0.005 ? "BALANCED" : "UNBALANCED",
    variance: `Variance: ${formatCurrency(variance)}`,
    amountInWords,
    preparedBy: values.preparedBy || "",
    verifiedBy: "",
    approvedBy: "",
    remarks: values.remarks || "",
    generatedAt: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date()),
    referenceCodeImage: codeField ? createCustomizeReportCodeDataUrl(codeField.codeFormat || "qrcode", values.voucherNo || "") : "",
    items: values.lineEntries.map((entry, index) => ({
      lineNo: String(index + 1),
      accountCode: entry.accountCode || "",
      accountName: entry.accountName || "",
      account: [entry.accountCode, entry.accountName].filter(Boolean).join(" - "),
      payee: entry.partyName || values.partyName || "",
      particulars: entry.particulars || entry.remarks || "",
      costCenter: [entry.responsibilityCenter || values.costCenter, values.projectName].filter(Boolean).join(" / "),
      debit: entry.debit ? formatCurrency(entry.debit) : "",
      credit: entry.credit ? formatCurrency(entry.credit) : "",
    })),
  };
  // A previously saved DV layout may still use the old inline labels. Keep its bindings
  // working until the user chooses the new Standard Document preset.
  if (layout.fields.some((field) => field.id === "logo-placeholder")) {
    return {
      ...data,
      vatRegTin: context.companyTin ? `VAT REG TIN: ${context.companyTin}` : "",
      telephoneNo: context.companyContactNumber ? `Telephone No: ${context.companyContactNumber}` : "",
      checkVoucherDate: data.documentDate ? `Check Voucher Date: ${data.documentDate}` : "",
      checkDmNo: checkNo ? `Check/DM No.: ${checkNo}` : "",
      partyName: values.partyName ? `PAY TO: ${values.partyName}` : "",
      refNo: values.voucherReferenceNo ? `Ref No.: ${values.voucherReferenceNo}` : "",
      amountInWords: amountInWords ? `PESOS: ${amountInWords}` : "",
      purpose: values.remarks || values.disbursementType ? `FOR: ${values.remarks || values.disbursementType}` : "",
      totalAmount: data.totalDebit,
    };
  }
  return data;
}

function getPurchaseRequestReference(referenceNumbers: string) {
  return referenceNumbers
    .split(/[;,]/)
    .map((reference) => reference.trim())
    .find((reference) => reference.toUpperCase().startsWith("PR:"))
    ?.slice(3)
    .trim() || "";
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function renderPreview(template: string, data: ReturnType<typeof createDisbursementVoucherCustomizeReportData>) {
  return template
    .replace(/{{#each items}}([\s\S]*?){{\/each}}/g, (_match, rowTemplate: string) =>
      data.items.map((row) => rowTemplate.replace(/{{([^{}]+)}}/g, (_token, key: string) => escapeHtml(row[key.trim() as keyof typeof row]))).join(""),
    )
    .replace(/{{([^{}]+)}}/g, (_token, key: string) => escapeHtml(data[key.trim() as keyof typeof data]));
}

function createTemplate(layout: CustomizeReportLayout) {
  return buildReportTemplate(layout.fields, layout.lines, getPageSetupWithDefaults(layout.pageSetup), getDisbursementVoucherTableSetup(layout.tableSetup));
}

export function createDisbursementVoucherPreviewHtml(values: DisbursementVoucherFormValues, layout: CustomizeReportLayout, context: DisbursementVoucherReportContext) {
  return renderPreview(createTemplate(layout), createDisbursementVoucherCustomizeReportData(values, layout, context));
}

export async function openDisbursementVoucherCustomizedPdf(values: DisbursementVoucherFormValues, layout: CustomizeReportLayout, context: DisbursementVoucherReportContext) {
  const previewWindow = window.open("", "_blank");
  try {
    const pdf = await createDisbursementVoucherCustomizedPdfBlob(values, layout, context);
    const url = URL.createObjectURL(pdf);
    if (previewWindow) previewWindow.location.href = url;
    else window.location.href = url;
  } catch (error) {
    previewWindow?.close();
    toast.error(getApiErrorMessage(error, "Unable to generate disbursement voucher PDF."));
  }
}

export function createDisbursementVoucherCustomizedPdfBlob(values: DisbursementVoucherFormValues, layout: CustomizeReportLayout, context: DisbursementVoucherReportContext) {
  const pageSetup = getPageSetupWithDefaults(layout.pageSetup);
  return RenderCustomizeReportPdf({
    template: createTemplate(layout),
    data: createDisbursementVoucherCustomizeReportData(values, layout, context),
    fileName: `${values.voucherNo || "DV-draft"}-custom-report`,
    page: { format: pageSetup.format, height: pageSetup.height, landscape: pageSetup.orientation === "landscape", width: pageSetup.width },
  });
}
