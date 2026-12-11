import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";

export const BankAccountsQueryKeys = {
  all: (companyId?: number | null) => ["bank-accounts", companyId ?? "no-company"] as const,
  banks: (companyId?: number | null) => [...BankAccountsQueryKeys.all(companyId), "banks"] as const,
  lookups: (query?: unknown) => ["bank-accounts", QueryLookupScope, query ?? "all"] as const,
};
