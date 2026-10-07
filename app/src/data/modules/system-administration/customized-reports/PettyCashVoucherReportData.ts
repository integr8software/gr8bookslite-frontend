import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { calculatePettyCashVoucherTotals, getPettyCashVoucherParticularsWithRemarksFallback } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type { PettyCashVoucherFormValues, PettyCashVoucherRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

function money(value: number | string | undefined, currency: string) {
  const amount = typeof value === "number" ? value : Number((value || "0").replace(/,/g, ""));
  return formatCurrency(Number.isFinite(amount) ? amount : 0, currency);
}

function dateTime(value: string | undefined) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function createPettyCashVoucherReportData(
  values: PettyCashVoucherFormValues,
  company?: WorkspaceCompanyRecord,
  record?: PettyCashVoucherRecord,
  options: { includeDraftValues?: boolean; signatories?: FormSignatoryRow[] } = {},
): Record<string, unknown> {
  const totals = calculatePettyCashVoucherTotals(values.items);
  const currency = values.currency || company?.baseCurrencyCode || "PHP";
  const includeValues = Boolean(record) || options.includeDraftValues === true;
  const signatory = (label: string) => options.signatories?.find((row) => row.label.toLowerCase().includes(label));
  const prepared = signatory("prepared");
  const checked = signatory("checked") ?? signatory("verified");
  const approved = signatory("approved");

  return {
    companyName: company?.name ?? "",
    companyAddress: company?.address ?? "",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    companyContactLine: [company?.contactNumber, company?.website || company?.email].filter(Boolean).join(" | "),
    companyWebsite: company?.website ?? "",
    companySlogan: "",
    logoImageUrl: company?.logoUrl ?? "",
    companyLogo: company?.logoUrl ?? "",
    vatRegTin: company?.tin ?? "",
    telephoneNo: company?.contactNumber ?? "",
    companyEmail: company?.email ?? "",
    reportTitle: "PETTY CASH VOUCHER",
    documentNo: values.transactionNo || record?.transactionNo || "",
    documentDate: values.documentDate ? formatDate(values.documentDate) : "",
    status: values.status || record?.status || "",
    reference: values.projectName || values.projectCode,
    partyName: values.partyName,
    responsibilityCenter: values.responsibilityCenter,
    projectName: values.projectName,
    particulars: values.items.find((item) => item.particulars.trim())?.particulars.trim() || values.remarks,
    remarks: values.remarks,
    pettyCashFund: values.accountTitle,
    currency,
    exchangeRate: includeValues ? values.exchangeRate : "",
    grossAmount: includeValues ? money(totals.grossAmount, currency) : "",
    vatAmount: includeValues ? money(totals.vatAmount, currency) : "",
    ewtAmount: includeValues ? money(totals.ewtAmount, currency) : "",
    netOfVat: includeValues ? money(totals.netAmount, currency) : "",
    netAmount: includeValues ? money(record?.cashReleased ?? totals.disburseAmount, currency) : "",
    totalGrossAmount: includeValues ? money(totals.grossAmount, currency) : "",
    totalVatAmount: includeValues ? money(totals.vatAmount, currency) : "",
    totalEwtAmount: includeValues ? money(totals.ewtAmount, currency) : "",
    totalNetAmount: includeValues ? money(record?.cashReleased ?? totals.disburseAmount, currency) : "",
    amountInWords: includeValues ? formatAccountsPayableVoucherAmountInWords(totals.grossAmount, currency) : "",
    preparedBy: prepared?.name || record?.createdBy || "",
    preparedAt: dateTime(record?.createdAt),
    preparedPosition: prepared?.position ?? "",
    preparedSignature: prepared?.signaturePreview ?? "",
    checkedBy: checked?.name ?? "",
    verifiedBy: checked?.name ?? "",
    checkedAt: "",
    checkedPosition: checked?.position ?? "",
    checkedSignature: checked?.signaturePreview ?? "",
    approvedBy: approved?.name ?? "",
    approvedAt: "",
    approvedPosition: approved?.position ?? "",
    approvedSignature: approved?.signaturePreview ?? "",
    notes: "",
    generatedAt: includeValues ? dateTime(new Date().toISOString()) : "",
    items: includeValues
      ? values.items.map((item, index) => ({
          lineNo: String(index + 1),
          date: item.date ? formatDate(item.date) : "",
          supplierName: item.supplierName,
          account: "",
          particulars: getPettyCashVoucherParticularsWithRemarksFallback(item.particulars, values.remarks),
          grossAmount: money(item.grossAmount, currency),
          vatType: item.vatType,
          vatRate: item.vatPercent,
          vatAmount: money(item.vatAmount, currency),
          ewtCode: item.ewtCode,
          ewtRate: item.ewtPercent,
          ewtAmount: money(item.ewtAmount, currency),
          netOfVat: money(item.netAmount, currency),
          netAmount: money(item.netAmount, currency),
          costCenter: "",
        }))
      : [],
  };
}
