import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchTermLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/terms-maintenance/TermsLookupApi";
import { TermsMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/terms-maintenance/TermsMaintenanceQueryKeys";
import type {
  TermLookupOption,
  TermLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsLookupTypes";

export function useTermLookup(
  query: TermLookupQuery = {},
  options?: Omit<UseQueryOptions<TermLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: TermsMaintenanceQueryKeys.lookups(query),
    queryFn: () => fetchTermLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
