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
import { formatBusinessDate, formatDate } from "@gr8books/frontend/shared/utils/date.util";

const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

export function createPettyCashReplenishmentCustomizedReportData(
  values: PettyCashReplenishmentFormValues,
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const entries = getPettyCashReplenishmentReportEntries(values.entries);
  const totals = calculatePettyCashReplenishmentReportTotals(entries);
  const currency = values.currency || "PHP";
  const money = (value: string | number | undefined) => formatCurrency(Number(String(value ?? 0).replace(/,/g, "")) || 0, currency);
  const signatory = (role: string, index: number) =>
    signatories.find((row) => row.label.toLowerCase().startsWith(role))?.name || signatories[index]?.name || "";
  const signatoryPosition = (role: string, index: number) =>
    signatories.find((row) => row.label.toLowerCase().startsWith(role))?.position || signatories[index]?.position || "";
  return {
    companyLogo: company?.logoUrl || EmptyCompanyLogo,
    companyName: company?.name || "",
    companyAddress: company?.address ? `Address ${company.address}` : "",
    companyEmail: company?.email ? `Email: ${company.email}` : "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ? `Tel: ${company.contactNumber}` : "",
    companyWebsite: company?.website || "",
    reportTitle: "PETTY CASH REPLENISHMENT REPORT",
    documentNo: values.transactionNo,
    documentDate: formatDate(values.documentDate),
    status: values.status,
    partyName: values.partyName,
    custodianName: values.partyName,
    pettyCashFund: values.accountTitle || values.accountCode,
    remarks: values.remarks,
    purpose: values.remarks,
    currency,
    preparedBy: signatory("prepared", 0),
    verifiedBy: signatory("checked", 1),
    approvedBy: signatory("approved", 2),
    preparedPosition: signatoryPosition("prepared", 0),
    verifiedPosition: signatoryPosition("checked", 1),
    approvedPosition: signatoryPosition("approved", 2),
    generatedAt: new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila", month: "long", day: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
    }).format(new Date()),
    amountInWords: totals.grossAmount <= 0 ? "" : formatAccountsPayableVoucherAmountInWords(totals.grossAmount, currency),
    totalAmount: formatCurrency(totals.replenishmentAmount, currency),
    totalGrossAmount: formatCurrency(totals.grossAmount, currency),
    totalNetAmount: formatCurrency(totals.netAmount, currency),
    totalVatAmount: formatCurrency(totals.vatAmount, currency),
    totalEwtAmount: formatCurrency(totals.atcAmount, currency),
    items: entries.map((entry) => ({
      date: formatBusinessDate(entry.pettyCashDate),
      pettyCashNo: entry.pettyCashNo,
      supplierName: entry.supplierName || entry.employee,
      payee: entry.supplierName || entry.employee,
      disbursementType: entry.disbursementType || "",
      particulars: getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
      description: entry.disbursementType || entry.particulars || "",
      grossAmount: money(entry.amount),
      amount: money(entry.amount),
      netAmount: money(entry.netAmount || entry.amount),
      vatAmount: money(entry.vatAmount),
      atcAmount: money(entry.atcAmount),
      costCenter: entry.responsibilityCenterName || entry.responsibilityCenter || "",
    })),
  };
}
