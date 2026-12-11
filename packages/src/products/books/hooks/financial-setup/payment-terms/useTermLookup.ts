import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchTermLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/TermsLookupApi";
import { PaymentTermsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsQueryKeys";
import type {
  TermLookupOption,
  TermLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/TermsLookupTypes";

export function useTermLookup(
  query: TermLookupQuery = {},
  options?: Omit<UseQueryOptions<TermLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: PaymentTermsQueryKeys.lookups(query),
    queryFn: () => fetchTermLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
