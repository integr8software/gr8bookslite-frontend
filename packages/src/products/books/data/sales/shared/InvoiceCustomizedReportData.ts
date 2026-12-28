import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatAccountsPayableVoucherAmountInWords } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** 1x1 transparent GIF so an image field without a company logo renders blank instead of a broken image. */
const EmptyCompanyLogo = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

/** Smallest number of table rows printed, so a short invoice keeps the layout's table height. */
const MinimumReportRows = 5;

/** Module-neutral invoice values; each invoice module (SI, BI, SVI) maps its form into this shape. */
export type InvoiceCustomizedReportValues = {
  documentNo: string;
  documentDate: string;
  dueDate: string;
  status: string;
  customerCode: string;
  customerName: string;
  customerAddress: string;
  contactPerson: string;
  businessStyle: string;
  terms: string;
  referenceNo: string;
  remarks: string;
  preparedBy: string;
  currency: string;
  lines: Array<{
    itemCode: string;
    description: string;
    uom: string;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    vatAmount: number;
    amount: number;
  }>;
  grossAmount: number;
  discountAmount: number;
  netOfVatAmount: number;
  vatAmount: number;
  ewtAmount: number;
  totalAmount: number;
};

/** Bindings that only one invoice module prints, added to the shared invoice data. */
export type InvoiceReportAdditions = {
  fields: Record<string, string>;
  /** Extra item columns, in the same order as the invoice lines. */
  items: Array<Record<string, string>>;
  /** Table rows the on-screen preview should make room for when item text wraps. */
  previewRowCount: number;
};

/** Parses a form money string such as "1,234.50" (blank or invalid values become 0). */
export function parseInvoiceReportAmount(value: string | number | undefined) {
  const amount = Number.parseFloat(String(value ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function money(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function reportDate(value: string) {
  return formatTransactionDisplayDate(value) || value || "";
}

/** Maps invoice values to the bindings used by the shared invoice Customized Reports layout. */
export function createInvoiceCustomizedReportData(values: InvoiceCustomizedReportValues, reportTitle: string, company?: WorkspaceCompanyRecord, additions?: InvoiceReportAdditions) {
  const items = values.lines.map((line, index) => ({
    lineNo: String(index + 1),
    itemCode: line.itemCode,
    description: line.description,
    uom: line.uom,
    qty: line.quantity ? money(line.quantity) : "",
    unitPrice: line.unitPrice ? money(line.unitPrice) : "",
    discountAmount: line.discountAmount ? money(line.discountAmount) : "",
    vatAmount: line.vatAmount ? money(line.vatAmount) : "",
    amount: money(line.amount),
  }));

  while (items.length < MinimumReportRows) {
    items.push({ lineNo: "", itemCode: "", description: "", uom: "", qty: "", unitPrice: "", discountAmount: "", vatAmount: "", amount: "" });
  }

  return {
    ...additions?.fields,
    companyName: company?.name || "",
    companyAddress: company?.address || "",
    companyTinLine: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    companyContactLine: [company?.contactNumber, company?.website].filter(Boolean).join(" | "),
    logoImageUrl: company?.logoUrl || EmptyCompanyLogo,
    reportTitle,
    documentNo: values.documentNo,
    documentDate: reportDate(values.documentDate),
    dueDate: reportDate(values.dueDate),
    status: values.status,
    partyCode: values.customerCode,
    partyName: values.customerName,
    partyAddress: values.customerAddress,
    contactPerson: values.contactPerson,
    businessStyle: values.businessStyle,
    terms: values.terms,
    referenceNo: values.referenceNo,
    remarks: values.remarks,
    preparedBy: values.preparedBy,
    currency: values.currency || "PHP",
    grossAmount: money(values.grossAmount),
    discountAmount: money(values.discountAmount),
    netOfVatAmount: money(values.netOfVatAmount),
    vatAmount: money(values.vatAmount),
    ewtAmount: money(values.ewtAmount),
    totalAmount: money(values.totalAmount),
    amountInWords: values.totalAmount > 0 ? formatAccountsPayableVoucherAmountInWords(values.totalAmount, values.currency || "PHP") : "",
    footerText: "",
    items: additions ? items.map((item, index) => ({ ...item, ...additions.items[index] })) : items,
  };
}
