import { getSalesQuotationTotals, normalizeSalesQuotationRecord } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesOrderFormValues, SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";

type ApiSalesOrder = SalesOrderRecord & { branchUnitId: number; temporaryId?: string | null };

export async function fetchSalesOrders() {
  const response = await OrvalApiClient<{ orders: ApiSalesOrder[]; canCreateDiscount?: boolean; canEditDiscount?: boolean }>({ url: "/sales/sales-order", method: "GET" });
  return {
    orders: response.orders.map(normalizeSalesOrder),
    canCreateDiscount: response.canCreateDiscount === true,
    canEditDiscount: response.canEditDiscount === true,
  };
}

export async function createSalesOrder(values: SalesOrderFormValues, branchUnitId: number) {
  const response = await OrvalApiClient<{ order: ApiSalesOrder }>({
    url: "/sales/sales-order",
    method: "POST",
    data: createSavePayload(values, branchUnitId),
  });
  return normalizeSalesOrder(response.order);
}

export async function updateSalesOrder(record: SalesOrderRecord, branchUnitId: number) {
  const response = await OrvalApiClient<{ order: ApiSalesOrder }>({
    url: `/sales/sales-order/${encodeURIComponent(record.id)}`,
    method: "PATCH",
    data: createSavePayload(record, branchUnitId),
  });
  return normalizeSalesOrder(response.order);
}

export async function deleteSalesOrder(id: string) {
  await OrvalApiClient<{ message: string }>({ url: `/sales/sales-order/${encodeURIComponent(id)}`, method: "DELETE" });
}

function createSavePayload(values: SalesOrderFormValues | SalesOrderRecord, branchUnitId: number) {
  return {
    branchUnitId,
    customerName: values.partyName || "Customer",
    orderDate: values.prDate,
    grossAmount: getSalesQuotationTotals({ items: values.items }).grossAmount,
    formValues: values,
  };
}

function normalizeSalesOrder(record: ApiSalesOrder): SalesOrderRecord {
  const quotationFields = normalizeSalesQuotationRecord({
    ...record,
    id: String(record.id),
    branchUnitId: Number(record.branchUnitId),
    transNo: record.transNo ?? "",
    partyName: record.partyName ?? "",
    partyCode: record.partyCode ?? "",
    prDate: String(record.prDate ?? "").slice(0, 10),
    items: Array.isArray(record.items) ? record.items : [],
  });
  return {
    ...quotationFields,
    contactNo: record.contactNo ?? "",
    contactPerson: record.contactPerson ?? "",
    referenceNo: record.referenceNo ?? "",
    sourceQuotationId: record.sourceQuotationId ?? "",
    hasPostedDeliveryReceipt: record.hasPostedDeliveryReceipt === true,
  };
}
