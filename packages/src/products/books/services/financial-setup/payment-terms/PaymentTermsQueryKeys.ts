import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";

export const PaymentTermsQueryKeys = {
  all: () => ["termManagement"] as const,
  terms: () => [...PaymentTermsQueryKeys.all(), "terms"] as const,
  options: (includeHours = false) => [...PaymentTermsQueryKeys.all(), "options", { includeHours }] as const,
  lookups: (query?: unknown) => [...PaymentTermsQueryKeys.all(), QueryLookupScope, query ?? "all"] as const,
};
