export const PettyCashReplenishmentQueryKeys = {
  pettyCashSource: (activeCompanyId: number | null, activeBranchId: number | null, sourcePcrId: string, pcrNo: string) =>
    ["petty-cash-workflow", activeCompanyId, activeBranchId, sourcePcrId, pcrNo] as const,
  all: ["petty-cash-replenishment"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...PettyCashReplenishmentQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  list: (filters?: unknown) => [...PettyCashReplenishmentQueryKeys.all, "list", filters] as const,
  record: (recordId?: string) => [...PettyCashReplenishmentQueryKeys.all, recordId] as const,
  auditTrail: (recordId?: string | number | null) =>
    [...PettyCashReplenishmentQueryKeys.all, "audit-trail", recordId !== undefined && recordId !== null ? String(recordId) : recordId] as const,
};
