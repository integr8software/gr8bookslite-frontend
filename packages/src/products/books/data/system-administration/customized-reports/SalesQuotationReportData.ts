import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { getSalesQuotationItemNetAmount, getSalesQuotationItemVatAmount, getSalesQuotationTotals } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";

type CompanyBranding = {
  name?: string;
  address?: string | null;
  tin?: string | null;
  contactNumber?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  tagline?: string | null;
};

export function createSalesQuotationReportData(record: SalesQuotationRecord | null, company: CompanyBranding = {}) {
  const totals = record ? getSalesQuotationTotals(record) : null;
  const currency = record?.currency || "PHP";
  const money = (value: number | undefined) => value === undefined ? "" : value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const companyName = company.name ?? "";
  const companyAddress = company.address ?? "";
  const companyTin = company.tin ?? "";
  const companyContact = company.contactNumber ?? "";

  return {
    companyName,
    companyAddress,
    companyTinLine: companyTin ? `VAT REG TIN: ${companyTin}` : "",
    companyContactLine: [companyContact, company.website].filter(Boolean).join(" | "),
    companyTagline: company.tagline || "",
    logoImageUrl: company.logoUrl ?? "",
    reportTitle: "SALES QUOTATION",
    documentNo: record?.transNo || "",
    documentDate: record?.prDate || "",
    status: record?.status || "",
    referenceNo: record?.bomNo || "",
    partyCode: record?.partyCode || "",
    partyName: record?.partyName || "",
    partyAddress: record?.partyAddress || "",
    remarks: record?.remarks || "",
    preparedBy: record?.preparedBy || "",
    checkedBy: "",
    approvedBy: record?.approvedBy || "",
    preparedSignature: record?.preparedBySignatureImageUrl || "",
    checkedSignature: "",
    approvedSignature: record?.approvedBySignatureImageUrl || "",
    totalQuantity: record ? money(record.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)) : "",
    grossAmount: money(totals?.grossAmount),
    discountAmount: money(totals?.discountAmount),
    netAmount: money(totals?.netOfVatAmount),
    vatAmount: money(totals?.vatAmount),
    // Kept for saved custom layouts that still bind EWT; the standard summary no longer shows it.
    ewtAmount: money(totals?.ewtAmount),
    totalAmount: money(totals?.totalAmount),
    amountInWords: totals && totals.totalAmount > 0 ? formatAccountsPayableVoucherAmountInWords(totals.totalAmount, currency) : "",
    footerText: "",
    referenceCodeImage: "",
    items: record?.items.map((item, index) => ({
      lineNo: index + 1,
      itemCode: item.itemCode || "",
      description: item.itemName || "",
      uom: item.uom || "",
      qty: money(Number(item.quantity) || 0),
      unitPrice: money(Number(item.itemPrice) || 0),
      discountAmount: money(Number(item.discountAmount) || 0),
      taxCode: item.vatType || "",
      vatAmount: money(getSalesQuotationItemVatAmount(item)),
      amount: money(getSalesQuotationItemNetAmount(item)),
    })) || [],
  };
}
