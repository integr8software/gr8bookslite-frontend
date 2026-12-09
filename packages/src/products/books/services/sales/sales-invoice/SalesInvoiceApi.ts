import { SalesInvoiceStatusValues } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";
import type {
  ApiSalesInvoiceStatus,
  SalesInvoiceFormValues,
  SalesInvoiceNumberRegister,
  SalesInvoiceRecord,
  SalesInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

type ApiSalesInvoice = {
  id: string;
  approvedAt?: string | null;
  transactionNo: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  grossAmount: number;
  status: ApiSalesInvoiceStatus;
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

export async function voidSalesInvoice(id: string, reason: string) {
  const response = await OrvalApiClient<{ invoice: ApiSalesInvoice }>({
    url: `/sales/sales-invoice/${encodeURIComponent(id)}/void`,
    method: "PATCH",
    data: { reason },
  });
  return mapSalesInvoice(response.invoice);
}

export type SalesInvoiceReceiptBalance = {
  id: string;
  transactionNo: string;
  status: string;
  branchUnitId: number;
  invoiceDate: string;
  partyCode: string;
  partyName: string;
  currency: string;
  exchangeRate: number;
  remarks: string;
  accountCode: string;
  accountTitle: string;
  totalAmount: number;
  collectedAmount: number;
  remainingAmount: number;
};

/** Unpaid balance an Official, Acknowledgement or Provisional Receipt can still collect, shared with Collection Receipts. */
export async function fetchSalesInvoiceReceiptBalance(id: string) {
  return OrvalApiClient<SalesInvoiceReceiptBalance>({ url: `/sales/sales-invoice/${encodeURIComponent(id)}/receipt-balance`, method: "GET" });
}

export async function fetchSalesInvoiceNumberRegister(branchUnitId: number) {
  return OrvalApiClient<SalesInvoiceNumberRegister>({
    url: "/sales/sales-invoice/number-register",
    method: "GET",
    params: { branchUnitId },
  });
}

function normalizeSalesInvoiceStatus(status: string): SalesInvoiceStatus {
  return status === SalesInvoiceStatusValues.Approved
    ? SalesInvoiceStatusValues.Posted
    : (status as SalesInvoiceStatus);
}

function mapSalesInvoice(invoice: ApiSalesInvoice): SalesInvoiceRecord {
  const values = invoice.formValues;
  const status = normalizeSalesInvoiceStatus(invoice.status);
  return {
    id: invoice.id,
    approvedAt: invoice.approvedAt ?? null,
    amount: invoice.grossAmount,
    customerName: invoice.customerName,
    dueDate: invoice.dueDate,
    formValues: { ...values, attachments: invoice.attachments ?? [], invoiceNo: invoice.transactionNo, transNo: invoice.transactionNo, status },
    invoiceDate: invoice.invoiceDate,
    invoiceNo: invoice.transactionNo,
    referenceNo: values.referenceNo ?? "",
    status,
  };
}
