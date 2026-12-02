import { useQuery } from "@tanstack/react-query";
import { fetchFundBalance, FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

/** Live balance of one fund (now). Empty until a fund is selected. */
export function useFundBalance(fundId: string | undefined) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const result = useQuery({
    queryKey: FundMaintenanceQueryKeys.balance(activeCompanyId, fundId ?? ""),
    queryFn: () => fetchFundBalance(fundId!),
    enabled: Boolean(fundId) && activeCompanyId !== null,
  });
  return { balance: result.data ?? null, isLoading: result.isLoading };
}
