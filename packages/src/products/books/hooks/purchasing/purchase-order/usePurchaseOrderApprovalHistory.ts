"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPurchaseOrderApprovalHistory } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { PurchaseOrderQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderQueryKeys";

export function usePurchaseOrderApprovalHistory(orderId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: PurchaseOrderQueryKeys.approvalHistory(orderId),
    queryFn: () => fetchPurchaseOrderApprovalHistory(orderId!),
    enabled: Boolean(orderId) && enabled,
    retry: false,
  });
}
