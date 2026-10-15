"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPurchaseOrderApprovalHistory } from "@/app/src/products/accounting/services/purchasing/purchase-order/PurchaseOrderApi";
import { PurchaseOrderQueryKeys } from "@/app/src/products/accounting/services/purchasing/purchase-order/PurchaseOrderQueryKeys";

export function usePurchaseOrderApprovalHistory(orderId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: PurchaseOrderQueryKeys.approvalHistory(orderId),
    queryFn: () => fetchPurchaseOrderApprovalHistory(orderId!),
    enabled: Boolean(orderId) && enabled,
    retry: false,
  });
}
