export const PettyCashVoucherQueryKeys = {
  all: ["petty-cash-voucher"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...PettyCashVoucherQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  list: (filters?: unknown) => [...PettyCashVoucherQueryKeys.all, "list", filters] as const,
  record: (recordId?: string) => [...PettyCashVoucherQueryKeys.all, recordId] as const,
  auditTrail: (recordId?: string | number | null) =>
    [...PettyCashVoucherQueryKeys.all, "audit-trail", recordId !== undefined && recordId !== null ? String(recordId) : recordId] as const,
  incomingCopyFrom: (companyId?: number | null, branchUnitId?: number | null) =>
    [...PettyCashVoucherQueryKeys.all, "incoming-copy-from", companyId, branchUnitId] as const,
};
