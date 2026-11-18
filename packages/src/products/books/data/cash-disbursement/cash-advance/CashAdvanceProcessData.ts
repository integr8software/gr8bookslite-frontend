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

type CashAdvanceVoucherTrackerEntry = { cashAdvanceDetailId?: string; refId?: string; copiedFrom?: string };

// Returns undefined when the saved voucher's CA sources must come from the server: in View, or in Edit when a
// legacy CA line was saved before `cashAdvanceDetailId` was stored. Otherwise the line entries are the sources.
export function getCashAdvanceVoucherTrackerSources(entries: CashAdvanceVoucherTrackerEntry[], options: { isReadonly: boolean; documentId?: string }): CashAdvanceProcessSource[] | undefined {
  if (options.isReadonly) return undefined;
  const hasLegacyCashAdvanceLine = Boolean(options.documentId) && entries.some((entry) =>
    entry.copiedFrom === "Cash Advance" && !entry.cashAdvanceDetailId && !/^CA-REIMBURSEMENT/i.test(entry.refId ?? ""));
  return hasLegacyCashAdvanceLine ? undefined : getCopiedCashAdvanceVoucherSources(entries);
}
