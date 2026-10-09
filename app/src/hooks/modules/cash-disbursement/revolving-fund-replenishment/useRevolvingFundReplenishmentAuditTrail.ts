"use client";
import { RevolvingFundReplenishmentQueryKeys } from "@/app/src/services/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchRevolvingFundReplenishmentAuditTrail } from "@/app/src/services/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
export function useRevolvingFundReplenishmentAuditTrail(recordId: string | undefined, activeCompanyId: number | null) {
  return useQuery({
    queryKey: RevolvingFundReplenishmentQueryKeys.auditTrail(recordId),
    queryFn: () => fetchRevolvingFundReplenishmentAuditTrail(String(recordId)),
    enabled: Boolean(activeCompanyId && recordId),
  });
}
