import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchCollectionTypeLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/collection-types/CollectionTypeLookupApi";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/collection-types/CollectionTypeQueryKeys";
import type {
  CollectionTypeLookupOption,
  CollectionTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeLookupTypes";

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
