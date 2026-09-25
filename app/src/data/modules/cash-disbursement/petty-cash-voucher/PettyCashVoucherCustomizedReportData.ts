import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { calculatePettyCashVoucherTotals, getPettyCashVoucherReportParticulars } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type { PettyCashVoucherFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

export function createPettyCashVoucherCustomizedReportData(
  values: PettyCashVoucherFormValues,
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const totals = calculatePettyCashVoucherTotals(values.items);
  const currency = values.currency || "PHP";
  const money = (value: string | number) => formatCurrency(Number(String(value).replace(/,/g, "")) || 0, currency);
  const signatory = (role: string, index: number) =>
    signatories.find((row) => row.label.toLowerCase().startsWith(role))?.name || signatories[index]?.name || "";
  return {
    companyName: company?.name || "",
    companyAddress: company?.address || "",
    vatRegTin: company?.tin || "",
    telephoneNo: company?.contactNumber || "",
    reportTitle: "PETTY CASH VOUCHER",
    documentNo: values.transactionNo,
    documentDate: formatDate(values.documentDate),
    status: values.status,
    partyName: values.partyName,
    responsibilityCenter: values.responsibilityCenter,
    projectCode: values.projectCode,
    projectName: values.projectName,
    particulars: getPettyCashVoucherReportParticulars(values),
    purpose: values.remarks,
    remarks: values.remarks,
    pettyCashFund: values.accountTitle || values.accountCode,
    currency,
    exchangeRate: values.exchangeRate,
    preparedBy: signatory("prepared", 0),
    verifiedBy: signatory("checked", 1),
    approvedBy: signatory("approved", 2),
    amountInWords: formatAccountsPayableVoucherAmountInWords(totals.grossAmount, currency),
    totalAmount: formatCurrency(totals.grossAmount, currency),
    totalGrossAmount: formatCurrency(totals.grossAmount, currency),
    totalNetAmount: formatCurrency(totals.netAmount, currency),
    totalVatAmount: formatCurrency(totals.vatAmount, currency),
    totalEwtAmount: formatCurrency(totals.ewtAmount, currency),
    cashReleased: formatCurrency(totals.disburseAmount, currency),
    items: values.items.map((item, index) => ({
      lineNo: index + 1,
      date: formatDate(item.date),
      supplierName: item.supplierName,
      payee: item.supplierName || values.partyName,
      particulars: item.particulars.trim() || values.remarks.trim(),
      description: item.particulars.trim() || values.remarks.trim(),
      grossAmount: money(item.grossAmount),
      amount: money(item.grossAmount),
      vatType: item.vatType,
      vatRate: item.vatPercent,
      vatAmount: money(item.vatAmount),
      ewtCode: item.ewtCode,
      ewtRate: item.ewtPercent,
      ewtAmount: money(item.ewtAmount),
      netAmount: money(item.netAmount),
      cashReleased: money(item.disburseAmount),
      costCenter: item.responsibilityCenterName,
    })),
  };
}
