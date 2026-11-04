export const RevolvingFundQueryKeys = {
  replenishmentForRf: (activeCompanyId: number | null, activeBranchId: number | null, recordId: string | undefined) =>
    ["revolving-fund-workflow", "replenishment-for-rf", activeCompanyId, activeBranchId, recordId] as const,
  all: ["revolving-fund"] as const,
  incomingCopyFrom: (companyId: number | null, branchUnitId: number | null) =>
    [...RevolvingFundQueryKeys.all, "incoming-copy-from", companyId, branchUnitId] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...RevolvingFundQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  list: (filters?: unknown) => [...RevolvingFundQueryKeys.all, "list", filters] as const,
  record: (recordId?: string) => [...RevolvingFundQueryKeys.all, recordId] as const,
  auditTrail: (recordId?: string | number | null) =>
    [...RevolvingFundQueryKeys.all, "audit-trail", recordId !== undefined && recordId !== null ? String(recordId) : recordId] as const,
};
