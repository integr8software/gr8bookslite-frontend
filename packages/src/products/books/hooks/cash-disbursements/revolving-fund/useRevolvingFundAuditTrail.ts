"use client";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchRevolvingFundAuditTrail } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi";
export function useRevolvingFundAuditTrail(recordId: string | undefined, activeCompanyId: number | null) {
  return useQuery({
    queryKey: RevolvingFundQueryKeys.auditTrail(recordId),
    queryFn: () => fetchRevolvingFundAuditTrail(String(recordId)),
    enabled: Boolean(activeCompanyId && recordId),
  });
}
