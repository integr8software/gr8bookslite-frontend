export const RevolvingFundReplenishmentQueryKeys = {
  all: ["revolving-fund-replenishment"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...RevolvingFundReplenishmentQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  list: (filters?: unknown) => [...RevolvingFundReplenishmentQueryKeys.all, "list", filters] as const,
  record: (recordId?: string) => [...RevolvingFundReplenishmentQueryKeys.all, recordId] as const,
  auditTrail: (recordId?: string | number | null) =>
    [...RevolvingFundReplenishmentQueryKeys.all, "audit-trail", recordId !== undefined && recordId !== null ? String(recordId) : recordId] as const,
};
