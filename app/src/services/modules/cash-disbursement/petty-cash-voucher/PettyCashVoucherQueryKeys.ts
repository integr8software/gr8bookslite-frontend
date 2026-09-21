export const PettyCashVoucherQueryKeys = {
  all: ["petty-cash-voucher"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...PettyCashVoucherQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  list: (filters?: unknown) => [...PettyCashVoucherQueryKeys.all, "list", filters] as const,
  record: (recordId?: string) => [...PettyCashVoucherQueryKeys.all, recordId] as const,
};
