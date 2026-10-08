import { ApiClient } from "@/app/src/services/shared/api/ApiClient";

export type LiquidationStatus = "DRAFT" | "FOR_REVIEW" | "FOR_APPROVAL" | "RETURNED_FOR_CORRECTION" | "APPROVED" | "POSTED" | "REJECTED" | "REVERSED";
export type SettlementPurpose = "ADVANCE_RELEASE" | "REIMBURSEMENT" | "REFUND";
export type SettlementSummary = {
  requestStatus: string;
  classificationWarning: string | null;
  historicalWarning: string | null;
  releaseStatus: string;
  settlementStatus: string;
  outcome: "Exact" | "For Reimbursement" | "For Refund" | null;
  lifecycle: string;
  displayStatus: string;
  overdue: boolean;
  canClose: boolean;
  needsReconciliation: boolean;
  permissions: { canCreate: boolean; canUpdate: boolean; canCancel: boolean; canCreateCv: boolean; canCreateDv: boolean; canCreateAr: boolean };
  amounts: Record<"requested" | "approved" | "released" | "liquidated" | "refunded" | "reimbursed" | "advanceOutstanding" | "reimbursementOutstanding" | "releaseCancelled", string>;
  batches: Array<{ id: string; status: LiquidationStatus; isFinal: boolean; canApprove: boolean; amount: string; remarks: string | null; lines: Array<{ id: string; accountId: string; amount: string; entrySide: "DEBIT" | "CREDIT"; particulars: string | null; evidenceRef: string | null }> }>;
  documents: Array<{ id: string; type: "CV" | "DV" | "AR"; documentId: string; number: string | null; purpose: SettlementPurpose; amount: string; status: string; effective: boolean }>;
};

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

export async function linkCashAdvanceSettlementDocument(id: string, input: { documentType: "CV" | "DV" | "AR"; documentId: string; purpose: SettlementPurpose }) {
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
