import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { calculatePettyCashVoucherTotals, getPettyCashVoucherReportParticulars } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import type { PettyCashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatBusinessDate, formatDate } from "@gr8books/frontend/shared/utils/date.util";

const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

export function createPettyCashVoucherCustomizedReportData(
  values: PettyCashVoucherFormValues,
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
  vatOptions: AppAdvancedDropdownOption[] = [],
) {
  const totals = calculatePettyCashVoucherTotals(values.items);
  const currency = values.currency || "PHP";
  const money = (value: string | number) => formatCurrency(Number(String(value).replace(/,/g, "")) || 0, currency);
  const signatory = (role: string, index: number) =>
    signatories.find((row) => row.label.toLowerCase().startsWith(role))?.name || signatories[index]?.name || "";
  return {
    companyName: company?.name || "",
    companyLogo: company?.logoUrl || EmptyCompanyLogo,
    companyAddress: company?.address ? `Address ${company.address}` : "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ? `Tel: ${company.contactNumber}` : "",
    companyEmail: company?.email ? `Email: ${company.email}` : "",
    companyWebsite: company?.website || "",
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
    amountInWords: totals.grossAmount <= 0 ? "" : formatAccountsPayableVoucherAmountInWords(totals.grossAmount, currency),
    generatedAt: new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila", month: "long", day: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
    }).format(new Date()),
    totalAmount: formatCurrency(totals.grossAmount, currency),
    totalGrossAmount: formatCurrency(totals.grossAmount, currency),
    totalNetAmount: formatCurrency(totals.disburseAmount, currency),
    totalVatAmount: formatCurrency(totals.vatAmount, currency),
    totalEwtAmount: formatCurrency(totals.atcAmount, currency),
    cashReleased: formatCurrency(totals.disburseAmount, currency),
    items: values.items.map((item, index) => ({
      lineNo: index + 1,
      account: item.accountTitle || "",
      date: formatBusinessDate(item.date),
      supplierName: item.supplierName,
      payee: item.supplierName || values.partyName,
      particulars: item.particulars.trim() || values.remarks.trim(),
      description: item.particulars.trim() || values.remarks.trim(),
      grossAmount: money(item.grossAmount),
      amount: money(item.grossAmount),
      vatType: vatOptions.find((option) => option.value === item.vatType)?.name || item.vatType,
      vatRate: item.vatPercent,
      vatAmount: money(item.vatAmount),
      atcCode: item.atcCode,
      ewtRate: item.atcPercent,
      atcAmount: money(item.atcAmount),
      netAmount: money(item.netAmount),
      cashReleased: money(item.disburseAmount),
      costCenter: item.responsibilityCenterName,
    })),
  };
}
