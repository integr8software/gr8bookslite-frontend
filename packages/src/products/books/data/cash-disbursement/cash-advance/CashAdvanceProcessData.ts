import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";

export function getCashAdvanceProcessStage(role?: CashAdvanceProcessSource["role"]) {
  return role === "ADVANCE_RELEASE" ? "RELEASE" : role === "LIQUIDATION" ? "LIQUIDATION" : "SETTLEMENT";
}

export function getCopiedCashAdvanceVoucherSources(entries: Array<{ cashAdvanceDetailId?: string; refId?: string }>): CashAdvanceProcessSource[] {
  const sources = entries.flatMap((entry): CashAdvanceProcessSource[] => {
    const reimbursementId = /^CA-REIMBURSEMENT(?:-OFFSET)?:(\d+)$/i.exec(entry.refId ?? "")?.[1];
    const id = entry.cashAdvanceDetailId || reimbursementId;
    return id ? [{ id, role: reimbursementId ? "REIMBURSEMENT" : "ADVANCE_RELEASE" }] : [];
  });
  return Array.from(new Map(sources.map((source) => [source.id, source])).values());
}
