import { useQuery } from "@tanstack/react-query";
import {
  fetchFundOptions,
  FundMaintenanceQueryKeys,
  type FundOptionsQuery,
} from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

/** Funds a transaction can pick (ACTIVE by default on the server). */
export function useFundOptions(query: FundOptionsQuery, enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const result = useQuery({
    queryKey: FundMaintenanceQueryKeys.options(activeCompanyId, query),
    queryFn: () => fetchFundOptions(query),
    enabled: enabled && activeCompanyId !== null,
  });
  return { funds: result.data ?? [], isLoading: result.isLoading };
}
