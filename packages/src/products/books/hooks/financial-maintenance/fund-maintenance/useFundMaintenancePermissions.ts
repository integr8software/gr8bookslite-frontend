import { useQuery } from "@tanstack/react-query";
import { fetchFunds, FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

/** Whether the user may add a fund from a transaction form. Permissions only come with the fund list; a user without fund access gets 403, so canCreate stays false. */
export function useFundMaintenancePermissions(enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const result = useQuery({
    queryKey: [...FundMaintenanceQueryKeys.all, "permissions", activeCompanyId, activeBranchId],
    queryFn: () => fetchFunds(activeBranchId),
    enabled: enabled && activeCompanyId !== null,
    retry: false,
  });
  return { canCreate: result.data?.permissions.canCreate ?? false, canUpdate: result.data?.permissions.canUpdate ?? false };
}
