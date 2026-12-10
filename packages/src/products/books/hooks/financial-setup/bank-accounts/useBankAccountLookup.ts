import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { DefaultLookupStaleTime } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";
import { fetchBankAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountsLookupApi";
import { BankAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountsQueryKeys";
import type {
  BankAccountLookupOption,
  BankAccountLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsLookupTypes";

export function useBankAccountLookup(
  query: BankAccountLookupQuery = {},
  options?: Omit<UseQueryOptions<BankAccountLookupOption[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: BankAccountsQueryKeys.lookups(query),
    queryFn: () => fetchBankAccountLookupOptions(query),
    staleTime: DefaultLookupStaleTime,
    ...options,
  });
}
