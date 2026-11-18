import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";

export const TermsMaintenanceQueryKeys = {
  all: () => ["termManagement"] as const,
  terms: () => [...TermsMaintenanceQueryKeys.all(), "terms"] as const,
  options: (includeHours = false) => [...TermsMaintenanceQueryKeys.all(), "options", { includeHours }] as const,
  lookups: (query?: unknown) => [...TermsMaintenanceQueryKeys.all(), QueryLookupScope, query ?? "all"] as const,
};
