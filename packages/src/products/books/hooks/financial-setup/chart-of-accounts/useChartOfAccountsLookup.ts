import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import {
  fetchAllAccountLookupOptions,
  fetchPostingAccountLookupOptions,
} from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsLookupApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import type {
  ChartOfAccountsLookupOption,
  ChartOfAccountsLookupQuery,
  PostingAccountLookupOption,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsLookupTypes";

export function usePostingAccountLookup(
  query: ChartOfAccountsLookupQuery = {},
  options?: Omit<UseQueryOptions<PostingAccountLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: ChartOfAccountsQueryKeys.postingAccounts(query),
    queryFn: () => fetchPostingAccountLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}

export function useAllAccountLookup(
  query: ChartOfAccountsLookupQuery = {},
  options?: Omit<UseQueryOptions<ChartOfAccountsLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: ChartOfAccountsQueryKeys.allAccounts(query),
    queryFn: () => fetchAllAccountLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
