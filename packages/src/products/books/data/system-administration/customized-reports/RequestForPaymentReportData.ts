import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { calculateRequestForPaymentTotals } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import type { RequestForPaymentFormValues, RequestForPaymentRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDate, formatTransactionDisplayDateTime } from "@gr8books/frontend/shared/utils/date.util";

function money(value: number | string | undefined, currency: string) {
  const amount = typeof value === "number" ? value : Number((value || "0").replace(/,/g, ""));
  return formatCurrency(Number.isFinite(amount) ? amount : 0, currency);
}

function dateTime(value: string | undefined) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

/** Bindings for the Request for Payment Customize Report layout (screen preview and PDF). */
export function createRequestForPaymentReportData(
  values: RequestForPaymentFormValues,
  company?: WorkspaceCompanyRecord,
  record?: RequestForPaymentRecord,
  signatories: FormSignatoryRow[] = [],
): Record<string, unknown> {
  const totals = calculateRequestForPaymentTotals(values.items);
  const currency = values.currency || company?.baseCurrencyCode || "PHP";
  const signatory = (label: string) => signatories.find((row) => row.label.toLowerCase().includes(label));
  const requested = signatory("request") ?? signatory("prepared");
  const checked = signatory("checked") ?? signatory("verified");
  const approved = signatory("approved");

  return {
    companyName: company?.name ?? "",
    companyAddress: company?.address ?? "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ?? "",
    companyEmail: company?.email ?? "",
    companyWebsite: company?.website ?? "",
    companyLogo: company?.logoUrl ?? "",
    logoImageUrl: company?.logoUrl ?? "",
    reportTitle: "REQUEST FOR PAYMENT",
    documentNo: values.transactionNo || record?.transactionNo || "",
    documentDate: values.documentDate ? formatDate(values.documentDate) : "",
    dateNeeded: values.dateNeeded ? formatTransactionDisplayDateTime(values.dateNeeded) : "",
    status: values.status || record?.status || "",
    partyCode: values.partyCode,
    partyName: values.partyName,
    paymentType: values.paymentTypeName ?? "",
    responsibilityCenter: values.responsibilityCenter,
    projectName: values.projectName,
    remarks: values.remarks,
    currency,
    exchangeRate: values.exchangeRate,
    totalEnteredAmount: money(totals.amount, currency),
    totalGrossAmount: money(totals.grossAmount, currency),
    totalVatAmount: money(totals.vatAmount, currency),
    totalEwtAmount: money(totals.atcAmount, currency),
    totalNetAmount: money(totals.totalAmount, currency),
    totalAmount: money(totals.totalAmount, currency),
    amountInWords: formatAccountsPayableVoucherAmountInWords(totals.totalAmount, currency),
    enteredAmountInWords: formatAccountsPayableVoucherAmountInWords(totals.amount, currency),
    preparedBy: requested?.name || record?.createdBy || "",
    verifiedBy: checked?.name ?? "",
    approvedBy: approved?.name ?? "",
    generatedAt: dateTime(new Date().toISOString()),
    items: values.items.map((item, index) => ({
      lineNo: String(index + 1),
      date: item.date ? formatDate(item.date) : "",
      supplierName: item.supplierName,
      disbursementType: item.disbursementType,
      particulars: item.particulars || values.remarks,
      amount: money(item.amount, currency),
      grossAmount: money(item.grossAmount, currency),
      vatAmount: money(item.vatAmount, currency),
      atcCode: item.atcCode,
      atcAmount: money(item.atcAmount, currency),
      netPayableAmount: money(item.disburseAmount, currency),
      costCenter: item.responsibilityCenterName,
    })),
  };
}
