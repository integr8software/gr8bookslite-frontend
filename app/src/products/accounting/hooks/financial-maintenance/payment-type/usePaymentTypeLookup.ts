import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@/app/src/shared/constants/query/QueryKeyConstants";
import { fetchPaymentTypeLookupOptions } from "@/app/src/products/accounting/services/financial-maintenance/payment-type/PaymentTypeLookupApi";
import { PaymentTypeQueryKeys } from "@/app/src/products/accounting/services/financial-maintenance/payment-type/PaymentTypeQueryKeys";
import type {
  PaymentTypeLookupOption,
  PaymentTypeLookupQuery,
} from "@/app/src/products/accounting/types/financial-maintenance/payment-type/PaymentTypeLookupTypes";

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
