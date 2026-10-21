export const CreditMemoQueryKeys = {
  all: (companyId?: number | null, branchUnitId?: number | null) =>
    ["general-journal", "credit-memo", companyId ?? "no-company", branchUnitId ?? "no-branch"] as const,
  lists: (companyId?: number | null, branchUnitId?: number | null) =>
    [...CreditMemoQueryKeys.all(companyId, branchUnitId), "list"] as const,
  list: (companyId?: number | null, branchUnitId?: number | null) =>
    [...CreditMemoQueryKeys.lists(companyId, branchUnitId), { limit: 500 }] as const,
  detail: (companyId: number | null | undefined, branchUnitId: number | null | undefined, recordId: string) =>
    [...CreditMemoQueryKeys.all(companyId, branchUnitId), "detail", recordId] as const,
  numberSuggestion: (companyId?: number | null, branchUnitId?: number | null) =>
    [...CreditMemoQueryKeys.all(companyId, branchUnitId), "transaction-number"] as const,
  lookups: (companyId?: number | null, branchUnitId?: number | null) =>
    [...CreditMemoQueryKeys.all(companyId, branchUnitId), "lookups"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null) =>
    CreditMemoQueryKeys.list(companyId, branchUnitId),
};
