import type { CashAdvanceProcessDocumentType, CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { cashAdvanceControllerCloseSettlementV1 } from "@gr8books/frontend/shared/generated/api/cash-advances/cash-advances";

import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";
import { cashAdvanceControllerAccountingEntriesV1 } from "@gr8books/frontend/shared/generated/api/cash-advances/cash-advances";

export async function fetchCashAdvanceAccountingEntries(id: string) {
  return cashAdvanceControllerAccountingEntriesV1(id);
}

export async function fetchCashAdvanceProcessSources(documentType: CashAdvanceProcessDocumentType, documentId: string) {
  return (await ApiClient.get<{ sources: CashAdvanceProcessSource[] }>("/cash-disbursements/cash-advance/settlement/process-sources", { params: { documentType, documentId } })).data;
}

export async function fetchCashAdvanceReceiptSource(documentType: "OR" | "AR" | "CR", documentId: string) {
  return (await ApiClient.get<{ id: string; no: string } | null>("/cash-disbursements/cash-advance/settlement/receipt-source", { params: { documentType, documentId } })).data;
}

export async function fetchCashAdvanceVoucherSource(documentType: "CV" | "DV" | "JV", documentId: string) {
  return (await ApiClient.get<{ id: string; no: string } | null>("/cash-disbursements/cash-advance/settlement/voucher-source", { params: { documentType, documentId } })).data;
}

export async function fetchCashAdvanceSettlement(id: string) {
  return (await ApiClient.get<SettlementSummary>(`/cash-disbursements/cash-advance/${encodeURIComponent(id)}/settlement`)).data;
}

export async function closeCashAdvanceSettlement(id: string): Promise<void> {
  await cashAdvanceControllerCloseSettlementV1(id);
}
