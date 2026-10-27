import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchPaymentTypeLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeLookupApi";
import { PaymentTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/payment-type/PaymentTypeQueryKeys";
import type {
  PaymentTypeLookupOption,
  PaymentTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeLookupTypes";

export function usePaymentTypeLookup(
  query: PaymentTypeLookupQuery = {},
  options?: Omit<UseQueryOptions<PaymentTypeLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: PaymentTypeQueryKeys.lookups(query),
    queryFn: () => fetchPaymentTypeLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
