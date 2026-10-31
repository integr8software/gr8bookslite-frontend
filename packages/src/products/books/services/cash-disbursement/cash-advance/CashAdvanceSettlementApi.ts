import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

import type { LiquidationStatus, SettlementPurpose, SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";

const url = (id: string) => `/cash-disbursement/cash-advance/${encodeURIComponent(id)}`;

export async function fetchCashAdvanceSettlement(id: string) {
  return (await ApiClient.get<SettlementSummary>(`${url(id)}/settlement`)).data;
}

export async function createCashAdvanceLiquidation(id: string, input: {
  isFinal: boolean;
  remarks?: string;
  lines: Array<{ accountId: string; amount: string; entrySide: "DEBIT" | "CREDIT"; particulars?: string; evidenceRef: string }>;
}) {
  return (await ApiClient.post(`${url(id)}/liquidations`, input)).data;
}

export async function updateCashAdvanceLiquidation(id: string, batchId: string, input: {
  isFinal: boolean;
  remarks?: string;
  lines: Array<{ accountId: string; amount: string; entrySide: "DEBIT" | "CREDIT"; particulars?: string; evidenceRef: string }>;
}) {
  return (await ApiClient.put(`${url(id)}/liquidations/${encodeURIComponent(batchId)}`, input)).data;
}

export async function transitionCashAdvanceLiquidation(id: string, batchId: string, status: LiquidationStatus) {
  return (await ApiClient.patch(`${url(id)}/liquidations/${encodeURIComponent(batchId)}/status`, { status })).data;
}

export async function linkCashAdvanceSettlementDocument(id: string, input: { documentType: "CV" | "DV" | "AR" | "CR" | "OR"; documentId: string; purpose: SettlementPurpose }) {
  return (await ApiClient.post(`${url(id)}/settlement/documents`, input)).data;
}

export async function cancelCashAdvanceRelease(id: string, amount: string) {
  return (await ApiClient.post(`${url(id)}/settlement/cancel-release`, { amount })).data;
}

export async function closeCashAdvanceSettlement(id: string) {
  return (await ApiClient.post(`${url(id)}/settlement/close`)).data;
}

export async function reopenCashAdvanceForReconciliation(id: string) {
  return (await ApiClient.post(`${url(id)}/settlement/reopen`)).data;
}
