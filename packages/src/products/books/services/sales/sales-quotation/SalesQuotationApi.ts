import { getSalesQuotationTotals, normalizeSalesQuotationRecord } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationFormValues, SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";

type ApiSalesQuotation = SalesQuotationRecord & { branchUnitId: number };

export async function fetchSalesQuotations() {
  const response = await OrvalApiClient<{ quotations: ApiSalesQuotation[] }>({ url: "/sales/sales-quotation", method: "GET" });
  return response.quotations.map(normalizeSalesQuotation);
}

export async function createSalesQuotation(values: SalesQuotationFormValues, branchUnitId: number) {
  const response = await OrvalApiClient<{ quotation: ApiSalesQuotation }>({
    url: "/sales/sales-quotation",
    method: "POST",
    data: createSavePayload(values, branchUnitId),
  });
  return normalizeSalesQuotation(response.quotation);
}

export async function updateSalesQuotation(record: SalesQuotationRecord, branchUnitId: number) {
  const response = await OrvalApiClient<{ quotation: ApiSalesQuotation }>({
    url: `/sales/sales-quotation/${encodeURIComponent(record.id)}`,
    method: "PATCH",
    data: createSavePayload(record, branchUnitId),
  });
  return normalizeSalesQuotation(response.quotation);
}

export async function deleteSalesQuotation(id: string) {
  await OrvalApiClient<{ message: string }>({ url: `/sales/sales-quotation/${encodeURIComponent(id)}`, method: "DELETE" });
}

function createSavePayload(values: SalesQuotationFormValues | SalesQuotationRecord, branchUnitId: number) {
  return {
    branchUnitId,
    transactionNo: values.transNo,
    customerName: values.partyName || "Customer",
    quotationDate: values.prDate,
    grossAmount: getSalesQuotationTotals({ items: values.items }).grossAmount,
    status: values.status,
    formValues: values,
  };
}

function normalizeSalesQuotation(record: ApiSalesQuotation): SalesQuotationRecord {
  return normalizeSalesQuotationRecord({
    ...record,
    id: String(record.id),
    branchUnitId: Number(record.branchUnitId),
    transNo: record.transNo ?? "",
    partyName: record.partyName ?? "",
    partyCode: record.partyCode ?? "",
    prDate: String(record.prDate ?? "").slice(0, 10),
    items: Array.isArray(record.items) ? record.items : [],
  });
}
