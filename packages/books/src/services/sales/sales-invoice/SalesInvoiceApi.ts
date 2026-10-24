import { OrvalApiClient } from "@gr8books/shared/services/api/OrvalApiClient";
import type { SalesInvoiceFormValues, SalesInvoiceRecord, SalesInvoiceStatus } from "@gr8books/books/types/sales/sales-invoice/SalesInvoiceTypes";

type ApiSalesInvoice = {
  id: string;
  transactionNo: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  grossAmount: number;
  status: SalesInvoiceStatus | "Approved";
  formValues: SalesInvoiceFormValues;
  attachments: SalesInvoiceFormValues["attachments"];
};

export async function fetchSalesInvoices() {
  const response = await OrvalApiClient<{ invoices: ApiSalesInvoice[] }>({ url: "/sales/sales-invoice", method: "GET" });
  return response.invoices.map(mapSalesInvoice);
}

export async function fetchSalesInvoice(id: string) {
  const response = await OrvalApiClient<{ invoice: ApiSalesInvoice }>({ url: `/sales/sales-invoice/${encodeURIComponent(id)}`, method: "GET" });
  return mapSalesInvoice(response.invoice);
}

export async function saveSalesInvoice(values: SalesInvoiceFormValues, branchUnitId: number, id?: string) {
  const body = {
    branchUnitId,
    transactionNo: values.transNo,
    customerName: values.vceName || values.billToName || "Customer",
    invoiceDate: values.documentDate,
    dueDate: values.dueDate || values.documentDate,
    grossAmount: Number(values.amountDue.replaceAll(",", "")) || 0,
    status: values.status,
    formValues: values,
    attachments: values.attachments,
  };
  const response = await OrvalApiClient<{ invoice: ApiSalesInvoice }>({
    url: id ? `/sales/sales-invoice/${encodeURIComponent(id)}` : "/sales/sales-invoice",
    method: id ? "PATCH" : "POST",
    data: body,
  });
  return mapSalesInvoice(response.invoice);
}

export async function updateSalesInvoiceStatus(id: string, status: SalesInvoiceStatus) {
  const response = await OrvalApiClient<{ invoice: ApiSalesInvoice }>({
    url: `/sales/sales-invoice/${encodeURIComponent(id)}/status`,
    method: "PATCH",
    data: { status },
  });
  return mapSalesInvoice(response.invoice);
}

function mapSalesInvoice(invoice: ApiSalesInvoice): SalesInvoiceRecord {
  const values = invoice.formValues;
  const status = invoice.status === "Approved" ? "Posted" : invoice.status;
  return {
    id: invoice.id,
    amount: invoice.grossAmount,
    customerName: invoice.customerName,
    dueDate: invoice.dueDate,
    formValues: { ...values, attachments: invoice.attachments ?? [], status: (values.status as string) === "Approved" ? "Posted" : values.status },
    invoiceDate: invoice.invoiceDate,
    invoiceNo: values.invoiceNo ?? invoice.transactionNo,
    referenceNo: values.referenceNo ?? "",
    status,
  };
}
