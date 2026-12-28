import { useQuery } from "@tanstack/react-query";
import {
  fetchFundOptions,
  FundsQueryKeys,
  type FundOptionsQuery,
} from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

export function useFundOptions(query: FundOptionsQuery, enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const result = useQuery({
    queryKey: FundsQueryKeys.options(activeCompanyId, query),
    queryFn: () => fetchFundOptions(query),
    enabled: enabled && activeCompanyId !== null,
  });
  return { funds: result.data ?? [], isLoading: result.isLoading, refetch: result.refetch };
}
