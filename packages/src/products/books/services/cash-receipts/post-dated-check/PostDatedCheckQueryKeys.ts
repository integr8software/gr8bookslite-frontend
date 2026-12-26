const PostDatedCheckQueryKeyScope = "post-dated-check";

export const PostDatedCheckQueryKeys = {
  all: [PostDatedCheckQueryKeyScope] as const,
  list: (companyId?: number | null, branchId?: number | null) => [PostDatedCheckQueryKeyScope, "list", companyId, branchId] as const,
  monitoring: (companyId?: number | null, branchId?: number | null) =>
    [PostDatedCheckQueryKeyScope, "monitoring", companyId, branchId] as const,
  permissions: (companyId?: number | null, branchId?: number | null) =>
    [PostDatedCheckQueryKeyScope, "permissions", companyId, branchId] as const,
  detail: (id: string, companyId?: number | null, branchId?: number | null) =>
    [PostDatedCheckQueryKeyScope, "detail", id, companyId, branchId] as const,
  parties: (type: string, companyId?: number | null, branchId?: number | null) =>
    [PostDatedCheckQueryKeyScope, "parties", companyId, branchId, type] as const,
  number: (companyId?: number | null, branchId?: number | null) => [PostDatedCheckQueryKeyScope, "number", companyId, branchId] as const,
  availableChecks: (partyId: string, excludeRegistryId: string, companyId?: number | null, branchId?: number | null) =>
    [PostDatedCheckQueryKeyScope, "available-checks", companyId, branchId, partyId, excludeRegistryId] as const,
};
