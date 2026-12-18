import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FetchLatestChartReplacement, RestoreChartReplacement } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";

export function useChartAccountReplacement(companyId: number | null, enabled: boolean) {
  const queryClient = useQueryClient();
  const backupQuery = useQuery({
    queryKey: ChartOfAccountsQueryKeys.replacement(companyId),
    queryFn: FetchLatestChartReplacement,
    enabled: enabled && companyId !== null,
  });
  const restoreMutation = useMutation({
    mutationFn: RestoreChartReplacement,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.scope() }),
        queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.replacementScope() }),
      ]);
    },
  });
  return { backupQuery, restoreMutation };
}
