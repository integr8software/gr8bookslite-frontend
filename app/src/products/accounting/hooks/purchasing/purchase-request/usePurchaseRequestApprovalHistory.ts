"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPurchaseRequestApprovalHistory } from "@/app/src/products/accounting/services/purchasing/purchase-request/PurchaseRequestApi";
import { PurchaseRequestQueryKeys } from "@/app/src/products/accounting/services/purchasing/purchase-request/PurchaseRequestQueryKeys";

export function usePurchaseRequestApprovalHistory(requestId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: PurchaseRequestQueryKeys.approvalHistory(requestId),
    queryFn: () => fetchPurchaseRequestApprovalHistory(requestId!),
    enabled: Boolean(requestId) && enabled,
    retry: false,
  });
}
