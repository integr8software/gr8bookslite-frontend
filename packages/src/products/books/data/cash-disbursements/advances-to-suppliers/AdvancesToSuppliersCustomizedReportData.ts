import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import type { AdvancesToSuppliersFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** 1x1 transparent GIF so an image field without a company logo renders blank instead of a broken image. */
const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

function parseAmount(value: string) {
  return Number(value.replace(/,/g, "")) || 0;
}

/** Maps an Advances to Suppliers record to the bindings used by the "cash-disbursements-advances-to-suppliers" Customized Reports layout. */
export function createAdvancesToSuppliersCustomizedReportData(values: AdvancesToSuppliersFormValues, company?: WorkspaceCompanyRecord) {
  const currency = values.currency || "PHP";
  const advanceAmount = parseAmount(values.advancePaymentAmount);

  return {
    companyName: company?.name || "",
    logoImageUrl: company?.logoUrl || EmptyCompanyLogo,
    companyAddress: company?.address || "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ? `Telephone No: ${company.contactNumber}` : "",
    companyEmail: company?.email ? `Email: ${company.email}` : "",
    companyWebsite: company?.website || "",
    reportTitle: "ADVANCES TO SUPPLIERS",
    documentNo: values.transactionNo || "",
    documentDate: formatTransactionDisplayDate(values.documentDate) || "",
    status: values.status || "",
    partyName: values.partyName || "",
    partyCode: values.partyCode || "",
    projectName: values.projectName || "",
    costCenter: values.responsibilityCenter || "",
    disbursementType: values.disbursementType || "",
    poReference: values.poReference || "",
    totalPoAmount: formatCurrency(parseAmount(values.totalPoAmount), currency),
    advancePaymentType: values.advancePaymentType || "Percentage",
    advancePaymentPercentage: `${values.advancePaymentPercentage || "0.00"}%`,
    accountTitle: [values.accountCode, values.accountTitle].filter(Boolean).join(" - "),
    currency,
    exchangeRate: values.exchangeRate || "",
    remarks: values.remarks || "",
    totalAmount: formatCurrency(advanceAmount, currency),
    amountInWords: advanceAmount > 0 ? formatAccountsPayableVoucherAmountInWords(advanceAmount, currency) : "",
    preparedBy: "",
    verifiedBy: "",
    approvedBy: "",
    items: [] as Array<Record<string, string>>,
  };
}
