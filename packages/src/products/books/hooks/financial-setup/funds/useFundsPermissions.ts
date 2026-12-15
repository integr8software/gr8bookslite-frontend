import { useQuery } from "@tanstack/react-query";
import { fetchFunds, FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";

export function useFundsPermissions(enabled = true) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const result = useQuery({
    queryKey: [...FundsQueryKeys.all, "permissions", activeCompanyId, activeBranchId],
    queryFn: () => fetchFunds(activeBranchId),
    enabled: enabled && activeCompanyId !== null,
    retry: false,
  });
  return { canCreate: result.data?.permissions.canCreate ?? false, canUpdate: result.data?.permissions.canUpdate ?? false };
}
