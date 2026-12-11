"use client";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchRevolvingFundReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
export function useRelatedRevolvingFundReplenishment(
  recordId: string | undefined,
  activeCompanyId: number | null,
  activeBranchId: number | null,
) {
  return useQuery({
    queryKey: RevolvingFundQueryKeys.replenishmentForRf(activeCompanyId, activeBranchId, recordId),
    queryFn: () => fetchRevolvingFundReplenishmentList({ sourceRfId: recordId!, branchUnitId: activeBranchId ?? undefined, limit: 20 }),
    enabled: activeCompanyId !== null && Boolean(recordId),
  });
}
