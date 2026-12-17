import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";

export const ChartOfAccountsScope = ["maintenance", "financial-management", "chart-of-accounts"] as const;

export const ChartOfAccountsQueryKeys = {
  scope: () => ChartOfAccountsScope,
  all: (companyId?: number | null) => [...ChartOfAccountsScope, companyId ?? "no-company"] as const,
  tree: (companyId?: number | null) => [...ChartOfAccountsQueryKeys.all(companyId), "tree"] as const,
  nextAccountCode: (companyId?: number | null, parentAccountId?: string | null, accountLevel?: string) =>
    [...ChartOfAccountsQueryKeys.all(companyId), "next-code", parentAccountId, accountLevel] as const,
  postingAccounts: (query?: unknown) => [...ChartOfAccountsScope, QueryLookupScope, "posting", query ?? "all"] as const,
  allAccounts: (query?: unknown) => [...ChartOfAccountsScope, QueryLookupScope, "all-accounts", query ?? "all"] as const,
  replacementScope: () => [...ChartOfAccountsScope, "replacement"] as const,
  replacement: (companyId?: number | null) => [...ChartOfAccountsQueryKeys.replacementScope(), companyId ?? "no-company"] as const,
};
