"use client";
import { RevolvingFundQueryKeys } from "@/app/src/products/accounting/services/cash-disbursement/revolving-fund/RevolvingFundQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchRevolvingFundAuditTrail } from "@/app/src/products/accounting/services/cash-disbursement/revolving-fund/RevolvingFundApi";
export function useRevolvingFundAuditTrail(recordId: string | undefined, activeCompanyId: number | null) {
  return useQuery({
    queryKey: RevolvingFundQueryKeys.auditTrail(recordId),
    queryFn: () => fetchRevolvingFundAuditTrail(String(recordId)),
    enabled: Boolean(activeCompanyId && recordId),
  });
}
