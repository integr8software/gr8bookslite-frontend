import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@/app/src/shared/constants/query/QueryKeyConstants";
import { fetchDisbursementTypeLookupOptions } from "@/app/src/products/accounting/services/financial-maintenance/disbursement-type/DisbursementTypeLookupApi";
import { DisbursementTypeQueryKeys } from "@/app/src/products/accounting/services/financial-maintenance/disbursement-type/DisbursementTypeQueryKeys";
import type {
  DisbursementTypeLookupOption,
  DisbursementTypeLookupQuery,
} from "@/app/src/products/accounting/types/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";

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
