import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@/app/src/shared/constants/query/QueryKeyConstants";
import { fetchCollectionTypeLookupOptions } from "@/app/src/products/accounting/services/financial-maintenance/collection-type/CollectionTypeLookupApi";
import { CollectionTypeQueryKeys } from "@/app/src/products/accounting/services/financial-maintenance/collection-type/CollectionTypeQueryKeys";
import type {
  CollectionTypeLookupOption,
  CollectionTypeLookupQuery,
} from "@/app/src/products/accounting/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";

export function useCollectionTypeLookup(
  query: CollectionTypeLookupQuery = {},
  options?: Omit<UseQueryOptions<CollectionTypeLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: CollectionTypeQueryKeys.lookups(query, "collection"),
    queryFn: () => fetchCollectionTypeLookupOptions(query, "collection"),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
