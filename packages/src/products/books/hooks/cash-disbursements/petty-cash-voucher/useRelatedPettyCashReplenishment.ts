"use client";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchPettyCashReplenishmentList } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
export function useRelatedPettyCashReplenishment(
  recordId: string | undefined,
  activeCompanyId: number | null,
  activeBranchId: number | null,
) {
  return useQuery({
    queryKey: PettyCashVoucherQueryKeys.replenishmentForPcv(activeCompanyId, activeBranchId, recordId),
    queryFn: () => fetchPettyCashReplenishmentList({ sourcePcvId: recordId!, branchUnitId: activeBranchId ?? undefined, limit: 20 }),
    enabled: activeCompanyId !== null && Boolean(recordId),
  });
}
