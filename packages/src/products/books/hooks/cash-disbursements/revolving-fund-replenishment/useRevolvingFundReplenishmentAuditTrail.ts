"use client";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchRevolvingFundReplenishmentAuditTrail } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
export function useRevolvingFundReplenishmentAuditTrail(recordId: string | undefined, activeCompanyId: number | null) {
  return useQuery({
    queryKey: RevolvingFundReplenishmentQueryKeys.auditTrail(recordId),
    queryFn: () => fetchRevolvingFundReplenishmentAuditTrail(String(recordId)),
    enabled: Boolean(activeCompanyId && recordId),
  });
}
