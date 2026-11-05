import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";

export async function fetchCashAdvanceReceiptSource(documentType: "OR" | "AR" | "CR", documentId: string) {
  return (await ApiClient.get<{ id: string; no: string } | null>("/cash-disbursement/cash-advance/settlement/receipt-source", { params: { documentType, documentId } })).data;
}

export async function fetchCashAdvanceVoucherSource(documentType: "CV" | "DV" | "JV", documentId: string) {
  return (await ApiClient.get<{ id: string; no: string } | null>("/cash-disbursement/cash-advance/settlement/voucher-source", { params: { documentType, documentId } })).data;
}

export async function fetchCashAdvanceSettlement(id: string) {
  return (await ApiClient.get<SettlementSummary>(`/cash-disbursement/cash-advance/${encodeURIComponent(id)}/settlement`)).data;
}
