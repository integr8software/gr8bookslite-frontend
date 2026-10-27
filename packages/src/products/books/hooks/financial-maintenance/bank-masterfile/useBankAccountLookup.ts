import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchBankAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/bank-masterfile/BankMasterfileLookupApi";
import { BankMasterfileQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/bank-masterfile/BankMasterfileQueryKeys";
import type {
  BankAccountLookupOption,
  BankAccountLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileLookupTypes";

export function useBankAccountLookup(
  query: BankAccountLookupQuery = {},
  options?: Omit<UseQueryOptions<BankAccountLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: BankMasterfileQueryKeys.lookups(query),
    queryFn: () => fetchBankAccountLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
