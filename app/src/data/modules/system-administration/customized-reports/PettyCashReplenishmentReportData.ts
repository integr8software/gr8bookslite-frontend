import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import {
  calculatePettyCashReplenishmentReportTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportEntries,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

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
    ewtAmount: money(totals.ewtAmount, currency),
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
      ewtAmount: money(entry.ewtAmount, currency),
      particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
    })),
  };
}
