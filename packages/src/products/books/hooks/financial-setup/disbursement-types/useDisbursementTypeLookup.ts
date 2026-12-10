import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchDisbursementTypeLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/disbursement-types/DisbursementTypeLookupApi";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/disbursement-types/DisbursementTypeQueryKeys";
import type {
  DisbursementTypeLookupOption,
  DisbursementTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeLookupTypes";

export function useDisbursementTypeLookup(
  query: DisbursementTypeLookupQuery = {},
  options?: Omit<UseQueryOptions<DisbursementTypeLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: DisbursementTypeQueryKeys.lookups(query, "disbursement"),
    queryFn: () => fetchDisbursementTypeLookupOptions(query, "disbursement"),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
