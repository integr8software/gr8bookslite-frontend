import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchCollectionTypeLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/collection-type/CollectionTypeLookupApi";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/collection-type/CollectionTypeQueryKeys";
import type {
  CollectionTypeLookupOption,
  CollectionTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";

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
