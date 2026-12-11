export const CashAdvanceQueryKeys = {
  accountingEntries: (companyId: number | null, branchId: number | null, userId: number | undefined, id: string) =>
    ["cash-advance", "accounting-entries", companyId, branchId, userId, id] as const,
  cashAdvanceSource: (activeCompanyId: number | null, activeBranchId: number | null, cashAdvanceNo: string) =>
    ["cash-advance-workflow", "source", activeCompanyId, activeBranchId, cashAdvanceNo] as const,
  settlement: (id: string) => ["cash-advance", id, "settlement"] as const,
  advanceAccountOptions: () => ["cash-disbursements", "cash-advance", "advance-account-options"] as const,
  all: ["cash-advance"] as const,
  records: (companyId?: number | null) => [...CashAdvanceQueryKeys.all, "records", companyId] as const,
  record: (id: string) => [...CashAdvanceQueryKeys.all, "record", id] as const,
  transactionNo: () => [...CashAdvanceQueryKeys.all, "transaction-no"] as const,
  /** Cash Advance Types offered on the Cash Advance form. */
  types: () => [...CashAdvanceQueryKeys.all, "types"] as const,
  settings: (companyId: number | null, branchUnitId: number | null) => [...CashAdvanceQueryKeys.all, "settings", companyId, branchUnitId] as const,
  employeeBalances: (companyId: number | null, branchUnitId: number | null, cashAdvanceTypeId: string, partyCodes: string[], excludeId?: string) =>
    [...CashAdvanceQueryKeys.all, "employee-balances", companyId, branchUnitId, cashAdvanceTypeId, partyCodes, excludeId ?? ""] as const,
  settlementCandidates: (purpose: "REFUND" | "REIMBURSEMENT", companyId: number | null, branchUnitId: number | null, documentType?: "AR" | "CR" | "OR" | "CV" | "DV") =>
    [...CashAdvanceQueryKeys.all, "settlement-candidates", purpose, companyId, branchUnitId, documentType] as const,
  copyFromCandidates: (
    target: "cash-voucher" | "disbursement-voucher",
    companyId?: number | null,
    branchUnitId?: number | null,
    partyCode?: string,
    partyName?: string,
  ) => [...CashAdvanceQueryKeys.all, "copy-from", target, companyId, branchUnitId, partyCode, partyName] as const,
};
