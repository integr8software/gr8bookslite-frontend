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
