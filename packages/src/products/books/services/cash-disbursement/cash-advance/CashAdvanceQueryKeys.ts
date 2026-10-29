export const CashAdvanceQueryKeys = {
  cashAdvanceSource: (activeCompanyId: number | null, activeBranchId: number | null, cashAdvanceNo: string) =>
    ["cash-advance-workflow", "source", activeCompanyId, activeBranchId, cashAdvanceNo] as const,
  settlement: (id: string) => ["cash-advance", id, "settlement"] as const,
  postingAccounts: () => ["cash-advance", "posting-accounts"] as const,
  disbursementTypeOptions: () => ["cash-disbursement", "cash-advance", "disbursement-type-options"] as const,
  all: ["cash-advance"] as const,
  records: (companyId?: number | null) => [...CashAdvanceQueryKeys.all, "records", companyId] as const,
  record: (id: string) => [...CashAdvanceQueryKeys.all, "record", id] as const,
  transactionNo: () => [...CashAdvanceQueryKeys.all, "transaction-no"] as const,
  settlementCandidates: (purpose: "REFUND" | "REIMBURSEMENT", companyId: number | null, branchUnitId: number | null) =>
    [...CashAdvanceQueryKeys.all, "settlement-candidates", purpose, companyId, branchUnitId] as const,
  copyFromCandidates: (
    target: "cash-voucher" | "disbursement-voucher",
    companyId?: number | null,
    branchUnitId?: number | null,
    partyCode?: string,
    partyName?: string,
  ) => [...CashAdvanceQueryKeys.all, "copy-from", target, companyId, branchUnitId, partyCode, partyName] as const,
};
