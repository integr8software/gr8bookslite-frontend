import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { formatCurrency } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { getCashVoucherPurchaseRequestReference } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherReferenceData";
import { getPaymentVoucherSourceModuleLabel } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { CashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** 1x1 transparent GIF so an image field without a company logo renders blank instead of a broken image. */
const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

/** Smallest number of table rows printed, so a short voucher keeps the layout's table height. */
const MinimumReportRows = 5;

function parseMoneyAmount(value: string) {
  const amount = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function formatAccountLabel(accountCode: string, accountName: string) {
  if (accountCode && accountName) return `${accountCode} - ${accountName}`;
  return accountCode || accountName || "";
}

/** Maps a Cash Voucher to the bindings used by the "cash-disbursements-cash-voucher" Customized Reports layout. */
export function createCashVoucherCustomizedReportData(values: CashVoucherFormValues, company?: WorkspaceCompanyRecord) {
  const totalDebit = values.lineEntries.reduce((total, entry) => total + entry.debit, 0);
  const totalCredit = values.lineEntries.reduce((total, entry) => total + entry.credit, 0);
  const voucherAmount = Math.max(parseMoneyAmount(values.amount), totalDebit, totalCredit);
  const items = values.lineEntries.map((entry, index) => ({
    lineNo: index + 1,
    account: formatAccountLabel(entry.accountCode, entry.accountName),
    payee: entry.partyName || entry.partyCode || values.partyName || "",
    particulars: entry.particulars || entry.remarks || "",
    costCenter: entry.responsibilityCenter || values.costCenter || "",
    debit: entry.debit ? formatCurrency(entry.debit) : "",
    credit: entry.credit ? formatCurrency(entry.credit) : "",
  }));

  while (items.length < MinimumReportRows) {
    items.push({ lineNo: items.length + 1, account: "", payee: "", particulars: "", costCenter: "", debit: "", credit: "" });
  }

  return {
    companyName: company?.name || "",
    companyLogo: company?.logoUrl || EmptyCompanyLogo,
    companyAddress: company?.address || "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ? `Tel: ${company.contactNumber}` : "",
    companyEmail: company?.email ? `Email: ${company.email}` : "",
    companyWebsite: company?.website || "",
    reportTitle: "CASH VOUCHER",
    documentSubtitle: values.disbursementType || "Cash disbursement voucher for approved payments.",
    documentNo: values.voucherNo || values.invoiceReferenceNo || values.voucherReferenceNo || "",
    documentDate: formatTransactionDisplayDate(values.voucherDate) || "",
    status: values.status || "",
    partyName: values.partyName || "",
    partyCode: values.partyCode || "",
    referenceModule: getPaymentVoucherSourceModuleLabel(values.sourceModule),
    invoiceReferenceNo: values.invoiceReferenceNo || "",
    refNo: values.voucherReferenceNo || "",
    costCenter: values.costCenter || values.projectName || "",
    projectName: values.projectName || "",
    paymentMethod: values.paymentMethod || "",
    paymentDueDate: formatTransactionDisplayDate(values.paymentDueDate) || "",
    currency: values.currency || "",
    exchangeRate: values.exchangeRate || "",
    remarks: values.remarks || "",
    purpose: values.remarks || "",
    preparedBy: values.preparedBy || "",
    verifiedBy: "-",
    approvedBy: "-",
    purchaseRequestReferenceNo: getCashVoucherPurchaseRequestReference(values),
    totalDebit: formatCurrency(totalDebit),
    totalCredit: formatCurrency(totalCredit),
    totalAmount: formatCurrency(voucherAmount),
    amountInWords: voucherAmount > 0 ? formatAccountsPayableVoucherAmountInWords(voucherAmount, values.currency) : "",
    items,
  };
}
