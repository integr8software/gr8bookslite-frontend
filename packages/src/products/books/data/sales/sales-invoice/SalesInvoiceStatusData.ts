import type {
  SalesInvoiceRecord,
  SalesInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

export function countSalesInvoicesByStatus(
  invoices: SalesInvoiceRecord[],
  status: SalesInvoiceStatus,
) {
  return invoices.filter((invoice) => invoice.status === status).length;
}

// An official SI No comes from the configured series; temporary numbers contain "TMP-".
export function isOfficialSalesInvoiceNumber(transactionNo: string | undefined | null) {
  const value = (transactionNo ?? "").trim();
  return value !== "" && !value.includes("TMP-");
}

export function isSalesInvoiceActiveStatus(status: SalesInvoiceStatus) {
  return status === "Active" || status === "Posted";
}

export function normalizeSalesInvoiceStatus(value: string): SalesInvoiceStatus {
  const statuses: SalesInvoiceStatus[] = [
    "Active",
    "Posted",
    "Cancelled",
    "Closed",
    "Draft",
    "Disapproved",
    "Pending",
  ];

  return statuses.includes(value as SalesInvoiceStatus)
    ? (value as SalesInvoiceStatus)
    : "Draft";
}
