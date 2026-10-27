import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime, QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { TaxQueryKeys } from "@gr8books/frontend/shared/services/tax/TaxApi";
import {
  fetchPurchaseTaxLookupOptions,
  fetchSalesTaxLookupOptions,
  fetchTaxLookupOptions,
} from "@gr8books/frontend/shared/services/tax/TaxLookupApi";
import type { TaxListQuery, TaxLookupOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";

export function useTaxLookup(
  query: TaxListQuery = {},
  options?: Omit<UseQueryOptions<TaxLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: [...TaxQueryKeys.list(query), QueryLookupScope],
    queryFn: () => fetchTaxLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}

export function usePurchaseTaxLookup(
  query: Omit<TaxListQuery, "transactionType"> = {},
  options?: Omit<UseQueryOptions<TaxLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: [...TaxQueryKeys.list({ ...query, transactionType: "PURCHASE" }), QueryLookupScope],
    queryFn: () => fetchPurchaseTaxLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}

export function useSalesTaxLookup(
  query: Omit<TaxListQuery, "transactionType"> = {},
  options?: Omit<UseQueryOptions<TaxLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: [...TaxQueryKeys.list({ ...query, transactionType: "SALES" }), QueryLookupScope],
    queryFn: () => fetchSalesTaxLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
